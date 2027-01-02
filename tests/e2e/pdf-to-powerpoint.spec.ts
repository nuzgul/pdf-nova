import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

const VERMILION = rgb(0.79, 0.13, 0.11);

/** A 16:9 slide, a portrait appendix page and a page with only a drawing. */
async function deckPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const slide = doc.addPage([720, 405]);
  slide.drawText('Quarterly review', { x: 40, y: 340, size: 32, font: bold, color: VERMILION });
  ['• Revenue up 12%', '• Costs flat', '• Hiring paused'].forEach((line, i) =>
    slide.drawText(line, { x: 40, y: 280 - i * 26, size: 18, font }),
  );
  slide.drawRectangle({ x: 520, y: 120, width: 160, height: 160, color: rgb(0.1, 0.3, 0.8) });
  slide.drawText('Side note', { x: 700, y: 140, size: 12, font, rotate: degrees(90) });
  slide.drawText('Confidential', { x: 40, y: 30, size: 10, font, color: rgb(0.45, 0.45, 0.45) });

  doc.addPage([595, 842]).drawText('Appendix', { x: 50, y: 780, size: 24, font: bold });
  doc.addPage([720, 405]).drawCircle({ x: 360, y: 200, size: 80, color: rgb(0.2, 0.6, 0.3) });
  return Buffer.from(await doc.save());
}

async function convert(page: Page, mode?: 'Exact look') {
  await page.goto('/pdf-to-powerpoint');
  const tool = page.getByRole('region', { name: 'PDF to PowerPoint tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'deck.pdf', mimeType: 'application/pdf', buffer: await deckPdf() });
  if (mode) await tool.getByRole('radio', { name: mode }).click();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: /^Convert 3 pages to PowerPoint/ }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('deck.pptx');
  return { tool, files: unzipSync(new Uint8Array(await readFile((await download.path())!))) };
}

const shapes = (xml: string) =>
  [...xml.matchAll(/<p:sp>(.*?)<\/p:sp>/g)].map(([, sp]) => ({
    xml: sp,
    text: [...sp.matchAll(/<a:p>(.*?)<\/a:p>/g)].map(([, p]) =>
      [...p.matchAll(/<a:t[^>]*>([^<]*)<\/a:t>/g)].map((m) => m[1]).join(''),
    ),
    x: Number(/<a:off x="(\d+)"/.exec(sp)?.[1]) / 12_700,
    rot: Number(/rot="(\d+)"/.exec(sp)?.[1] ?? 0),
    color: /<a:srgbClr val="([0-9A-F]{6})"/.exec(sp)?.[1],
  }));

const near = (hex: string | undefined, r: number, g: number, b: number) => {
  const n = parseInt(hex ?? 'zz', 16);
  return (
    Math.abs((n >> 16) - r) <= 14 && Math.abs(((n >> 8) & 255) - g) <= 14 && Math.abs((n & 255) - b) <= 14
  );
};

test('PDF to PowerPoint lifts text into editable, styled boxes over the page picture', async ({ page }) => {
  const { tool, files } = await convert(page);
  const presentation = strFromU8(files['ppt/presentation.xml']);
  expect(presentation).toContain('<p:sldSz cx="9144000" cy="5143500"/>'); // 10 × 5.625 in, the first page
  expect(presentation.match(/<p:sldId /g)).toHaveLength(3);

  const slide1 = shapes(strFromU8(files['ppt/slides/slide1.xml']));
  const title = slide1.find((s) => s.text[0] === 'Quarterly review');
  expect(title?.xml).toContain('b="1"');
  expect(near(title?.color, 201, 33, 28)).toBe(true);
  expect(title?.x).toBeCloseTo(40, 0);
  // The bullet list is one text box with a paragraph per line.
  const bullets = slide1.find((s) => s.text.length === 3);
  expect(bullets?.color).toBe('000000');
  expect(bullets?.text).toEqual(['• Revenue up 12%', '• Costs flat', '• Hiring paused']);
  expect(near(slide1.find((s) => s.text[0] === 'Confidential')?.color, 115, 115, 115)).toBe(true);
  expect(slide1.find((s) => s.text[0] === 'Side note')?.rot).toBe(270 * 60_000);

  // The background keeps the drawing but not the text.
  const rels = strFromU8(files['ppt/slides/_rels/slide1.xml.rels']);
  const media = /Target="\.\.\/media\/([^"]+)"/.exec(rels)![1];
  const probe = await page.evaluate(
    async ({ b64, type }) => {
      const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
      const bitmap = await createImageBitmap(new Blob([bytes], { type }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(bitmap, 0, 0);
      const px = (x: number, y: number) => Array.from(ctx.getImageData(x, y, 1, 1).data.slice(0, 3));
      // Title area (40–300 pt across, 40–66 pt down) at 2 px per point.
      const title = ctx.getImageData(80, 80, 520, 52).data;
      let ink = 0;
      for (let i = 0; i < title.length; i += 4) if (title[i + 1] < 200) ink++;
      return { size: [bitmap.width, bitmap.height], ink, rect: px(1200, 410) };
    },
    {
      b64: Buffer.from(files[`ppt/media/${media}`]).toString('base64'),
      type: media.endsWith('.png') ? 'image/png' : 'image/jpeg',
    },
  );
  expect(probe.size).toEqual([1440, 810]);
  expect(probe.ink).toBe(0);
  expect(probe.rect[2]).toBeGreaterThan(180); // the blue square is still there
  expect(probe.rect[0]).toBeLessThan(60);

  // A portrait page is centred on the landscape slide; with its text lifted the page is plain white.
  const slide2 = strFromU8(files['ppt/slides/slide2.xml']);
  expect(slide2).toContain('<p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/>');
  const appendix = shapes(slide2).find((s) => s.text[0] === 'Appendix');
  const scale = 405 / 842;
  expect(appendix?.x).toBeCloseTo((720 - 595 * scale) / 2 + 50 * scale, 0);

  // A page with only a drawing stays a picture, and the user is told.
  expect(shapes(strFromU8(files['ppt/slides/slide3.xml']))).toHaveLength(0);
  expect(strFromU8(files['ppt/slides/_rels/slide3.xml.rels'])).toContain('../media/');
  await expect(tool.getByText(/Page 3 had no editable text/)).toBeVisible();
  const outline = tool.getByRole('list', { name: 'Slide outline' });
  await expect(outline).toContainText('Quarterly review');
  await expect(outline).toContainText('Appendix');
});

test('PDF to PowerPoint can keep each page as an exact picture', async ({ page }) => {
  const { files } = await convert(page, 'Exact look');
  for (const n of [1, 2, 3]) {
    expect(shapes(strFromU8(files[`ppt/slides/slide${n}.xml`]))).toHaveLength(0);
    expect(strFromU8(files[`ppt/slides/_rels/slide${n}.xml.rels`])).toContain('../media/');
  }
});
