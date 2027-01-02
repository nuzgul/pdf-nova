import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import { deleteUser } from '@/services/admin/users';
import { assertReplyAllowed, readSupportForm } from './request';
import { eraseUserData, purgeExpiredSupportData } from './retention';
import { readAttachment, sniffAttachment, storeAttachment } from './files';
import {
  addMessage,
  cleanText,
  createTicket,
  findTicketForViewer,
  getTicket,
  listMessages,
  listUserTickets,
  searchTickets,
  supportStaff,
  ticketUsage,
  updateTicket,
  validateTicketInput,
  type TicketInput,
} from './tickets';

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'support-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  const auth = await createMigratedAuth(status.settings, db);
  const add = async (email: string) => {
    await auth.api.signUpEmail({
      body: { name: email.split('@')[0], email, password: 'a long enough passphrase' },
    });
    return (db.prepare('SELECT id FROM user WHERE email = ?').get(email) as { id: string }).id;
  };
  return { db, add, auth };
}

const input: TicketInput = {
  name: 'Ada',
  email: 'ada@example.test',
  subject: 'Merge fails',
  category: 'pdf_tool',
  message: 'Merging two files shows an error.',
};
const at = (iso: string) => new Date(iso).getTime();

describe('ticket references', () => {
  it('are unique, sequential and restart every year', async () => {
    const { db } = await setup();
    const refs = [1, 2, 3].map(
      () => createTicket(db, { ...input, userId: null, locale: 'en' }, at('2026-05-01')).ticket.ref,
    );
    expect(refs).toEqual(['PN-2026-000001', 'PN-2026-000002', 'PN-2026-000003']);
    expect(createTicket(db, { ...input, userId: null, locale: 'fr' }, at('2027-01-01')).ticket.ref).toBe(
      'PN-2027-000001',
    );
    expect(createTicket(db, { ...input, userId: null, locale: 'en' }, at('2026-12-31')).ticket.ref).toBe(
      'PN-2026-000004',
    );
    // The database refuses a duplicate number even if the counter were bypassed.
    expect(() =>
      db
        .prepare(
          `INSERT INTO support_ticket (ref, year, seq, name, email, subject, category, created_at, updated_at)
           VALUES ('PN-2026-999999', 2026, 1, 'x', 'x@x.test', 'x', 'other', 0, 0)`,
        )
        .run(),
    ).toThrow(/UNIQUE/);
  });

  it('rolls the counter back when the ticket cannot be saved', async () => {
    const { db } = await setup();
    expect(() => createTicket(db, { ...input, userId: 'no-such-user', locale: 'en' })).toThrow(/FOREIGN KEY/);
    expect(createTicket(db, { ...input, userId: null, locale: 'en' }).ticket.ref).toMatch(/-000001$/);
  });
});

describe('validation', () => {
  it('accepts a normal request and cleans the text', () => {
    const ok = validateTicketInput({
      ...input,
      email: ' Ada@Example.TEST ',
      subject: 'Bad‮\u0007 subject',
      message: 'Line 1\r\nLine 2\u0000',
    });
    expect(ok).toMatchObject({
      email: 'ada@example.test',
      subject: 'Bad subject',
      message: 'Line 1\nLine 2',
    });
    expect(cleanText('  a\tb  ', true)).toBe('a\tb');
  });

  it('refuses bad or oversized fields', () => {
    const bad = (patch: Record<string, unknown>) => () => validateTicketInput({ ...input, ...patch });
    expect(bad({ name: '' })).toThrow(/name/);
    expect(bad({ name: 'x'.repeat(101) })).toThrow(/name/);
    expect(bad({ email: 'not-an-email' })).toThrow(/email/);
    expect(bad({ email: 'a@b' })).toThrow(/email/);
    expect(bad({ subject: 'ab' })).toThrow(/subject/);
    expect(bad({ category: 'admin' })).toThrow(/topic/);
    expect(bad({ message: 'short' })).toThrow(/message/);
    expect(bad({ message: 'x'.repeat(10_001) })).toThrow(/message/);
    expect(bad({ message: 42 })).toThrow(/message/);
  });
});

