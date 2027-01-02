import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Short-lived proof that someone just authenticated as a user but was refused a session because the
 * plan's session limit was reached. It only allows listing that user's sessions and signing one of
 * them out (see /api/account/session-limit) — it can never be exchanged for a session itself.
 * Format: base64url(JSON {u: userId, e: expiry ms}) + "." + HMAC-SHA256(secret, "session-limit." + payload).
 * It travels in an HttpOnly cookie, never in a URL.
 */
export const LIMIT_COOKIE = 'pdfnova-session-limit';
export const LIMIT_TICKET_TTL_MS = 5 * 60 * 1000;

const mac = (secret: string, payload: string) =>
  createHmac('sha256', secret).update(`session-limit.${payload}`).digest();

export function signLimitTicket(secret: string, userId: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ u: userId, e: now + LIMIT_TICKET_TTL_MS })).toString(
    'base64url',
  );
  return `${payload}.${mac(secret, payload).toString('base64url')}`;
}

/** The user id the ticket was issued for, or null when it is missing, forged, malformed or expired. */
export function verifyLimitTicket(
  secret: string,
  ticket: string | undefined | null,
  now = Date.now(),
): string | null {
  if (!ticket || ticket.length > 512) return null;
  const [payload, signature, extra] = ticket.split('.');
  if (!payload || !signature || extra !== undefined) return null;
  const expected = mac(secret, payload);
  const given = Buffer.from(signature, 'base64url');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const { u, e } = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      u?: unknown;
      e?: unknown;
    };
    return typeof u === 'string' && u && typeof e === 'number' && e > now ? u : null;
  } catch {
    return null;
  }
}

/** Value of one cookie from a Cookie header, or undefined. */
export function readCookie(header: string | null | undefined, name: string): string | undefined {
  for (const part of (header ?? '').split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return undefined;
}
