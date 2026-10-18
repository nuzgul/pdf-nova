import 'server-only';
import { readLimitedBytes } from '@/services/api/body';
import { ApiError, providerFetch } from '@/services/api/errors';
import type { UploadKind } from '@/services/api/upload';
import { TARGET_TYPES, type ConversionProvider } from './types';

/** Used when an Office upload's name has no usable extension. */
const DEFAULT_EXTENSION: Partial<Record<UploadKind, string>> = {
  word: 'docx',
  excel: 'xlsx',
  powerpoint: 'pptx',
};

/** A small spreadsheet with a huge print range can render to an enormous PDF: refuse results above this. */
const MAX_OUTPUT_BYTES = 200 * 1024 * 1024;

/**
 * Gotenberg (https://gotenberg.dev) — self-hosted LibreOffice + Chromium in Docker.
 * Handles Office/HTML → PDF and PDF → PDF/A. It cannot produce Office files from PDFs.
 * Files are sent in the request body and never stored by this app.
 */
export function gotenbergProvider(baseUrl: string): ConversionProvider {
  const url = (path: string) => `${baseUrl.replace(/\/+$/, '')}${path}`;

  return {
    id: 'gotenberg',
    supports(kind, target) {
      if (target === 'pdf')
        return kind === 'word' || kind === 'excel' || kind === 'powerpoint' || kind === 'html';
      if (target === 'pdfa') return kind === 'pdf';
      return false;
    },
    async convert({ bytes, name, kind, target }, signal) {
      const form = new FormData();
      let endpoint: string;
      if (target === 'pdfa') {
        endpoint = '/forms/pdfengines/convert';
        form.append('files', new Blob([bytes as BlobPart], { type: 'application/pdf' }), 'document.pdf');
        form.append('pdfa', 'PDF/A-2b');
      } else if (kind === 'html') {
        endpoint = '/forms/chromium/convert/html';
        // Gotenberg requires the entry file to be called index.html.
        form.append('files', new Blob([bytes as BlobPart], { type: 'text/html' }), 'index.html');
      } else {
        endpoint = '/forms/libreoffice/convert';
        // A fixed name keeps the user's file name out of the converter; the extension picks the importer.
        const extension =
          /\.([a-z0-9]{1,5})$/i.exec(name)?.[1].toLowerCase() ?? DEFAULT_EXTENSION[kind] ?? 'bin';
        form.append('files', new Blob([bytes as BlobPart]), `document.${extension}`);
      }
      const res = await providerFetch('gotenberg', url(endpoint), { method: 'POST', body: form, signal });
      if (!res.ok) {
        console.error(`[conversion] gotenberg ${endpoint} failed with HTTP ${res.status}`);
        throw new ApiError('PROVIDER_ERROR', 'api.conversionFailed');
      }
      const out = await readLimitedBytes(
        res,
        MAX_OUTPUT_BYTES,
        () => new ApiError('PROVIDER_REFUSED', 'api.outputTooLarge'),
      );
      return { bytes: new Uint8Array(out.buffer, out.byteOffset, out.byteLength), ...TARGET_TYPES[target] };
    },
  };
}
