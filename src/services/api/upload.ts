import 'server-only';
import { ApiError } from './errors';

/**
 * Hard cap for routes that buffer the upload in memory, whatever the plan allows.
 * Larger files (Pro/Enterprise limits) need direct-to-storage uploads + async jobs
 * (docs/BACKEND_REQUIRED.md §5–6).
 */
export const IN_MEMORY_UPLOAD_MB = 100;

/** Effective per-request limit: the plan's cloud file limit, capped for in-memory processing. */
export function uploadLimitBytes(planLimitMb: number): number {
  return Math.min(planLimitMb, IN_MEMORY_UPLOAD_MB) * 1024 * 1024;
}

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
  const declared = Number(request.headers.get('content-length') ?? 0);
  if (declared > maxBytes + 64 * 1024) {
    throw new ApiError(
      'PAYLOAD_TOO_LARGE',
      `Files up to ${Math.floor(maxBytes / 1024 / 1024)} MB are supported.`,
    );
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new ApiError('BAD_REQUEST', 'Expected a multipart form upload.');
  }
  const file = form.get(field);
  if (!(file instanceof File) || file.size === 0) throw new ApiError('BAD_REQUEST', 'No file was uploaded.');
  if (file.size > maxBytes) {
    throw new ApiError(
      'PAYLOAD_TOO_LARGE',
      `Files up to ${Math.floor(maxBytes / 1024 / 1024)} MB are supported.`,
    );
  }
  const name = sanitizeFileName(file.name);
  const extension = (name.match(/\.([a-z0-9]+)$/i)?.[1] ?? '').toLowerCase();
  const kind = kinds.find((k) => EXTENSIONS[k].includes(extension));
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!kind || !contentMatches(kind, extension, bytes)) {
    throw new ApiError('UNSUPPORTED_MEDIA_TYPE', 'This file type is not supported by this tool.');
  }
  return { upload: { bytes, name, extension, kind }, form };
}
