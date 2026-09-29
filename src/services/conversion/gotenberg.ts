import 'server-only';
import { ApiError, providerFetch } from '@/services/api/errors';
import { TARGET_TYPES, type ConversionProvider } from './types';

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
        form.append('files', new Blob([bytes as BlobPart]), name);
      }
      const res = await providerFetch('gotenberg', url(endpoint), { method: 'POST', body: form, signal });
      if (!res.ok) {
        console.error(`[conversion] gotenberg ${endpoint} failed with HTTP ${res.status}`);
        throw new ApiError('PROVIDER_ERROR', 'The conversion service could not convert this file.');
      }
      return { bytes: new Uint8Array(await res.arrayBuffer()), ...TARGET_TYPES[target] };
    },
  };
}