describe('ticket access', () => {
  it('opens a ticket only for its account or the right guest key, and looks the same otherwise', async () => {
    const { db, add } = await setup();
    const alice = await add('alice@example.test');
    const bob = await add('bob@example.test');
    const own = createTicket(db, { ...input, userId: alice, locale: 'en' });
    expect(own.key).toBeNull();
    expect(findTicketForViewer(db, own.ticket.ref, { userId: alice })?.id).toBe(own.ticket.id);
    expect(findTicketForViewer(db, own.ticket.ref, { userId: bob })).toBeNull();
    expect(findTicketForViewer(db, own.ticket.ref, { key: 'anything' })).toBeNull();
    expect(listUserTickets(db, bob)).toEqual([]);
    expect(listUserTickets(db, alice).map((t) => t.ref)).toEqual([own.ticket.ref]);

    const guest = createTicket(db, { ...input, userId: null, locale: 'de' });
    expect(guest.key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(findTicketForViewer(db, guest.ticket.ref, { key: guest.key })?.id).toBe(guest.ticket.id);
    expect(
      findTicketForViewer(db, guest.ticket.ref, {
        key: guest.key!.slice(0, -1) + (guest.key!.endsWith('A') ? 'B' : 'A'),
      }),
    ).toBeNull();
    expect(findTicketForViewer(db, guest.ticket.ref, { key: '' })).toBeNull();
    expect(findTicketForViewer(db, guest.ticket.ref, { userId: alice })).toBeNull();
    expect(findTicketForViewer(db, 'PN-2099-000001', { key: guest.key })).toBeNull();
    expect(findTicketForViewer(db, "x' OR 1=1 --", { key: guest.key })).toBeNull();
    // Only the hash of the key is stored.
    const stored = db
      .prepare('SELECT access_token_hash FROM support_ticket WHERE id = ?')
      .get(guest.ticket.id) as {
      access_token_hash: string;
    };
    expect(stored.access_token_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(db.prepare('SELECT * FROM support_ticket').all())).not.toContain(guest.key);
  });
});

describe('conversation', () => {
  it('hides internal notes from customers and reopens the ticket when the customer replies', async () => {
    const { db, add } = await setup();
    const agent = await add('agent@example.test');
    const { ticket } = createTicket(db, { ...input, userId: null, locale: 'en' });
    addMessage(db, ticket, {
      authorType: 'staff',
      authorId: agent,
      body: 'Customer seems confused',
      internal: true,
    });
    addMessage(db, ticket, { authorType: 'staff', authorId: agent, body: 'Please try again.' });
    expect(listMessages(db, ticket.id, false).map((m) => m.body)).toEqual([
      input.message,
      'Please try again.',
    ]);
    expect(
      listMessages(db, ticket.id, true)
        .filter((m) => m.internal)
        .map((m) => m.body),
    ).toEqual(['Customer seems confused']);
    // A customer can never write an internal note.
    addMessage(db, ticket, { authorType: 'customer', authorId: null, body: 'hidden?', internal: true });
    expect(listMessages(db, ticket.id, false).at(-1)?.body).toBe('hidden?');

    expect(updateTicket(db, ticket, { status: 'closed', priority: 'high' })).toEqual([
      'status: open → closed',
      'priority: normal → high',
    ]);
    expect(getTicket(db, ticket.ref)).toMatchObject({ status: 'closed', priority: 'high' });
    expect(getTicket(db, ticket.ref)?.closedAt).not.toBeNull();
    addMessage(db, getTicket(db, ticket.ref)!, {
      authorType: 'customer',
      authorId: null,
      body: 'Still broken',
    });
    expect(getTicket(db, ticket.ref)).toMatchObject({ status: 'open', closedAt: null });
  });

  it('searches with literal wildcards and lists only support staff', async () => {
    const { db, add } = await setup();
    createTicket(db, { ...input, subject: '100% broken', userId: null, locale: 'en' }, at('2026-03-01'));
    createTicket(db, { ...input, subject: 'Other thing', userId: null, locale: 'en' }, at('2026-03-02'));
    expect(searchTickets(db, { q: '%', page: 1, pageSize: 10 }).total).toBe(1);
    expect(searchTickets(db, { q: 'pn-2026-000002', page: 1, pageSize: 10 }).rows[0]?.subject).toBe(
      'Other thing',
    );
    expect(searchTickets(db, { status: 'open', assignee: 'none', page: 1, pageSize: 10 }).total).toBe(2);
    const agent = await add('agent@example.test');
    const analyst = await add('analyst@example.test');
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES (?, 'SUPPORT_AGENT', 'active', 0, 0), (?, 'READ_ONLY_ANALYST', 'active', 0, 0)",
    ).run(agent, analyst);
    expect(supportStaff(db).map((s) => s.email)).toEqual(['agent@example.test']);
  });
});

