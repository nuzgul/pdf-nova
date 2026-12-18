'use client';

/** Trigger a browser download for a Blob. The object URL is revoked shortly after. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** SHA-256 of the bytes, as lowercase hex (Web Crypto; runs locally). */
export async function sha256Hex(bytes: Uint8Array | ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    bytes instanceof Uint8Array ? bytes.slice().buffer : bytes,
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

export function pdfBlob(bytes: Uint8Array): Blob {
  return new Blob([bytes.slice().buffer], { type: 'application/pdf' });
}

/** Only real document/image extensions are stripped, so "Invoice 2024.05" keeps its dot. */
const KNOWN_EXTENSION =
  /\.(?:pdf|docx?|xlsx?|pptx?|odt|ods|odp|rtf|txt|csv|md|html?|png|jpe?g|webp|gif|bmp|tiff?|heic|zip|epub|xml|json)$/i;

/** Sanitise a user-supplied output name and ensure the extension. */
export function outputName(name: string, extension: string, fallback = 'document'): string {
  const cleaned = name
    .replace(KNOWN_EXTENSION, '')
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-')
    .trim()
    .slice(0, 120);
  return `${cleaned || fallback}.${extension}`;
}

/** Bundle several files into a ZIP (fflate is loaded on demand). */
export async function zipFiles(entries: { name: string; bytes: Uint8Array }[]): Promise<Blob> {
  const { zipSync } = await import('fflate');
  const used = new Set<string>();
  const input: Record<string, Uint8Array> = {};
  for (const e of entries) {
    let name = e.name;
    for (let n = 2; used.has(name); n++) name = e.name.replace(/(\.[^.]+)?$/, ` (${n})$1`);
    used.add(name);
    input[name] = e.bytes;
  }
  // PDFs/images are already compressed: store without deflate for speed.
  const zipped = zipSync(input, { level: 0 });
  return new Blob([zipped.slice().buffer], { type: 'application/zip' });
}
