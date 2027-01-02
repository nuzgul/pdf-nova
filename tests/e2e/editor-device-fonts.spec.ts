import { readFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { changedPixels, inspectPdf, renderPage, type Box } from '../support/pdf-inspect';

/**
 * Fonts installed on this computer (device-fonts.ts, Local Font Access API): a letter the PDF's Arial subset lacks
 * is drawn and saved in the real Arial of this machine instead of its look-alike Arimo. Needs Chromium on a system
 * with Arial installed (Windows, macOS); skipped elsewhere.
 */
const LINE = 'Invoice 4721 is issued to the client on Tuesday, payment in thirty days.'; // no "w"
const EDITED = LINE.replace('issued', 'wssued');

/** Chromium's own PDF of the line in Arial (Skia, a real subset of the system font), as the corpus makes them. */
async function chromiumPdf(context: BrowserContext, text: string): Promise<Uint8Array> {
  const page = await context.newPage();
  await page.setContent(
    `<style>@page { size: A4; margin: 0 } body { margin: 0 } p { margin: 48pt 54pt; white-space: nowrap;
      font: 11pt Arial; color: #000 }</style><p>${text}</p>`,
  );
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  await page.close();
  return new Uint8Array(pdf);
}

async function editLine(page: Page, original: Uint8Array, deviceFonts: boolean): Promise<Uint8Array> {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'arial.pdf', mimeType: 'application/pdf', buffer: Buffer.from(original) });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  const run = surface.locator('rect[data-text-run]').first();
  await expect(run).toBeVisible({ timeout: 60_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  await run.click();
  const field = tool.getByLabel('Text', { exact: true });
  await expect(field).toHaveValue(LINE);
  const inspector = tool.getByRole('complementary', { name: 'Inspector' });
  if (deviceFonts) {
    await inspector.getByRole('button', { name: /^Font Library/ }).click();
    await inspector.getByRole('button', { name: 'Use this computer’s fonts' }).click();
    await expect(inspector.getByRole('status').filter({ hasText: 'Found on this computer' })).toHaveText(
      /Found on this computer: Arial\./,
    );
  }
  // Opening the font list ends the in-place editing; the text stays selected, its content in the Inspector.
  await inspector.getByRole('textbox', { name: 'Text content' }).fill(EDITED);
  // The letter the subset lacks is drawn in the installed Arial, and the Inspector says where it comes from.
  await expect(inspector).toContainText(deviceFonts ? 'use Arial (this computer)' : 'use Arimo');
  await surface.click({ position: { x: 8, y: 8 } });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF', exact: true }).click(),
  ]);
  const out = new Uint8Array(await readFile((await download.path())!));
  // Otherwise the next visit restores this document (reload recovery) instead of opening a new one.
  await tool.getByRole('button', { name: /^Close Document/ }).click();
  await expect(tool.getByRole('button', { name: /^Close Document/ })).toHaveCount(0);
  return out;
}

test('a letter the Arial subset lacks is saved in this computer’s Arial, not the look-alike', async ({
  page,
  context,
  browserName,
  baseURL,
}) => {
  test.skip(browserName !== 'chromium', 'Local Font Access is a Chromium API');
  // The first font enumeration of a fresh browser profile builds its font list: measured 15 to 40 s on Windows
  // with 461 faces (later calls take well under a second). The check below pays it once.
  test.setTimeout(300_000);
  // Granted for the site's origin (a grant without one left the API waiting on a prompt nobody answers).
  await context.grantPermissions(['local-fonts'], { origin: new URL(baseURL!).origin });
  await page.goto('/edit-pdf');
  const probe = await page.evaluate(async () => {
    if (!('queryLocalFonts' in window)) return 'unsupported';
    const permission = (await navigator.permissions.query({ name: 'local-fonts' as PermissionName })).state;
    const query = (window as unknown as { queryLocalFonts(): Promise<{ postscriptName: string }[]> })
      .queryLocalFonts()
      .then((fonts) => (fonts.some((f) => f.postscriptName === 'ArialMT') ? 'arial' : 'no-arial'));
    const late = new Promise<string>((done) => setTimeout(() => done(`no answer (${permission})`), 150_000));
    return Promise.race([query, late]);
  });
  test.skip(probe === 'no-arial', 'Arial is not installed on this machine');
  expect(probe, 'Local Font Access in this Chromium').toBe('arial');

  const original = await chromiumPdf(context, LINE);
  const reference = await chromiumPdf(context, EDITED);
  // The case under test: Chromium embedded only the letters it used, so the subset has no "w".
  expect((await inspectPdf(original)).map((i) => i.str).join('')).not.toContain('w');

  const lookAlike = await editLine(page, original, false);
  const device = await editLine(page, original, true);

  // The fonts of the saved shows that draw a "w".
  const wFonts = async (bytes: Uint8Array) =>
    (await inspectPdf(bytes)).filter((i) => i.str.includes('w')).map((i) => [i.str, i.rawFontName]);
  const own = (await inspectPdf(original)).find((i) => i.str.includes('issued'))!.rawFontName;
  // Only the new letter is written in another font; every other glyph stays the PDF's own (local-edit.ts).
  expect(await wFonts(lookAlike)).toEqual([['w', expect.stringMatching(/^Arimo-/)]]);
  // …and with this computer's fonts, that font is Arial: a new subset of the installed face (pdf-lib names it
  // "ArialMT-<n>"), not Chromium's own subset.
  expect(await wFonts(device)).toEqual([['w', expect.stringMatching(/^ArialMT-\d+$/)]]);
  expect((await wFonts(device))[0][1]).not.toBe(own);

  // The edited line against Chromium's own rendering of the edited text (pdf.js, 2×, any channel off by > 30).
  const item = (await inspectPdf(original)).find((i) => i.str.includes('issued'))!;
  const height = (await PDFDocument.load(original)).getPage(0).getHeight();
  const [x, baseline, size] = [item.origin[0], height - item.origin[1], item.size];
  const box: Box = [(x - 4) * 2, (baseline - size) * 2, (item.width + 40) * 2, size * 1.4 * 2];
  const native = await renderPage(reference, 1, 2);
  const off = {
    lookAlike: changedPixels(native, await renderPage(lookAlike, 1, 2), 30, box),
    device: changedPixels(native, await renderPage(device, 1, 2), 30, box),
  };
  test
    .info()
    .annotations.push({ type: 'pixels differing from native Chromium', description: JSON.stringify(off) });
  console.log('pixels differing from native Chromium in the edited line', off);
  expect(off.device).toBeLessThan(off.lookAlike / 2);
});