describe('attachments', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pdfnova-support-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const bytes = (...values: number[]) => new Uint8Array(values);
  const pdf = new TextEncoder().encode('%PDF-1.7\n%…');
  const png = bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0);

  it('accepts only PDF, PNG, JPEG and text, by content and extension', () => {
    expect(sniffAttachment('a.pdf', pdf)).toBe('application/pdf');
    expect(sniffAttachment('a.PNG', png)).toBe('image/png');
    expect(sniffAttachment('a.jpeg', bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(sniffAttachment('notes.txt', new TextEncoder().encode('héllo'))).toMatch(/^text\/plain/);
    expect(sniffAttachment('a.pdf', bytes(0x4d, 0x5a, 0x90))).toBeNull(); // a Windows program renamed .pdf
    expect(sniffAttachment('a.jpg', png)).toBeNull();
    expect(sniffAttachment('a.txt', bytes(0x41, 0, 0x42))).toBeNull();
    expect(sniffAttachment('a.txt', bytes(0xc3, 0x28))).toBeNull(); // not UTF-8
    expect(sniffAttachment('page.html', new TextEncoder().encode('<script>'))).toBeNull();
    expect(sniffAttachment('a.svg', new TextEncoder().encode('<svg/>'))).toBeNull();
  });

  it('stores files under random names and enforces the size limit', () => {
    const stored = storeAttachment(dir, { name: '../../etc/report.pdf', bytes: pdf });
    expect(stored).toMatchObject({ originalName: 'report.pdf', mime: 'application/pdf', size: pdf.length });
    expect(stored.storedName).toMatch(/^[0-9a-f]{32}$/);
    expect(readdirSync(dir)).toEqual([stored.storedName]);
    expect(Buffer.from(readAttachment(dir, stored.storedName))).toEqual(Buffer.from(pdf));
    expect(() => readAttachment(dir, '../x')).toThrow();
    expect(() =>
      storeAttachment(dir, { name: 'big.txt', bytes: new Uint8Array(5 * 1024 * 1024 + 1) }),
    ).toThrow(/5 MB/);
    expect(() => storeAttachment(dir, { name: 'x.exe', bytes: bytes(0x4d, 0x5a) })).toThrow(/PDF, PNG/);
  });
});

describe('support form body', () => {
  const stream = (size: number) =>
    new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new Uint8Array(size));
        controller.close();
      },
    });
  const post = (body: BodyInit, type: string) =>
    new Request('http://localhost/api/support/tickets', {
      method: 'POST',
      headers: { 'content-type': type },
      body,
      duplex: 'half',
    } as RequestInit);

  it('refuses a chunked body (no Content-Length) over the cap', async () => {
    await expect(
      readSupportForm(post(stream(7 * 1024 * 1024), 'multipart/form-data; boundary=x')),
    ).rejects.toMatchObject({
      status: 413,
    });
  });

  it('still parses a normal form', async () => {
    const body = new FormData();
    body.set('subject', 'hi');
    const request = new Request('http://localhost/x', { method: 'POST', body });
    expect((await readSupportForm(request)).get('subject')).toBe('hi');
  });
});

