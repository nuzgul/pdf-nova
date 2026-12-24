#!/usr/bin/env node
/**
 * Screenshot an implemented route and place it side by side with the Stitch
 * reference render (run `npm run design:render` first).
 *
 * Usage (app must be running, default http://localhost:3000):
 *   node scripts/design/compare.mjs <route> <stitch-screen-substring> [--widths=1440,390]
 *   node scripts/design/compare.mjs / homepage
 *   BASE_URL=http://localhost:3001 node scripts/design/compare.mjs /merge-pdf merge_collate
 *
 * Output (git-ignored): design/.renders/<screen>/impl-<w>.png and compare-<w>.png
 */
import { readdir, mkdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const args = process.argv.slice(2);
const widthsArg = args.find((a) => a.startsWith('--widths='));
const widths = widthsArg ? widthsArg.slice(9).split(',').map(Number) : [1440];
const [route, screenFilter] = args.filter((a) => !a.startsWith('--'));
if (!route || !screenFilter) {
  console.error('Usage: compare.mjs <route> <stitch-screen-substring> [--widths=1440,390]');
  process.exit(1);
}
const base = process.env.BASE_URL || 'http://localhost:3000';

const screens = (await readdir(path.join(root, 'design/stitch'))).filter((d) => d.includes(screenFilter));
if (screens.length !== 1) {
  console.error(`Expected exactly one screen matching "${screenFilter}", found: ${screens.join(', ') || 'none'}`);
  process.exit(1);
}
const screen = screens[0];
const outDir = path.join(root, 'design/.renders', screen);
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
try {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(new URL(route, base).toString(), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    const impl = path.join(outDir, `impl-${width}.png`);
    await page.screenshot({ path: impl, fullPage: true });
    await page.close();

    const ref = path.join(outDir, `stitch-${width}.png`);
    if (!existsSync(ref)) {
      console.warn(`No reference ${path.relative(root, ref)} — run: npm run design:render -- --widths=${width} ${screenFilter}`);
      continue;
    }
    // Compose side by side in a throwaway page.
    const composer = await browser.newPage({ viewport: { width: width * 2 + 24, height: 900 } });
    const refData = (await readFile(ref)).toString('base64');
    const implData = (await readFile(impl)).toString('base64');
    await composer.setContent(`<!doctype html><body style="margin:0;display:flex;gap:24px;background:#222;align-items:flex-start">
      <figure style="margin:0"><figcaption style="color:#fff;font:14px sans-serif;padding:4px">Stitch</figcaption><img src="data:image/png;base64,${refData}" width="${width}"></figure>
      <figure style="margin:0"><figcaption style="color:#fff;font:14px sans-serif;padding:4px">Implementation</figcaption><img src="data:image/png;base64,${implData}" width="${width}"></figure>
    </body>`);
    await composer.waitForLoadState('load');
    const out = path.join(outDir, `compare-${width}.png`);
    await composer.screenshot({ path: out, fullPage: true });
    await composer.close();
    console.log(`compare ${route} vs ${screen} @${width} -> ${path.relative(root, out)}`);
  }
} finally {
  await browser.close();
}
