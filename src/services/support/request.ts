import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { ApiError } from '@/services/api/errors';
import { readLimitedBytes } from '@/services/api/body';
import { assertRateLimit, clientAddress, clientIp } from '@/services/api/rate-limit';
import { getAppDatabase, getAuthStatus } from '@/services/auth/instance';
import { readSession, type AccountSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';
import { WindowCounter } from '@/services/auth/window-counter';
import { recordSecurityEvent } from '@/services/security/events';
import { verifyCaptcha } from '@/services/security/turnstile';
import { MAX_ATTACHMENT_MB, supportFilesDir } from './files';
import { ticketUsage, type Ticket } from './tickets';

/** Shared checks of the /api/support routes. */
export async function openSupportRequest(
  request: Request,
): Promise<{ db: DatabaseSync; session: AccountSession | null; filesDir: string }> {
  assertRateLimit(request, 'support');
  if (request.method !== 'GET' && request.method !== 'HEAD') assertSameOrigin(request);
  const db = await getAppDatabase();
  const status = getAuthStatus();
  if (!db || !status.configured) throw new ApiError('NOT_CONFIGURED', 'api.accountsNotConfigured');
  return {
    db,
    session: await readSession(request.headers),
    filesDir: supportFilesDir(status.settings.dbPath),
  };
}

/** The multipart form of a support request (text fields + at most one small attachment). */
export async function readSupportForm(request: Request): Promise<FormData> {
  // Read with a cap that also holds for chunked bodies (no Content-Length), then parse.
  const bytes = await readLimitedBytes(request, (MAX_ATTACHMENT_MB + 1) * 1024 * 1024, () => {
    return new ApiError('PAYLOAD_TOO_LARGE', 'api.supportAttachmentSize', { size: MAX_ATTACHMENT_MB });
  });
  try {
    return await new Response(new Uint8Array(bytes), {
      headers: { 'content-type': request.headers.get('content-type') ?? '' },
    }).formData();
  } catch {
    throw new ApiError('BAD_REQUEST', 'api.expectedUpload');
  }
}

/** The uploaded file, if one was chosen. */
export async function formFile(form: FormData): Promise<{ name: string; bytes: Uint8Array } | null> {
  const files = form.getAll('file').filter((v): v is File => v instanceof File && v.size > 0);
  if (files.length > 1) throw new ApiError('BAD_REQUEST', 'api.supportAttachmentType');
  const file = files[0];
  return file ? { name: file.name, bytes: new Uint8Array(await file.arrayBuffer()) } : null;
}

export const field = (form: FormData, name: string) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

/** Seconds a person needs at least to fill in the form; faster submissions are scripts. */
const MIN_FILL_MS = 3000;

/**
 * Spam checks of the public form: the hidden `website` field must stay empty (people never see it, bots fill
 * it) and the form must have been open for a few seconds (`elapsed`, measured by the page). Refused openly.
 */
export function assertHuman(form: FormData): void {
  const elapsed = Number(field(form, 'elapsed'));
  if (field(form, 'website') !== '' || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
    recordSecurityEvent('spam_blocked');
    throw new ApiError('BAD_REQUEST', 'api.supportRejected');
  }
}

/** Bot check of a new ticket (Turnstile). A Cloudflare outage lets the request through. */
export async function assertCaptcha(request: Request, form: FormData): Promise<void> {
  const result = await verifyCaptcha(field(form, 'captchaToken'), {
    action: 'support_ticket',
    ip: clientIp(request),
  });
  if (result === 'missing') throw new ApiError('BAD_REQUEST', 'api.captchaRequired');
  if (result === 'invalid') throw new ApiError('FORBIDDEN', 'api.captchaFailed');
}

// ponytail: in-memory like the other limits (reset on restart, per instance).
const submissions = new WindowCounter(10 * 60_000, 10_000);
const MAX_PER_WINDOW = 5;

/** At most 5 new tickets per 10 minutes per client address and per email address. */
export function assertSubmissionLimit(request: Request, email: string): void {
  const keys = [`ip ${clientAddress(request)}`, `email ${email}`];
  const wait = Math.max(...keys.map((key) => submissions.retryAfter(key, MAX_PER_WINDOW)));
  if (wait > 0)
    throw new ApiError(
      'RATE_LIMITED',
      'api.supportTooMany',
      undefined,
      { retryAfter: wait },
      { 'Retry-After': String(wait) },
    );
  for (const key of keys) submissions.hit(key);
}

const replies = new WindowCounter(10 * 60_000, 10_000);
const MAX_MESSAGES = 100;
const MAX_ATTACHMENTS = 10;
const MAX_ATTACHMENT_BYTES = 25 * 1024 * 1024;

/**
 * Customer-side caps of one ticket (staff replies are not limited): 10 replies per 10 minutes per client
 * address and per ticket, at most 100 messages, and 10 attachments / 25 MB of attachments in total.
 * Counts the attempt, so refused ones also use up the allowance.
 */
export function assertReplyAllowed(
  db: DatabaseSync,
  request: Request,
  ticket: Ticket,
  hasFile: boolean,
): void {
  const keys = [`ip ${clientAddress(request)}`, `ticket ${ticket.ref}`];
  const wait = Math.max(...keys.map((key) => replies.retryAfter(key, 10)));
  if (wait > 0) {
    recordSecurityEvent('rate_limited');
    throw new ApiError(
      'RATE_LIMITED',
      'api.supportTooMany',
      undefined,
      { retryAfter: wait },
      { 'Retry-After': String(wait) },
    );
  }
  for (const key of keys) replies.hit(key);
  const used = ticketUsage(db, ticket.id);
  if (
    used.messages >= MAX_MESSAGES ||
    (hasFile && (used.attachments >= MAX_ATTACHMENTS || used.bytes >= MAX_ATTACHMENT_BYTES))
  )
    throw new ApiError('BAD_REQUEST', 'api.supportTicketFull');
}
