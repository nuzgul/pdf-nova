import { readFile } from 'node:fs/promises';
import { createCanvas } from '@napi-rs/canvas';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';

/**
 * The page's own vector shapes in Edit PDF (owner, 2026-12-31): a coloured band behind a table row, a rule, a box
 * are selected by a click, moved, resized, recoloured and deleted in the page content itself, so they stay under
 * the text drawn over them, and they join a selection of several things. Read from the saved PDF: its text
 * positions and the pixels pdf.js draws.
 */
const [W, H] = [600, 800];
/** The band is written the way a print driver does: lines, inside a clip of its own size, filled inside a q. */
const CONTENT = [
  'q 50 500 m 550 500 l 550 476 l 50 476 l h W n',
  '1 1 0 rg q 50 500 m 550 500 l 550 476 l 50 476 l 50 500 l q f Q n Q',
  'Q',
  'BT /F1 12 Tf 0 g 60 483 Td (Total 1 234,00) Tj ET',
  'BT /F1 12 Tf 0 g 60 383 Td (Under me) Tj ET',
  '0 0 1 RG 2 w 50 250 m 550 250 l S',
  '1 0 0 rg 400 100 100 60 re f',
  '0 0.6 0 rg 430 120 100 60 re f',
].join('\n');
const BAND = { x: 50, y: 300, w: 500, h: 24 };

async function open(page: Page) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const sheet = doc.addPage([W, H]);
  sheet.node.set(PDFName.of('Contents'), doc.context.register(doc.context.stream(CONTENT)));
  sheet.node.set(PDFName.of('Resources'), doc.context.obj({ Font: { F1: font.ref } }));
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({
      name: 'shapes.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(await doc.save()),
    });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(2);
  await tool.getByRole('button', { name: 'Select & Move', exact: true }).click();
  await expect(surface.locator('path[data-page-shape]')).toHaveCount(4);
  return { tool, surface };
}

/** Brings a height of the page (points from its top) to the middle of what the window shows. */
async function show(surface: Locator, y: number) {
  await surface.evaluate(
    (el, [py, pageW]) => {
      const r = el.getBoundingClientRect();
      const target = r.top + (py * r.width) / pageW;
      for (let a = el.parentElement; a; a = a.parentElement) {
        const style = getComputedStyle(a);
        if (/auto|scroll/.test(style.overflowY) && a.scrollHeight > a.clientHeight + 1) {
          const box = a.getBoundingClientRect();
          a.scrollBy({ top: target - (box.top + box.height / 2), behavior: 'instant' });
          return;
        }
      }
      window.scrollBy({ top: target - window.innerHeight / 2, behavior: 'instant' });
    },
    [y, W],
  );
}
async function point(surface: Locator, x: number, y: number): Promise<[number, number]> {
  const b = (await surface.boundingBox())!;
  return [b.x + (x * b.width) / W, b.y + (y * b.width) / W];
}
async function drag(page: Page, surface: Locator, from: [number, number], to: [number, number]) {
  await show(surface, (from[1] + to[1]) / 2);
  await page.mouse.move(...(await point(surface, ...from)));
  await page.mouse.down();
  await page.mouse.move(...(await point(surface, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2)), {
    steps: 4,
  });
  await page.mouse.move(...(await point(surface, ...to)), { steps: 4 });
  await page.mouse.up();
}
async function click(page: Page, surface: Locator, x: number, y: number, key?: 'Shift' | 'Control' | 'Alt') {
  await show(surface, y);
  if (key) await page.keyboard.down(key);
  await page.mouse.click(...(await point(surface, x, y)));
  if (key) await page.keyboard.up(key);
}

