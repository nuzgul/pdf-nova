#!/usr/bin/env node
/**
 * Copies runtime assets into public/vendor so they are self-hosted: no CDN
 * request, works under the strict CSP, and nothing about the user's document
 * leaves the site. Runs before dev/build (see package.json). Output is git-ignored.
 *
 * - OCR: tesseract.js worker + WASM core and the language models.
 * - qpdf (WASM) for Protect / Unlock PDF.
 * - pdf.js: WASM decoders for JPEG 2000 / JBIG2 images (common in scans) and ICC
 *   colour, CMaps for CJK text, and the standard 14 font data (see lib/pdf/render.ts).
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const pkgDir = (name) => dirname(require.resolve(`${name}/package.json`));

export const OCR_LANGUAGES = ['eng', 'fra', 'ara', 'spa', 'deu', 'ita'];

const jobs = [
  [join(pkgDir('tesseract.js'), 'dist/worker.min.js'), 'vendor/tesseract/worker.min.js'],
  // LSTM-only cores (we always use the LSTM engine); the loader picks one by CPU features.
  ...['relaxedsimd-lstm', 'simd-lstm', 'lstm'].map((v) => [
    join(pkgDir('tesseract.js-core'), `tesseract-core-${v}.wasm.js`),
    `vendor/tesseract/core/tesseract-core-${v}.wasm.js`,
  ]),
  ...OCR_LANGUAGES.map((l) => [
    join(pkgDir(`@tesseract.js-data/${l}`), `4.0.0_best_int/${l}.traineddata.gz`),
    `vendor/tessdata/${l}.traineddata.gz`,
  ]),
  // qpdf (WASM) for Protect / Unlock PDF.
  [join(pkgDir('@neslinesli93/qpdf-wasm'), 'dist/qpdf.wasm'), 'vendor/qpdf/qpdf.wasm'],
];

const pdfjsDir = pkgDir('pdfjs-dist');
const pdfjsAssets = {
  cmaps: (f) => f.endsWith('.bcmap') || f === 'LICENSE',
  standard_fonts: (f) => !f.startsWith('.'),
  wasm: (f) =>
    (f.endsWith('.wasm') || f.endsWith('_nowasm_fallback.js') || f.startsWith('LICENSE')) &&
    !f.startsWith('quickjs'),
};
for (const [dir, keep] of Object.entries(pdfjsAssets)) {
  for (const file of readdirSync(join(pdfjsDir, dir)).filter(keep)) {
    jobs.push([join(pdfjsDir, dir, file), `vendor/pdfjs/${dir}/${file}`]);
  }
}

let copied = 0;
for (const [from, rel] of jobs) {
  const to = join(root, 'public', rel);
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  copied++;
}
console.log(`vendor assets: ${copied} copied, ${jobs.length - copied} up to date`);
