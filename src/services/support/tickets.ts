import 'server-only';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { can, isAdminRole } from '@/services/admin/rbac';
import { ApiError } from '@/services/api/errors';

/**
 * Support tickets: validation, collision-safe references, per-ticket authorization and the queries behind the
 * customer and admin pages. Pure database code (tested with an in-memory database). Message text is stored and
 * shown as plain text only; nothing here logs bodies, emails or file names.
 */
export const TICKET_STATUSES = ['open', 'in_progress', 'waiting_customer', 'resolved', 'closed'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export const TICKET_CATEGORIES = [
  'general',
  'pdf_tool',
  'conversion',
  'ai',
  'account',
  'billing',
  'payment',
  'refund',
  'bug',
  'feature',
  'other',
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];
export const TICKET_PRIORITIES = ['low', 'normal', 'high', 'urgent'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
/** What happened to the emails a message triggered (none: no email was due, e.g. an internal note). */
export type EmailStatus = 'none' | 'sent' | 'failed' | 'not_configured';

const LIMITS = { name: 100, email: 254, subjectMin: 3, subject: 150, messageMin: 10, message: 10_000 };
const REF_PATTERN = /^PN-\d{4}-\d{6,}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/;

export interface Ticket {
  id: number;
  ref: string;
  userId: string | null;
  name: string;
  email: string;
  locale: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  assigneeId: string | null;
  /** Whether the ticket was opened by a guest (it has a capability link). */
  guest: boolean;
  createdAt: number;
  updatedAt: number;
  lastCustomerAt: number | null;
  lastStaffAt: number | null;
  closedAt: number | null;
}

interface Attachment {
  id: number;
  name: string;
  mime: string;
  size: number;
}

export interface Message {
  id: number;
  authorType: 'customer' | 'staff' | 'system';
  authorName: string | null;
  body: string;
  internal: boolean;
  createdAt: number;
  emailStatus: EmailStatus;
  attachments: Attachment[];
}

export interface StoredAttachment {
  storedName: string;
  originalName: string;
  mime: string;
  size: number;
}

type Row = Record<string, unknown>;
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));

function toTicket(r: Row): Ticket {
  return {
    id: Number(r.id),
    ref: String(r.ref),
    userId: (r.user_id as string) ?? null,
    name: String(r.name),
    email: String(r.email),
    locale: String(r.locale),
    subject: String(r.subject),
    category: r.category as TicketCategory,
    priority: r.priority as TicketPriority,
    status: r.status as TicketStatus,
    assigneeId: (r.assignee_id as string) ?? null,
    guest: Boolean(r.access_token_hash),
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
    lastCustomerAt: num(r.last_customer_at),
    lastStaffAt: num(r.last_staff_at),
    closedAt: num(r.closed_at),
  };
}

const bad = (key: ConstructorParameters<typeof ApiError>[1], params?: Record<string, number>) =>
  new ApiError('BAD_REQUEST', key, params);

/**
 * Plain text as typed: NFC, CRLF → LF, control characters removed (newlines and tabs kept when multiline),
 * bidirectional overrides removed from single-line fields (they could disguise a name or subject), trimmed.
 */
export function cleanText(value: unknown, multiline = false): string {
  if (typeof value !== 'string') return '';
  const text = value.normalize('NFC').replace(/\r\n?/g, '\n');
  return (
    multiline
      ? text.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '')
      : text.replace(/[\s\u0000-\u001f\u007f‪-‮⁦-⁩]+/g, ' ')
  ).trim();
}

/** A reply or note: 1 to 10 000 characters (a new ticket's message needs at least 10). */
export function validateMessage(value: unknown, min = 1): string {
  const body = cleanText(value, true);
  if (body.length < min || body.length > LIMITS.message)
    throw bad('api.supportInvalidMessage', { min, max: LIMITS.message });
  return body;
}

export interface TicketInput {
  name: string;
  email: string;
  subject: string;
  category: TicketCategory;
  message: string;
}

export function validateTicketInput(raw: Record<string, unknown>): TicketInput {
  const name = cleanText(raw.name);
  if (!name || name.length > LIMITS.name) throw bad('api.supportInvalidName', { max: LIMITS.name });
  const email = cleanText(raw.email).toLowerCase();
  if (email.length > LIMITS.email || !EMAIL_PATTERN.test(email)) throw bad('api.supportInvalidEmail');
  const subject = cleanText(raw.subject);
  if (subject.length < LIMITS.subjectMin || subject.length > LIMITS.subject)
    throw bad('api.supportInvalidSubject', { min: LIMITS.subjectMin, max: LIMITS.subject });
  if (!(TICKET_CATEGORIES as readonly unknown[]).includes(raw.category))
    throw bad('api.supportInvalidCategory');
  const message = validateMessage(raw.message, LIMITS.messageMin);
  return { name, email, subject, category: raw.category as TicketCategory, message };
}