describe('customer reply caps', () => {
  const att = { storedName: 'a'.repeat(32), originalName: 'a.txt', mime: 'text/plain', size: 1024 * 1024 };
  const req = (ip: string) => new Request('http://localhost/x', { headers: { 'x-forwarded-for': ip } });

  it('counts messages and attachments, refuses past the limits', async () => {
    const { db } = await setup();
    const { ticket } = createTicket(db, { ...input, userId: null, locale: 'en' });
    for (let i = 0; i < 10; i++)
      addMessage(
        db,
        ticket,
        { authorType: 'customer', authorId: null, body: 'hi' },
        {
          ...att,
          storedName: String(i).padStart(32, '0'),
        },
      );
    expect(ticketUsage(db, ticket.id)).toEqual({ messages: 11, attachments: 10, bytes: 10 * att.size });
    expect(() => assertReplyAllowed(db, req('9.9.9.1'), ticket, true)).toThrow(/limit/);
    expect(() => assertReplyAllowed(db, req('9.9.9.2'), ticket, false)).not.toThrow();
  });

  it('limits replies per ticket to 10 per window', async () => {
    const { db } = await setup();
    const { ticket } = createTicket(db, { ...input, userId: null, locale: 'en' }, at('2031-01-01'));
    for (let i = 0; i < 10; i++) assertReplyAllowed(db, req(`8.8.8.${i}`), ticket, false);
    expect(() => assertReplyAllowed(db, req('8.8.8.99'), ticket, false)).toThrow(/several requests/);
  });
});

