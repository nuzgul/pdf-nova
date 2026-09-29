#!/usr/bin/env node
/**
 * Copies the OCR engine (tesseract.js worker + WASM core) and the language
 * models into public/vendor so OCR is self-hosted: no CDN request, works under
 * the strict CSP, and nothing about the user's document leaves the site.
 * Runs before dev/build (see package.json). Output is git-ignored.
 */
import { copyFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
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
];

let copied = 0;
for (const [from, rel] of jobs) {
  const to = join(root, 'public', rel);
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  copied++;
}
console.log(`ocr assets: ${copied} copied, ${jobs.length - copied} up to date`);
