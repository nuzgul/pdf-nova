#!/usr/bin/env node
/**
 * Verifies per-route code splitting against a running production server.
 *
 * For each route it collects the JavaScript the page loads up front
 * (<script src> + modulepreload), sums the size and checks that heavy
 * libraries and other tools' workspaces are NOT included.
 *
 * Usage: npm run build && npx next start -p 3000 & node scripts/check-bundles.mjs [baseUrl]
 */
const base = process.argv[2] || 'http://localhost:3000';

/** Strings that only exist in a given module's code. */
const MARKERS = {
  'pdf-lib': 'Hopding/pdf-lib',
  'pdf.js': 'GlobalWorkerOptions',
  fflate: 'invalid zip data',
  'merge workspace': 'Visual Collation',
  'split workspace': 'Page Layout Inspector',
  'organize workspace': 'Shift-click to select a range',
  'compress workspace': 'Structural clean-up',
  'watermark workspace': 'Mark configuration',
  'pdf-to-image workspace': 'Pixel output',
  'crop workspace': 'Application scope',
  'remove-blank workspace': 'Ink coverage threshold',
  'pdf-to-text workspace': 'Mark page breaks',
  'metadata workspace': 'Hidden document properties',
  'pdf-to-word workspace': 'Rebuilt document structure',
  'ocr workspace': 'Pages to recognise',
  'editor workspace': 'editing surface',
  docx: 'wordprocessingml.document.main+xml',
  'security workspace': 'Protection found',
  'redact workspace': 'marks are see-through here',
  'fill-form workspace': 'Flatten the form',
  'repair workspace': 'Repair report',
  'pdf-to-excel workspace': 'Workbook layout',
  'extract-images workspace': 'Hide pictures smaller than',
  'pdf-to-csv workspace': 'UTF-8 byte order mark',
  'read-aloud workspace': 'Voice and speed',
  'pdf-to-powerpoint workspace': 'Pictures, shapes and backgrounds stay',
  'translate workspace': 'Continue translating',
  qpdf: 'qpdf.wasm',
  // Cloud-drive provider code loads on the first click of a drive button only (features/cloud-drives).
  'google drive adapter': 'upload/drive/v3/files',
  'dropbox adapter': 'upload_session/append_v2',
  'onedrive adapter': 'FilePicker.aspx',
  'drive CSP table': 'dropins.js',
};

const ROUTES = {
  '/': [],
  '/tools': [],
  '/pricing': [],
  '/dashboard': [],
  '/files': [],
  '/settings': [],
  '/merge-pdf': ['merge workspace'],
  '/split-pdf': ['split workspace'],
  '/compress-pdf': ['compress workspace'],
  '/watermark-pdf': ['watermark workspace'],
  '/pdf-to-jpg': ['pdf-to-image workspace'],
  '/crop-pdf': ['crop workspace'],
  '/remove-blank-pages': ['remove-blank workspace'],
  '/pdf-to-text': ['pdf-to-text workspace'],
  '/remove-pdf-metadata': ['metadata workspace'],
  '/pdf-to-word': ['pdf-to-word workspace'],
  '/ocr-pdf': ['ocr workspace'],
  '/edit-pdf': ['editor workspace'],
  '/sign-pdf': ['editor workspace'],
  '/protect-pdf': ['security workspace'],
  '/redact-pdf': ['redact workspace'],
  '/fill-pdf-form': ['fill-form workspace'],
  '/repair-pdf': ['repair workspace'],
  '/pdf-to-excel': ['pdf-to-excel workspace'],
  '/extract-pdf-images': ['extract-images workspace'],
  '/pdf-to-csv': ['pdf-to-csv workspace'],
  '/read-pdf-aloud': ['read-aloud workspace'],
  '/pdf-to-powerpoint': ['pdf-to-powerpoint workspace'],
  '/translate-pdf': ['translate workspace'],
  '/create-pdf': [],
  '/compare-pdf': [],
  '/pdf-form-builder': [],
  '/scan-to-pdf': [],
};

const cache = new Map();
async function text(url) {
  if (!cache.has(url))
    cache.set(
      url,
      fetch(url).then(async (r) => {
        if (!r.ok) throw new Error(`Bundle check: ${url} returned HTTP ${r.status}`);
        const body = await r.text();
        if (!body.trim()) throw new Error(`Bundle check: ${url} returned an empty response`);
        return body;
      }),
    );
  return cache.get(url);
}

let failed = false;
for (const [route, allowed] of Object.entries(ROUTES)) {
  const html = await text(base + route);
  const srcs = new Set(
    [
      ...html.matchAll(/<script[^>]+src="([^"]+\.js[^"]*)"/g),
      ...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+)"/g),
    ].map((m) => new URL(m[1], base).toString()),
  );
  if (srcs.size === 0) throw new Error(`Bundle check: ${route} contains no initial JavaScript`);
  let bytes = 0;
  const found = new Set();
  for (const src of srcs) {
    const code = await text(src);
    bytes += code.length;
    for (const [label, marker] of Object.entries(MARKERS)) if (code.includes(marker)) found.add(label);
  }
  const unexpected = [...found].filter((f) => !allowed.includes(f));
  const status = unexpected.length ? 'FAIL' : 'ok  ';
  if (unexpected.length) failed = true;
  console.log(
    `${status} ${route.padEnd(16)} ${String(srcs.size).padStart(2)} chunks ${(bytes / 1024).toFixed(0).padStart(5)} KB raw` +
      (found.size ? `  includes: ${[...found].join(', ')}` : '') +
      (unexpected.length ? `  UNEXPECTED: ${unexpected.join(', ')}` : ''),
  );
}
process.exit(failed ? 1 : 0);
