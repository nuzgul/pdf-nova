import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { cropPng, pagePixels, scannedPdf, type ScannedLine } from './scan-fixture';

// Temporary: a look at what scan editing does (SCAN_OUT=<folder>).
const OUT = process.env.SCAN_OUT ?? '';
const LINES: ScannedLine[] = [
  { text: 'Service Agreement 2024', x: 60, y: 80, size: 20, font: 'HelveticaBold' },
  { text: 'This agreement is made between Northwind Traders and the', x: 60, y: 130, size: 11.5 },
  { text: 'client named below. The total amount due is 1,250.00 EUR', x: 60, y: 146, size: 11.5 },
  { text: 'and must be paid before the end of the month.', x: 60, y: 162, size: 11.5 },
  { text: 'Invoice number 2024-0117', x: 60, y: 200, size: 11, font: 'Courier' },
  { text: 'Payment terms are thirty days', x: 60, y: 232, size: 12, font: 'TimesRomanBold' },
  { text: 'Signed in Paris on Monday morning', x: 60, y: 262, size: 12, font: 'TimesRomanItalic' },
  { text: 'Customer reference: Blue Harbor Logistics', x: 60, y: 300, size: 11, font: 'Helvetica' },
  { text: 'Total 1,250.00', x: 535, y: 340, size: 12, font: 'Helvetica', right: true },
];

test('dev: scan editing', async ({ page }) => {
  test.skip(!OUT, 'SCAN_OUT not set');
  test.setTimeout(300_000);
  mkdirSync(OUT, { recursive: true });
  const dpi = Number(process.env.SCAN_DPI ?? 150);
  const bytes = await scannedPdf(LINES, {
    width: 595,
    height: 420,
    dpi,
    blur: Number(process.env.SCAN_BLUR ?? 0.8),
    noise: Number(process.env.SCAN_NOISE ?? 3),
  });
  page.on('console', (m) => m.type() === 'error' && console.log('console error:', m.text()));
  page.on('pageerror', (e) => console.log('page error:', e.message));
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'scan.pdf', mimeType: 'application/pdf', buffer: Buffer.from(bytes) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  const started = Date.now();
  await expect(tool.getByText('its lines were read on your device')).toBeVisible({ timeout: 180_000 });
  console.log('read in', (Date.now() - started) / 1000, 's');
  const runs = await page.evaluate(() =>
    (
      globalThis as unknown as { __scanDebug: { runs: Record<string, never>[]; ppp: number } }
    ).__scanDebug.runs.map((r: Record<string, never>) =>
      [
        r.text,
        r.sourceFont,
        r.bold ? 'B' : '',
        r.italic ? 'I' : '',
        Number(r.size).toFixed(2),
        r.color,
        r.hScale,
        Number(r.x).toFixed(1),
        Number(r.baseline).toFixed(1),
        JSON.stringify((r.scan as { blur: number }).blur),
        JSON.stringify((r.scan as { noise: number }).noise),
        (r.scan as { paper: string }).paper,
      ].join(' | '),
    ),
  );
  console.log(runs.join('\n'));
  const fits = await page.evaluate(() => (globalThis as unknown as { __scanFits: unknown }).__scanFits);
  for (const f of fits as { text: string; slant: unknown; tried: unknown[] }[])
    console.log(f.text.slice(0, 24), JSON.stringify(f.slant), JSON.stringify(f.tried));
  await surface.locator('rect[data-text-run]').nth(2).click();
  const editor = tool.getByLabel('Text', { exact: true });
  const value = await editor.inputValue();
  console.log('value:', value);
  await surface.screenshot({ path: `${OUT}/editing.png` });
  await editor.fill(value.replace('1,250.00', '1,480.00').replace('client', 'customer'));
  await editor.press('Escape');
  await expect(surface.locator('image[data-scan-patch]')).toHaveCount(1, { timeout: 20_000 });
  await surface.screenshot({ path: `${OUT}/after.png` });
  const patch = await page.evaluate(async () => {
    const href = document.querySelector('image[data-scan-patch]')!.getAttribute('href')!;
    return Array.from(new Uint8Array(await (await fetch(href)).arrayBuffer()));
  });
  writeFileSync(`${OUT}/patch.png`, Uint8Array.from(patch));
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const saved = new Uint8Array(await readFile((await download.path())!));
  writeFileSync(`${OUT}/saved.pdf`, saved);
  const [before, after] = [await pagePixels(bytes, dpi), await pagePixels(saved, dpi)];
  const s = dpi / 72;
  const box = {
    x: Math.round(50 * s),
    y: Math.round(118 * s),
    w: Math.round(330 * s),
    h: Math.round(52 * s),
  };
  writeFileSync(`${OUT}/crop-before.png`, cropPng(before, box, 2));
  writeFileSync(`${OUT}/crop-after.png`, cropPng(after, box, 2));
  let changed = 0;
  for (let i = 0; i < before.data.length; i += 4)
    if (before.data[i] !== after.data[i] || before.data[i + 1] !== after.data[i + 1]) changed++;
  console.log('changed pixels', changed, 'of', before.width * before.height);
});
