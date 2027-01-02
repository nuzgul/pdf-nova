import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { ApiError } from '@/services/api/errors';
import { sanitizeFileName } from '@/services/api/upload';
import type { StoredAttachment } from './tickets';

/**
 * Ticket attachments: one file per message, at most 5 MB, PDF / PNG / JPEG / plain text only — decided by the
 * file's first bytes (and a matching extension), never by what the browser claims. Files are stored on the data
 * volume next to the accounts database under random names, never executed or served inline: the download route
 * checks access and sends them as `attachment` with `nosniff`.
 */
export const MAX_ATTACHMENT_MB = 5;
const MAX_BYTES = MAX_ATTACHMENT_MB * 1024 * 1024;

const MIME = {
  pdf: 'application/pdf',
  png: 'image/png',
  jpeg: 'image/jpeg',
  txt: 'text/plain; charset=utf-8',
} as const;
const BY_EXTENSION: Record<string, keyof typeof MIME> = {
  pdf: 'pdf',
  png: 'png',
  jpg: 'jpeg',
  jpeg: 'jpeg',
  txt: 'txt',
};

const startsWith = (bytes: Uint8Array, signature: number[]) => signature.every((b, i) => bytes[i] === b);

function isUtf8Text(bytes: Uint8Array): boolean {
  if (bytes.includes(0)) return false;
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return true;
  } catch {
    return false;
  }
}

/** The type of an attachment from its content and extension, or null when it is not one of the allowed types. */
export function sniffAttachment(name: string, bytes: Uint8Array): string | null {
  const kind = BY_EXTENSION[name.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? ''];
  const ok =
    kind === 'pdf'
      ? startsWith(bytes, [0x25, 0x50, 0x44, 0x46, 0x2d]) // %PDF-
      : kind === 'png'
        ? startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
        : kind === 'jpeg'
          ? startsWith(bytes, [0xff, 0xd8, 0xff])
          : kind === 'txt' && isUtf8Text(bytes);
  return ok && kind ? MIME[kind] : null;
}

/** The folder for attachments: `support-files/` next to the accounts database (the writable data volume). */
export function supportFilesDir(dbPath: string): string {
  return join(dirname(resolve(dbPath)), 'support-files');
}

/** Validates and stores one uploaded file; returns what the database row needs. */
export function storeAttachment(dir: string, file: { name: string; bytes: Uint8Array }): StoredAttachment {
  if (file.bytes.length === 0 || file.bytes.length > MAX_BYTES)
    throw new ApiError('PAYLOAD_TOO_LARGE', 'api.supportAttachmentSize', { size: MAX_ATTACHMENT_MB });
  const originalName = sanitizeFileName(file.name);
  const mime = sniffAttachment(originalName, file.bytes);
  if (!mime) throw new ApiError('UNSUPPORTED_MEDIA_TYPE', 'api.supportAttachmentType');
  const storedName = randomBytes(16).toString('hex');
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  writeFileSync(join(dir, storedName), file.bytes, { flag: 'wx', mode: 0o600 });
  return { storedName, originalName, mime, size: file.bytes.length };
}

const STORED_NAME = /^[0-9a-f]{32}$/;

export function readAttachment(dir: string, storedName: string): Buffer {
  if (!STORED_NAME.test(storedName)) throw new ApiError('NOT_FOUND', 'api.supportNotFound');
  return readFileSync(join(dir, storedName));
}

/** Removes a stored file whose database row could not be written. */
export function discardAttachment(dir: string, attachment: StoredAttachment | null): void {
  if (attachment && STORED_NAME.test(attachment.storedName))
    rmSync(join(dir, attachment.storedName), { force: true });
}