const formatRef = (year: number, seq: number) => `PN-${year}-${String(seq).padStart(6, '0')}`;
const sha256 = (value: string) => createHash('sha256').update(value).digest();

/** Runs `work` in one write transaction (BEGIN IMMEDIATE takes the write lock up front). */
function transaction<T>(db: DatabaseSync, work: () => T): T {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

function insertMessage(
  db: DatabaseSync,
  ticketId: number,
  m: { authorType: Message['authorType']; authorId: string | null; body: string; internal: boolean },
  attachment: StoredAttachment | null,
  now: number,
): number {
  const { id } = db
    .prepare(
      `INSERT INTO support_message (ticket_id, author_type, author_id, body, internal, created_at)
       VALUES (?, ?, ?, ?, ?, ?) RETURNING id`,
    )
    .get(ticketId, m.authorType, m.authorId, m.body, m.internal ? 1 : 0, now) as { id: number };
  if (attachment)
    db.prepare(
      `INSERT INTO support_attachment (message_id, stored_name, original_name, mime, size, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
    ).run(id, attachment.storedName, attachment.originalName, attachment.mime, attachment.size, now);
  return Number(id);
}

/**
 * Saves a new ticket and its first message. The reference comes from the per-year counter, incremented in the
 * same transaction, so two simultaneous submissions can never get the same number. Guests (no `userId`) get a
 * random 32-byte access key: it is returned once (for the confirmation email) and only its SHA-256 is stored.
 */
export function createTicket(
  db: DatabaseSync,
  input: TicketInput & { userId: string | null; locale: string; attachment?: StoredAttachment | null },
  now = Date.now(),
): { ticket: Ticket; messageId: number; key: string | null } {
  const year = new Date(now).getUTCFullYear();
  const key = input.userId ? null : randomBytes(32).toString('base64url');
  return transaction(db, () => {
    const { seq } = db
      .prepare(
        `INSERT INTO support_counter (year, seq) VALUES (?, 1)
         ON CONFLICT(year) DO UPDATE SET seq = seq + 1 RETURNING seq`,
      )
      .get(year) as { seq: number };
    const row = db
      .prepare(
        `INSERT INTO support_ticket (ref, year, seq, user_id, name, email, locale, subject, category, priority,
           status, access_token_hash, created_at, updated_at, last_customer_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'normal', 'open', ?, ?, ?, ?) RETURNING *`,
      )
      .get(
        formatRef(year, seq),
        year,
        seq,
        input.userId,
        input.name,
        input.email,
        input.locale,
        input.subject,
        input.category,
        key ? sha256(key).toString('hex') : null,
        now,
        now,
        now,
      ) as Row;
    const ticket = toTicket(row);
    const messageId = insertMessage(
      db,
      ticket.id,
      { authorType: 'customer', authorId: input.userId, body: input.message, internal: false },
      input.attachment ?? null,
      now,
    );
    return { ticket, messageId, key };
  });
}

// Compared against when the reference is unknown, so a miss takes as long as a wrong key.
const NO_HASH = Buffer.alloc(32);

/**
 * The ticket `ref` if this viewer may see it: the signed-in account that opened it, or anyone holding the guest
 * key (compared in constant time). Unknown reference, other account and wrong key all return null — the pages
 * and routes turn that into the same 404, so tickets cannot be enumerated.
 */
export function findTicketForViewer(
  db: DatabaseSync,
  ref: string,
  viewer: { userId?: string | null; key?: string | null },
): Ticket | null {
  const row = REF_PATTERN.test(ref)
    ? (db.prepare('SELECT * FROM support_ticket WHERE ref = ?').get(ref) as Row | undefined)
    : undefined;
  const stored =
    typeof row?.access_token_hash === 'string' ? Buffer.from(row.access_token_hash, 'hex') : null;
  const key = typeof viewer.key === 'string' && viewer.key.length <= 128 ? viewer.key : '';
  const keyOk = timingSafeEqual(sha256(key), stored?.length === 32 ? stored : NO_HASH) && !!stored && !!key;
  const ownerOk = !!row && !!viewer.userId && row.user_id === viewer.userId;
  return row && (keyOk || ownerOk) ? toTicket(row) : null;
}

/** Any ticket by reference (admin pages only, after the admin permission check). */
export function getTicket(db: DatabaseSync, ref: string): Ticket | null {
  const row = db.prepare('SELECT * FROM support_ticket WHERE ref = ?').get(ref) as Row | undefined;
  return row ? toTicket(row) : null;
}

/** The conversation. Customers never get internal notes (`includeInternal` is for the admin pages only). */
export function listMessages(db: DatabaseSync, ticketId: number, includeInternal: boolean): Message[] {
  const rows = db
    .prepare(
      `SELECT m.id, m.author_type, m.body, m.internal, m.created_at, m.email_status, u.name AS author_name
       FROM support_message m LEFT JOIN user u ON u.id = m.author_id
       WHERE m.ticket_id = ? ${includeInternal ? '' : 'AND m.internal = 0'} ORDER BY m.id`,
    )
    .all(ticketId) as Row[];
  const files = db
    .prepare(
      `SELECT a.id, a.message_id, a.original_name, a.mime, a.size FROM support_attachment a
       JOIN support_message m ON m.id = a.message_id WHERE m.ticket_id = ? ORDER BY a.id`,
    )
    .all(ticketId) as Row[];
  return rows.map((r) => ({
    id: Number(r.id),
    authorType: r.author_type as Message['authorType'],
    authorName: (r.author_name as string) ?? null,
    body: String(r.body),
    internal: Number(r.internal) === 1,
    createdAt: Number(r.created_at),
    emailStatus: r.email_status as EmailStatus,
    attachments: files
      .filter((f) => Number(f.message_id) === Number(r.id))
      .map((f) => ({
        id: Number(f.id),
        name: String(f.original_name),
        mime: String(f.mime),
        size: Number(f.size),
      })),
  }));
}

/**
 * Adds a message and updates the ticket: a customer message (re)opens the ticket for the team; a staff reply
 * records the reply time; an internal note changes nothing the customer sees.
 */
export function addMessage(
  db: DatabaseSync,
  ticket: Ticket,
  m: { authorType: 'customer' | 'staff'; authorId: string | null; body: string; internal?: boolean },
  attachment: StoredAttachment | null = null,
  now = Date.now(),
): number {
  const internal = m.authorType === 'staff' && m.internal === true;
  return transaction(db, () => {
    const id = insertMessage(db, ticket.id, { ...m, internal }, attachment, now);
    if (m.authorType === 'customer')
      db.prepare(
        "UPDATE support_ticket SET status = 'open', closed_at = NULL, last_customer_at = ?, updated_at = ? WHERE id = ?",
      ).run(now, now, ticket.id);
    else if (!internal)
      db.prepare('UPDATE support_ticket SET last_staff_at = ?, updated_at = ? WHERE id = ?').run(
        now,
        now,
        ticket.id,
      );
    else db.prepare('UPDATE support_ticket SET updated_at = ? WHERE id = ?').run(now, ticket.id);
    return id;
  });
}

/** Messages, attachments and attachment bytes of a ticket (for the customer-side caps). */
export function ticketUsage(
  db: DatabaseSync,
  ticketId: number,
): { messages: number; attachments: number; bytes: number } {
  const row = db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM support_message WHERE ticket_id = ?) AS messages,
              COUNT(a.id) AS attachments, COALESCE(SUM(a.size), 0) AS bytes
       FROM support_attachment a JOIN support_message m ON m.id = a.message_id WHERE m.ticket_id = ?`,
    )
    .get(ticketId, ticketId) as { messages: number; attachments: number; bytes: number };
  return row;
}

export function setEmailStatus(db: DatabaseSync, messageId: number, status: EmailStatus): void {
  db.prepare('UPDATE support_message SET email_status = ? WHERE id = ?').run(status, messageId);
}

export interface TicketChanges {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  /** null = unassigned. */
  assigneeId?: string | null;
}

/** Applies the changes that differ and returns them as "field: before → after" (for the audit log). */
export function updateTicket(
  db: DatabaseSync,
  ticket: Ticket,
  changes: TicketChanges,
  now = Date.now(),
): string[] {
  const columns = { status: 'status', priority: 'priority', category: 'category', assigneeId: 'assignee_id' };
  const sets: string[] = [];
  const args: (string | number | null)[] = [];
  const summary: string[] = [];
  for (const [field, column] of Object.entries(columns) as [keyof TicketChanges, string][]) {
    const next = changes[field];
    if (next === undefined || next === ticket[field]) continue;
    sets.push(`${column} = ?`);
    args.push(next);
    summary.push(`${field}: ${ticket[field] ?? 'none'} → ${next ?? 'none'}`);
  }
  if (!sets.length) return [];
  if (changes.status && changes.status !== ticket.status) {
    sets.push('closed_at = ?');
    args.push(changes.status === 'closed' ? now : null);
  }
  db.prepare(`UPDATE support_ticket SET ${sets.join(', ')}, updated_at = ? WHERE id = ?`).run(
    ...args,
    now,
    ticket.id,
  );
  return summary;
}

export interface TicketSummary {
  ref: string;
  subject: string;
  status: TicketStatus;
  createdAt: number;
  updatedAt: number;
}

/** The signed-in customer's own tickets, most recently active first. */
export function listUserTickets(db: DatabaseSync, userId: string): TicketSummary[] {
  return (
    db
      .prepare(
        `SELECT ref, subject, status, created_at, updated_at FROM support_ticket WHERE user_id = ?
         ORDER BY updated_at DESC LIMIT 100`,
      )
      .all(userId) as Row[]
  ).map((r) => ({
    ref: String(r.ref),
    subject: String(r.subject),
    status: r.status as TicketStatus,
    createdAt: Number(r.created_at),
    updatedAt: Number(r.updated_at),
  }));
}

export interface TicketFilters {
  q?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  /** A user id, or 'none' for unassigned tickets. */
  assignee?: string;
  page: number;
  pageSize: number;
}

/** Admin list: search by reference, email or subject (wildcards are literal), filters, newest activity first. */
export function searchTickets(
  db: DatabaseSync,
  f: TicketFilters,
): { rows: (Ticket & { assigneeName: string | null })[]; total: number } {
  const where: string[] = [];
  const args: string[] = [];
  const q = cleanText(f.q).slice(0, 200);
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    where.push("(t.ref = ? OR t.email LIKE ? ESCAPE '\\' OR t.subject LIKE ? ESCAPE '\\')");
    args.push(q.toUpperCase(), like, like);
  }
  for (const [column, value] of [
    ['status', f.status],
    ['priority', f.priority],
    ['category', f.category],
  ] as const)
    if (value) {
      where.push(`t.${column} = ?`);
      args.push(value);
    }
  if (f.assignee === 'none') where.push('t.assignee_id IS NULL');
  else if (f.assignee) {
    where.push('t.assignee_id = ?');
    args.push(f.assignee);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const total = (
    db.prepare(`SELECT COUNT(*) AS n FROM support_ticket t ${clause}`).get(...args) as { n: number }
  ).n;
  const rows = db
    .prepare(
      `SELECT t.*, u.name AS assignee_name FROM support_ticket t LEFT JOIN user u ON u.id = t.assignee_id
       ${clause} ORDER BY t.updated_at DESC, t.id DESC LIMIT ? OFFSET ?`,
    )
    .all(...args, f.pageSize, (f.page - 1) * f.pageSize) as Row[];
  return {
    total,
    rows: rows.map((r) => ({ ...toTicket(r), assigneeName: (r.assignee_name as string) ?? null })),
  };
}

/** Tickets waiting for the team: new, or the customer wrote last. */
export function countWaiting(db: DatabaseSync): number {
  return (db.prepare("SELECT COUNT(*) AS n FROM support_ticket WHERE status = 'open'").get() as { n: number })
    .n;
}

/** Active admin members allowed to answer tickets (assignees, and default notification recipients). */
export function supportStaff(db: DatabaseSync): { id: string; name: string; email: string }[] {
  return (
    db
      .prepare(
        `SELECT u.id, u.name, u.email, m.role FROM admin_member m JOIN user u ON u.id = m.user_id
         WHERE m.status = 'active' ORDER BY u.name`,
      )
      .all() as Row[]
  )
    .filter((r) => isAdminRole(r.role) && can(r.role, 'support.write'))
    .map((r) => ({ id: String(r.id), name: String(r.name), email: String(r.email) }));
}

/** An attachment with what its access check needs. */
export function getAttachment(
  db: DatabaseSync,
  id: number,
): (StoredAttachment & { ticketId: number; internal: boolean }) | null {
  const r = db
    .prepare(
      `SELECT a.stored_name, a.original_name, a.mime, a.size, m.ticket_id, m.internal
       FROM support_attachment a JOIN support_message m ON m.id = a.message_id WHERE a.id = ?`,
    )
    .get(id) as Row | undefined;
  if (!r) return null;
  return {
    storedName: String(r.stored_name),
    originalName: String(r.original_name),
    mime: String(r.mime),
    size: Number(r.size),
    ticketId: Number(r.ticket_id),
    internal: Number(r.internal) === 1,
  };
}

/** Ticket by id (attachment downloads). */
export function getTicketById(db: DatabaseSync, id: number): Ticket | null {
  const row = db.prepare('SELECT * FROM support_ticket WHERE id = ?').get(id) as Row | undefined;
  return row ? toTicket(row) : null;
}