/** The saved PDF: where each text starts (from the top left) and the colour pdf.js draws at a point. */
async function saved(page: Page, tool: Locator, surface: Locator) {
  // The page on screen is drawn from the changed content first: the same change the file gets.
  await expect(surface.locator('[data-shape-ghost]')).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download PDF' }).click(),
  ]);
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await getDocument({
    data: new Uint8Array(await readFile((await download.path())!)),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const sheet = await doc.getPage(1);
  const texts = new Map<string, [number, number]>();
  for (const i of (await sheet.getTextContent()).items)
    if ('str' in i && i.str.trim()) texts.set(i.str.trim(), [i.transform[4], H - i.transform[5]]);
  const canvas = createCanvas(W, H);
  await sheet.render({
    canvas: canvas as unknown as HTMLCanvasElement,
    viewport: sheet.getViewport({ scale: 1 }),
  }).promise;
  const data = canvas.getContext('2d').getImageData(0, 0, W, H).data;
  await doc.loadingTask.destroy();
  const at = (x: number, y: number) => {
    const i = (Math.round(y) * W + Math.round(x)) * 4;
    return `#${[data[i], data[i + 1], data[i + 2]].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  };
  /** Whether something dark (a glyph) is drawn in a box. */
  const ink = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const i = (y * W + x) * 4;
        if (data[i] < 90 && data[i + 1] < 90 && data[i + 2] < 90) return true;
      }
    return false;
  };
  return { texts, at, ink };
}
function near(at: [number, number] | undefined, x: number, y: number) {
  expect(at).toBeDefined();
  expect(Math.abs(at![0] - x)).toBeLessThan(1.5);
  expect(Math.abs(at![1] - y)).toBeLessThan(1.5);
}

test('a band behind a row is selected by a click and moved; it stays under the text of its new place', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await click(page, surface, 300, 312);
  await expect(surface.locator('[data-handle]')).toHaveCount(8);
  await expect(tool.getByText('Page shape', { exact: true })).toBeVisible();
  // Selecting is not an edit.
  const undo = tool.getByRole('button', { name: 'Undo', exact: true });
  await expect(undo).toBeDisabled();

  await drag(page, surface, [300, 312], [300, 412]);
  await expect(undo).toBeEnabled();
  const { texts, at, ink } = await saved(page, tool, surface);
  expect(at(300, 412)).toBe('#ffff00');
  expect(at(300, 312)).toBe('#ffffff');
  near(texts.get('Total 1 234,00'), 60, 317);
  near(texts.get('Under me'), 60, 417);
  // The words that were at its new place are drawn over it, not hidden by it.
  expect(at(56, 412)).toBe('#ffff00');
  expect(ink(60, 405, 110, 418)).toBe(true);
});

test('the text on a band is still pressed through it, and the band can be recoloured and deleted', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  await click(page, surface, 300, 312);
  await expect(surface.locator('[data-handle]')).toHaveCount(8);
  // The words on the band, with the band selected.
  await click(page, surface, 80, 313);
  await expect(surface.locator('[data-picked]')).toHaveCount(1);
  await expect(surface.locator('[data-handle]')).toHaveCount(0);

  await page.keyboard.press('Escape');
  await click(page, surface, 300, 312);
  const fill = tool.getByRole('textbox', { name: 'Fill', exact: true });
  await expect(fill).toHaveValue('#ffff00');
  await fill.fill('#00ff00');
  await fill.press('Enter');
  let file = await saved(page, tool, surface);
  expect(file.at(300, 312)).toBe('#00ff00');
  near(file.texts.get('Total 1 234,00'), 60, 317);
  expect(file.ink(60, 305, 140, 318)).toBe(true);

  await click(page, surface, 300, 312);
  await expect(surface.locator('[data-handle]')).toHaveCount(8);
  await page.keyboard.press('Delete');
  await expect(surface.locator('[data-handle]')).toHaveCount(0);
  file = await saved(page, tool, surface);
  expect(file.at(300, 312)).toBe('#ffffff');
  near(file.texts.get('Total 1 234,00'), 60, 317);
  // Undo puts it back as it was recoloured.
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  file = await saved(page, tool, surface);
  expect(file.at(300, 312)).toBe('#00ff00');
});

test('a dragged box takes a band with the text on it; they move together', async ({ page }) => {
  const { tool, surface } = await open(page);
  await drag(page, surface, [30, 290], [570, 335]);
  await expect(tool.getByText('2 selected')).toBeVisible();
  await expect(surface.locator('[data-picked]')).toHaveCount(2);
  await drag(page, surface, [300, BAND.y + 12], [300, BAND.y + 212]);
  const { texts, at } = await saved(page, tool, surface);
  near(texts.get('Total 1 234,00'), 60, 517);
  expect(at(300, 512)).toBe('#ffff00');
  expect(at(300, 312)).toBe('#ffffff');
  // One step back undoes the whole move.
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(tool.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
});

test('Ctrl+A takes texts and shapes, Escape lets go, Ctrl+click adds and takes out', async ({ page }) => {
  const { tool, surface } = await open(page);
  await surface.focus();
  await page.keyboard.press('Control+a');
  await expect(tool.getByText('6 selected')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(surface.locator('[data-picked]')).toHaveCount(0);

  await click(page, surface, 300, 312, 'Control');
  await click(page, surface, 300, 550, 'Control');
  await expect(tool.getByText('2 selected')).toBeVisible();
  await click(page, surface, 300, 312, 'Control');
  await expect(surface.locator('[data-picked]')).toHaveCount(1);
  // A click on an empty place lets go of everything.
  await click(page, surface, 300, 60);
  await expect(surface.locator('[data-picked]')).toHaveCount(0);
});

test('a rule is moved, and Alt+click reaches the box under another', async ({ page }) => {
  const { tool, surface } = await open(page);
  await click(page, surface, 300, 550);
  // A rule has a length to change, no thickness: one handle at each end.
  await expect(surface.locator('[data-handle]')).toHaveCount(2);
  await drag(page, surface, [300, 550], [300, 590]);
  const { at } = await saved(page, tool, surface);
  // The drag is in screen pixels: the rule lands within a point of the place aimed at.
  expect([589, 590, 591].map((y) => at(300, y))).toContain('#0000ff');
  expect([548, 549, 550, 551, 552].map((y) => at(300, y))).toEqual(Array(5).fill('#ffffff'));

  const fill = tool.getByRole('textbox', { name: 'Fill', exact: true });
  await click(page, surface, 460, 660);
  await expect(fill).toHaveValue('#009900');
  await click(page, surface, 460, 660, 'Alt');
  await expect(fill).toHaveValue('#ff0000');
});

test('a row deleted whole leaves neither its band nor its text in the file', async ({ page }) => {
  const { tool, surface } = await open(page);
  await drag(page, surface, [30, 290], [570, 335]);
  await expect(tool.getByText('2 selected')).toBeVisible();
  await page.keyboard.press('Delete');
  await expect(surface.locator('[data-picked]')).toHaveCount(0);
  const { texts, at, ink } = await saved(page, tool, surface);
  // Deleted text is taken out of the page content, not hidden under a patch in the colour it stood on.
  expect([...texts.keys()]).toEqual(['Under me']);
  for (const x of [56, 100, 300, 540]) expect(at(x, 312)).toBe('#ffffff');
  expect(ink(50, 300, 550, 324)).toBe(false);
  // One step back and the row is whole again.
  await tool.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(tool.getByRole('button', { name: 'Undo', exact: true })).toBeDisabled();
  const again = await saved(page, tool, surface);
  near(again.texts.get('Total 1 234,00'), 60, 317);
  expect(again.at(300, 312)).toBe('#ffff00');
});

test('a selection holds through the Inspector, the zoom and focus mode; then it moves, undoes and saves', async ({
  page,
}) => {
  const { tool, surface } = await open(page);
  const workspace = page.locator('[data-editor-workspace]');
  const undo = tool.getByRole('button', { name: 'Undo', exact: true });
  // The rule, then the red box with Shift.
  await click(page, surface, 300, 550);
  await expect(surface.locator('[data-handle]')).toHaveCount(2);
  await workspace.getByRole('button', { name: 'Unpin Inspector' }).click();
  await click(page, surface, 410, 690, 'Shift');
  await expect(tool.getByText('2 selected')).toBeVisible();
  // Another zoom, then focus mode and back: still the same two.
  await workspace.getByRole('button', { name: /^Zoom options/ }).click();
  await workspace.getByRole('dialog').getByRole('button', { name: '150%', exact: true }).click();
  await expect(workspace.locator('[data-zoom-value]')).toHaveText('150%');
  await workspace.getByRole('button', { name: 'Focus mode' }).click();
  await workspace.getByRole('button', { name: 'Exit focus' }).click();
  await expect(tool.getByText('2 selected')).toBeVisible();
  // At the new zoom a drag is still in page points: 40 to the left, 60 up, for both.
  await drag(page, surface, [410, 690], [370, 630]);
  await undo.click();
  await expect(undo).toBeDisabled();
  await tool.getByRole('button', { name: 'Redo', exact: true }).click();
  const { texts, at } = await saved(page, tool, surface);
  // The rule (y 550 → 490, x 50..550 → 10..510) and the box (400..500 × 640..700 → 360..460 × 580..640).
  expect(at(200, 490)).toBe('#0000ff');
  expect(at(200, 550)).toBe('#ffffff');
  expect(at(540, 490)).toBe('#ffffff');
  expect(at(370, 590)).toBe('#ff0000');
  expect(at(410, 690)).toBe('#ffffff');
  // The green box drawn over the red one did not move, and no text did.
  expect(at(520, 660)).toBe('#009900');
  near(texts.get('Total 1 234,00'), 60, 317);
  near(texts.get('Under me'), 60, 417);
});