describe('retention and erasure', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pdfnova-retention-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const pdf = new TextEncoder().encode('%PDF-1.7\n%…');
  const count = (db: Awaited<ReturnType<typeof setup>>['db'], sql: string, ...args: string[]) =>
    (db.prepare(`SELECT COUNT(*) AS n FROM ${sql}`).get(...args) as { n: number }).n;
  const DAY = 24 * 60 * 60 * 1000;

  it('deleting an account removes its tickets and files and unlinks its usage rows', async () => {
    const { db, add, auth } = await setup();
    const ada = await add('ada@example.test');
    const agent = await add('agent@example.test');
    const file = storeAttachment(dir, { name: 'a.pdf', bytes: pdf });
    const { ticket } = createTicket(db, { ...input, userId: ada, locale: 'en', attachment: file });
    addMessage(db, ticket, { authorType: 'staff', authorId: agent, body: 'Looking into it.' });
    const other = createTicket(db, { ...input, userId: agent, locale: 'en' }).ticket;
    db.prepare(
      `INSERT INTO usage_event (at, kind, tool, outcome, duration_ms, user_id) VALUES (0, 'ai', 'x', 'ok', 1, ?)`,
    ).run(ada);
    db.prepare(
      `INSERT INTO tool_run (id, at, day, tool, outcome, visitor, user_id) VALUES ('r', 0, 'd', 't', 'ok', 'v', ?)`,
    ).run(ada);

    // The Better Auth delete hook erases (same path as the account page and the admin).
    await deleteUser(auth, ada);
    expect(getTicket(db, ticket.ref)).toBeNull();
    expect(getTicket(db, other.ref)).not.toBeNull();
    expect(count(db, 'support_message WHERE ticket_id = ?', String(ticket.id))).toBe(0);
    expect(count(db, 'usage_event WHERE user_id IS NOT NULL')).toBe(0);
    expect(count(db, 'usage_event')).toBe(1); // the count stays, the account link goes
    expect(count(db, 'tool_run WHERE user_id IS NOT NULL')).toBe(0);

    // The files go with the ticket (the hook uses the data folder; here the same function with a test folder).
    const second = storeAttachment(dir, { name: 'b.pdf', bytes: pdf });
    createTicket(db, { ...input, userId: agent, locale: 'en', attachment: second });
    eraseUserData(db, dir, agent);
    expect(existsSync(join(dir, second.storedName))).toBe(false);
    expect(count(db, 'support_ticket')).toBe(0);
    expect(count(db, 'support_message WHERE author_id IS NOT NULL')).toBe(0);
  });

  it('also erases guest tickets from the deleted account email, only when that email is verified', async () => {
    const { db, add } = await setup();
    const ada = await add('ada@example.test');
    const file = storeAttachment(dir, { name: 'a.pdf', bytes: pdf });
    const guest = createTicket(db, {
      ...input,
      email: 'Ada@Example.test',
      userId: null,
      locale: 'en',
      attachment: file,
    });
    const stranger = createTicket(db, { ...input, email: 'other@example.test', userId: null, locale: 'en' });

    eraseUserData(db, dir, ada); // unverified: someone may have signed up with an address that is not theirs
    expect(getTicket(db, guest.ticket.ref)).not.toBeNull();

    db.prepare('UPDATE user SET emailVerified = 1 WHERE id = ?').run(ada);
    eraseUserData(db, dir, ada);
    expect(getTicket(db, guest.ticket.ref)).toBeNull();
    expect(existsSync(join(dir, file.storedName))).toBe(false);
    expect(getTicket(db, stranger.ticket.ref)).not.toBeNull();
  });

  it('drops files 90 days after closing and whole tickets after 2 years, never open ones', async () => {
    const { db } = await setup();
    const t0 = at('2026-01-01');
    const make = (closedDaysAgo: number | null) => {
      const file = storeAttachment(dir, { name: 'a.pdf', bytes: pdf });
      const { ticket } = createTicket(db, { ...input, userId: null, locale: 'en', attachment: file }, t0);
      if (closedDaysAgo !== null) updateTicket(db, ticket, { status: 'closed' }, t0 - closedDaysAgo * DAY);
      return { ref: ticket.ref, file: join(dir, file.storedName) };
    };
    const open = make(null);
    const recent = make(89);
    const old = make(91);
    const ancient = make(731);

    expect(purgeExpiredSupportData(db, dir, t0)).toEqual({ tickets: 1, attachments: 1 });
    expect(getTicket(db, ancient.ref)).toBeNull();
    expect(existsSync(ancient.file)).toBe(false);
    expect(getTicket(db, old.ref)).not.toBeNull(); // the text stays
    expect(existsSync(old.file)).toBe(false);
    expect(count(db, 'support_attachment')).toBe(2);
    for (const kept of [open, recent]) expect(existsSync(kept.file)).toBe(true);
  });
});

describe('support form capacity', () => {
  const slow = (ip: string) => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const body = new ReadableStream<Uint8Array>({
      async pull(controller) {
        await gate;
        controller.close();
      },
    });
    const request = new Request('http://localhost/api/support/tickets', {
      method: 'POST',
      headers: { 'content-type': 'multipart/form-data; boundary=x', 'x-forwarded-for': ip },
      body,
      duplex: 'half',
    } as RequestInit);
    return { request, release };
  };

  it('holds at most one upload per address and four overall, then frees the slots', async () => {
    const held = ['203.0.113.1', '203.0.113.2', '203.0.113.3', '203.0.113.4'].map((ip) => slow(ip));
    const running = held.map((h) => readSupportForm(h.request).catch(() => null));
    await new Promise((r) => setTimeout(r, 20));
    const again = slow('203.0.113.1');
    await expect(readSupportForm(again.request)).rejects.toMatchObject({ status: 503 });
    const fifth = slow('203.0.113.5');
    await expect(readSupportForm(fifth.request)).rejects.toMatchObject({ status: 503 });
    for (const h of held) h.release();
    await Promise.all(running);
    const body = new FormData();
    body.set('subject', 'hi');
    const ok = new Request('http://localhost/x', {
      method: 'POST',
      body,
      headers: { 'x-forwarded-for': '203.0.113.1' },
    });
    expect((await readSupportForm(ok)).get('subject')).toBe('hi');
  });
});
