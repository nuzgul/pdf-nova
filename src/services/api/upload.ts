import 'server-only';
import { recordSecurityEvent } from '@/services/security/events';
import { readLimitedBytes, type MinReadRate } from './body';
import { ApiError } from './errors';

/**
 * Hard cap for routes that buffer the upload in memory, whatever the plan allows.
 * Larger files (Pro/Enterprise limits) need direct-to-storage uploads + async jobs
 * (docs/BACKEND_REQUIRED.md §5–6).
 */
const IN_MEMORY_UPLOAD_MB = 100;

/** Effective per-request limit: the plan's cloud file limit, capped for in-memory processing. */
export function uploadLimitBytes(planLimitMb: number): number {
  return Math.min(planLimitMb, IN_MEMORY_UPLOAD_MB) * 1024 * 1024;
}

/**
 * Uploads are read inside a conversion slot (they are what fills the memory), so a client sending a few bytes a
 * second must not keep one: 20 s, plus 1 s per 50 KB received (≈ 400 kbit/s), 5 minutes at most. Same rule as the
 * Apache `RequestReadTimeout body=20,MinRate=50000` line proposed for the proxy (docs/SECURITY.md).
 */
const UPLOAD_MIN_RATE: Omit<MinReadRate, 'tooSlow'> = {
  graceMs: 20_000,
  bytesPerSecond: 50_000,
  maxMs: 5 * 60_000,
};

export type UploadKind = 'pdf' | 'word' | 'excel' | 'powerpoint' | 'html';

export interface Upload {
  bytes: Uint8Array;
  /** Sanitised base name (no path), used only to name the result. Never logged. */
  name: string;
  extension: string;
  kind: UploadKind;
}

const EXTENSIONS: Record<UploadKind, readonly string[]> = {
  pdf: ['pdf'],
  word: ['doc', 'docx', 'odt', 'rtf'],
  excel: ['xls', 'xlsx', 'ods', 'csv'],
  powerpoint: ['ppt', 'pptx', 'odp'],
  html: ['html', 'htm'],
};

const startsWith = (bytes: Uint8Array, sig: number[]) => sig.every((b, i) => bytes[i] === b);
const ZIP = [0x50, 0x4b, 0x03, 0x04]; // docx/xlsx/pptx/od*
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]; // doc/xls/ppt

/** Content sniffing, so a renamed file can't smuggle another format past the extension check. */
function contentMatches(kind: UploadKind, ext: string, bytes: Uint8Array): boolean {
  switch (kind) {
    case 'pdf':
      // "%PDF-" must appear near the start (some producers prepend junk bytes).
      return new TextDecoder('latin1').decode(bytes.subarray(0, 1024)).includes('%PDF-');
    case 'html':
      return !bytes.subarray(0, 4096).includes(0);
    default:
      if (ext === 'csv' || ext === 'rtf') return !bytes.subarray(0, 4096).includes(0);
      return startsWith(bytes, ZIP) || startsWith(bytes, OLE);
  }
}

/** Base name without path, control or reserved characters, at most 120 characters. */
export function sanitizeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? 'document';
  const clean = base.replace(/[\u0000-\u001f\u007f"<>|:*?]/g, '').trim();
  return (clean || 'document').slice(0, 120);
}

/**
 * Reads one uploaded file from multipart form data and validates its type and size.
 * The file is held in memory only for the duration of the request.
 */
export async function readUpload(
  request: Request,
  { kinds, maxBytes, field = 'file' }: { kinds: readonly UploadKind[]; maxBytes: number; field?: string },
): Promise<{ upload: Upload; form: FormData }> {
  const tooLarge = () => {
    recordSecurityEvent('upload_rejected');
    return new ApiError('PAYLOAD_TOO_LARGE', 'api.fileTooLarge', {
      size: Math.floor(maxBytes / 1024 / 1024),
    });
  };
  // Counted while reading, so a chunked upload without Content-Length is capped too (64 KB for the form fields).
  const body = await readLimitedBytes(request, maxBytes + 64 * 1024, tooLarge, {
    ...UPLOAD_MIN_RATE,
    tooSlow: () => {
      recordSecurityEvent('upload_rejected');
      return new ApiError('BAD_REQUEST', 'api.uploadTooSlow');
    },
  });
  let form: FormData;
  try {
    // A view, not a copy, of the bytes read.
    form = await new Response(new Uint8Array(body.buffer, body.byteOffset, body.byteLength) as BodyInit, {
      headers: { 'content-type': request.headers.get('content-type') ?? '' },
    }).formData();
  } catch {
    throw new ApiError('BAD_REQUEST', 'api.expectedUpload');
  }
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) throw new ApiError('BAD_REQUEST', 'api.noFile');
  if (file.size > maxBytes) throw tooLarge();
  const name = sanitizeFileName(file.name);
  const extension = (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase();
  const kind = kinds.find((k) => EXTENSIONS[k].includes(extension));
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!kind || !contentMatches(kind, extension, bytes)) {
    recordSecurityEvent('upload_rejected');
    throw new ApiError('UNSUPPORTED_MEDIA_TYPE', 'api.unsupportedType');
  }
  return { upload: { bytes, name, extension, kind }, form };
}
