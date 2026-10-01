#!/usr/bin/env node
/**
 * Render Stitch reference screens at real viewport widths.
 *
 * Stitch exports (design/stitch/<screen>/code.html) load Tailwind from
 * cdn.tailwindcss.com, which is not always reachable (and is slow). This
 * script compiles each screen's inline Tailwind v3 config locally, inlines
 * the CSS and screenshots the result with Playwright Chromium.
 *
 * Output: design/.renders/<screen>/stitch-<width>.png  (git-ignored)
 *
 * Usage:
 *   node scripts/design/render-stitch.mjs                  # all screens, 1440px
 *   node scripts/design/render-stitch.mjs homepage merge    # screens matching substrings
 *   node scripts/design/render-stitch.mjs --widths=1440,390 homepage
 */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import postcss from 'postcss';
import tailwind from 'tailwindcss-v3';
import { chromium } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const stitchDir = path.join(root, 'design/stitch');
const outDir = path.join(root, 'design/.renders');

const args = process.argv.slice(2);
const widthsArg = args.find((a) => a.startsWith('--widths='));
const widths = widthsArg ? widthsArg.slice(9).split(',').map(Number) : [1440];
const filters = args.filter((a) => !a.startsWith('--'));

function extractConfig(html) {
  const m = html.match(/tailwind\.config\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/);
  if (!m) throw new Error('No inline tailwind.config found');
  // Stitch emits either JSON or a plain JS object literal; evaluate it in an
  // empty sandbox (no globals) rather than with eval.
  return vm.runInNewContext(`(${m[1]})`, Object.create(null), { timeout: 1000 });
}

async function compile(html, config, file) {
  const result = await postcss([
    tailwind({ ...config, content: [{ raw: html, extension: 'html' }] }),
  ]).process('@tailwind base;\n@tailwind components;\n@tailwind utilities;', { from: file });
  return result.css;
}

function inline(html, css) {
  return html
    .replace(/<script src="https:\/\/cdn\.tailwindcss\.com[^"]*"><\/script>/, '')
    .replace(/<script id="tailwind-config">[\s\S]*?<\/script>/, `<style id="tw-compiled">${css}</style>`)
    .replace(/<script>\s*tailwind\.config[\s\S]*?<\/script>/, `<style id="tw-compiled">${css}</style>`);
}

const fontCache = path.join(outDir, '_fonts');
const CHROME_UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

/** Download with curl so system proxy/CA settings are honoured. */
function curl(url, dest) {
  execFileSync('curl', ['-sSfL', '-A', CHROME_UA, '-o', dest, url], { stdio: 'pipe' });
}

/**
 * Replace Google Fonts <link> tags with inlined @font-face rules that point at
 * locally cached font files, so the headless browser needs no network access.
 */
async function inlineGoogleFonts(html) {
  await mkdir(fontCache, { recursive: true });
  const links = [...html.matchAll(/<link[^>]+href="(https:\/\/fonts\.googleapis\.com\/[^"]+)"[^>]*>/g)];
  for (const [tag, rawHref] of links) {
    const href = rawHref.replace(/&amp;/g, '&');
    const key = createHash('md5').update(href).digest('hex').slice(0, 12);
    const cssFile = path.join(fontCache, `${key}.css`);
    if (!existsSync(cssFile)) curl(href, cssFile);
    let css = await readFile(cssFile, 'utf8');
    for (const [, url] of css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)) {
      const local = path.join(fontCache, createHash('md5').update(url).digest('hex').slice(0, 16) + path.extname(new URL(url).pathname));
      if (!existsSync(local)) curl(url, local);
      css = css.replaceAll(url, pathToFileURL(local).href);
    }
    html = html.replace(tag, `<style>${css}</style>`);
  }
  return html;
}

const screens = (await readdir(stitchDir, { withFileTypes: true }))
  .filter((d) => d.isDirectory() && /^pdf_(?:now|nova)_/.test(d.name))
  .map((d) => d.name)
  .filter((n) => filters.length === 0 || filters.some((f) => n.includes(f)));

// Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a preinstalled Chromium instead of
// the one managed by `npx playwright install chromium`.
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
try {
  for (const screen of screens) {
    const file = path.join(stitchDir, screen, 'code.html');
    const html = await readFile(file, 'utf8');
    const css = await compile(html, extractConfig(html), file);
    const target = path.join(outDir, screen);
    await mkdir(target, { recursive: true });
    const htmlOut = path.join(target, 'reference.html');
    await writeFile(htmlOut, await inlineGoogleFonts(inline(html, css)));
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      // Remote images (lh3.googleusercontent.com) may be blocked; don't wait on them forever.
      await page.goto(pathToFileURL(htmlOut).href, { waitUntil: 'load', timeout: 30_000 }).catch(() => {});
      await page.evaluate(() => document.fonts.ready).catch(() => {});
      await page.waitForTimeout(400);
      const png = path.join(target, `stitch-${width}.png`);
      await page.screenshot({ path: png, fullPage: true });
      await page.close();
      console.log(`rendered ${screen} @${width} -> ${path.relative(root, png)}`);
    }
  }
} finally {
  await browser.close();
}
