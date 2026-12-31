import { expect, test, type Locator, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { inspectPdf } from '../support/pdf-inspect';
import { BASELINES, heading, LINES, onScreen, TEXT } from './heading-fixture';

/**
 * The owner's report (2026-12-30): in a two-line centred heading, a click beside the "O" of line one and a typed
 * "O" gave "Od'achat" at the start of line two. The box that takes the typing is invisible and the browser wrapped
 * and centred its text its own way, so its hit test and its cursor went by other characters than the page shows.
 * The cursor, clicks, selections and cursor keys now go by the glyphs' own places on the page.
 */
// The first page load of a run is slow on a busy machine.
test.describe.configure({ timeout: 180_000 });

async function open(page: Page, buffer: Buffer) {
  await page.goto('/edit-pdf');
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'page.pdf', mimeType: 'application/pdf', buffer });
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(1, { timeout: 60_000 });
  await tool.getByRole('button', { name: 'Edit Text', exact: true }).click();
  return { tool, surface, box: surface.locator('xpath=..').locator('textarea') };
}

/** A click at a page point: the open text box lies over the page there, and is what takes it. */
async function clickAt(surface: Locator, x: number, y: number, options: { clickCount?: number } = {}) {
  const [cx, cy] = await onScreen(surface, x, y);
  await surface.page().mouse.click(cx, cy, options);
}

const selection = (box: Locator) =>
  box.evaluate((el: HTMLTextAreaElement) => [el.selectionStart, el.selectionEnd]);

/** The cursor drawn on the page: its line, and its x in page points. */
async function cursor(surface: Locator) {
  const mark = surface.locator('[data-typing-caret]');
  await expect(mark).toBeAttached();
  return {
    line: Number(await mark.getAttribute('data-caret-line')),
    x: Number(await mark.locator('line').getAttribute('x1')),
  };
}

async function download(page: Page, tool: Locator): Promise<Uint8Array> {
  const pending = page.waitForEvent('download');
  await tool.getByRole('button', { name: 'Download PDF' }).click();
  return new Uint8Array(readFileSync(await (await pending).path()));
}

/** The saved page's text per baseline, left to right. */
async function savedLines(bytes: Uint8Array) {
  const items = await inspectPdf(bytes);
  return BASELINES.map((baseline) => {
    const line = items
      .filter((i) => Math.abs(i.origin[1] - baseline) < 0.5)
      .sort((a, b) => a.origin[0] - b.origin[0]);
    return { text: line.map((i) => i.str).join(''), x: line[0]?.origin[0] };
  });
}

test('"O" typed beside the "O" of line one stays on line one, on screen and in the saved file', async ({
  page,
}) => {
  const sheet = await heading();
  const { tool, surface, box } = await open(page, sheet.buffer);
  const before = await savedLines(sheet.buffer);

  // The first click opens the heading; the second, in the open box, is the one that went wrong.
  await clickAt(surface, sheet.x(1, 27) - 1, sheet.y(1));
  await expect(box).toBeFocused();
  await expect(box).toHaveValue(TEXT);
  expect(await selection(box)).toEqual([40, 40]);
  await clickAt(surface, sheet.x(0, 7) + 1.5, sheet.y(0));
  expect(await selection(box)).toEqual([7, 7]);
  let at = await cursor(surface);
  expect(at.line).toBe(0);
  expect(at.x).toBeCloseTo(sheet.x(0, 7), 1);

  await page.keyboard.type('O');
  await expect(box).toHaveValue("Avis d'OOpéré d'achat de Titres en Bourse");
  at = await cursor(surface);
  expect(at.line).toBe(0);
  // The same on the other side of the "O".
  await clickAt(surface, sheet.x(0, 8) + 8, sheet.y(0));
  await page.keyboard.press('Backspace');
  await expect(box).toHaveValue(TEXT);
  await clickAt(surface, sheet.x(0, 8) - 1.5, sheet.y(0));
  expect(await selection(box)).toEqual([8, 8]);
  await page.keyboard.type('O');
  await expect(box).toHaveValue("Avis d'OOpéré d'achat de Titres en Bourse");
  await page.keyboard.press('Escape');

  const saved = await savedLines(await download(page, tool));
  expect(saved[0].text).toBe("Avis d'OOpéré");
  // Line two is the page's own text, where it was.
  expect(saved[1].text).toBe(LINES[1]);
  expect(saved[1].x).toBeCloseTo(before[1].x!, 2);
});

test('a click goes to the character under it on both lines, at every zoom', async ({ page }) => {
  const sheet = await heading();
  const { tool, surface, box } = await open(page, sheet.buffer);
  const zoomLabel = tool.getByText(/^\d+%$/);
  const seen: string[] = [];
  for (const steps of [0, 2, -3, -1]) {
    for (let n = 0; n < Math.abs(steps); n++)
      await tool.getByRole('button', { name: steps > 0 ? 'Zoom in' : 'Zoom out' }).click();
    seen.push((await zoomLabel.innerText()).trim());
    // The click that opens the text (3 characters into line one), then clicks in the open box.
    await clickAt(surface, sheet.x(0, 3) + 0.6, sheet.y(0));
    await expect(box).toBeFocused();
    expect(await selection(box), `opening click at ${seen.at(-1)}`).toEqual([3, 3]);
    for (const [line, k] of [
      [0, 0],
      [0, 5],
      [0, 7],
      [0, 8],
      [0, 11],
      [1, 0],
      [1, 2],
      [1, 8],
      [1, 18],
      [1, 26],
    ]) {
      await clickAt(surface, sheet.x(line, k) + 0.6, sheet.y(line));
      const want = (line ? 13 : 0) + k;
      expect(await selection(box), `line ${line} character ${k} at ${seen.at(-1)}`).toEqual([want, want]);
      const at = await cursor(surface);
      expect(at.line).toBe(line);
      expect(Math.abs(at.x - sheet.x(line, k))).toBeLessThan(0.2);
    }
    // Past the end of line one: its end, not line two.
    await clickAt(surface, sheet.x(0, 12) + 6, sheet.y(0));
    expect(await selection(box)).toEqual([12, 12]);
    await page.keyboard.press('Escape');
    await clickAt(surface, 20, 20);
  }
  // Four different zoom levels were tried.
  expect(new Set(seen).size).toBe(4);
});

test('cursor keys go by the page’s lines, and a selection replaces what it shows', async ({ page }) => {
  const sheet = await heading();
  const { tool, surface, box } = await open(page, sheet.buffer);
  await clickAt(surface, sheet.x(0, 7) + 1, sheet.y(0));
  await expect(box).toBeFocused();
  expect(await selection(box)).toEqual([7, 7]);

  // Down: line two, under the "O"; Up: back on it. Home and End: the ends of the line the cursor is on.
  await page.keyboard.press('ArrowDown');
  let at = await cursor(surface);
  expect(at.line).toBe(1);
  expect(Math.abs(at.x - sheet.x(0, 7))).toBeLessThan(5);
  await page.keyboard.press('ArrowUp');
  expect(await selection(box)).toEqual([7, 7]);
  await page.keyboard.press('End');
  expect(await selection(box)).toEqual([12, 12]);
  at = await cursor(surface);
  expect(at.line).toBe(0);
  expect(at.x).toBeCloseTo(sheet.x(0, 12), 1);
  // One step right: the start of line two.
  await page.keyboard.press('ArrowRight');
  at = await cursor(surface);
  expect([at.line, Math.round(at.x)]).toEqual([1, Math.round(sheet.x(1, 0))]);
  await page.keyboard.press('End');
  expect(await selection(box)).toEqual([40, 40]);
  await page.keyboard.press('Home');
  expect(await selection(box)).toEqual([13, 13]);

  // Shift+End selects to the end of line two only; the selection is drawn on that line.
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Home');
  await page.keyboard.press('Shift+End');
  expect(await selection(box)).toEqual([0, 12]);
  await expect(surface.locator('[data-typing-caret] rect')).toHaveCount(1);
  expect(await surface.locator('[data-typing-caret] rect').getAttribute('data-selection-line')).toBe('0');

  // A drag over "Opéré" selects it; typing replaces exactly it.
  const from = await onScreen(surface, sheet.x(0, 7) + 0.5, sheet.y(0));
  const zoom = (await surface.boundingBox())!.width / 595;
  await page.mouse.move(from[0], from[1]);
  await page.mouse.down();
  await page.mouse.move(from[0] + (sheet.x(0, 10) - sheet.x(0, 7)) * zoom, from[1], { steps: 4 });
  await page.mouse.move(from[0] + (sheet.x(0, 12) + 4 - sheet.x(0, 7)) * zoom, from[1], { steps: 4 });
  await page.mouse.up();
  expect(await selection(box)).toEqual([7, 12]);
  await page.keyboard.type('Achat');
  await expect(box).toHaveValue("Avis d'Achat d'achat de Titres en Bourse");

  // A double click takes the word under it ("Titres", on line two); one letter selected with Shift is replaced.
  await clickAt(surface, sheet.x(1, 13), sheet.y(1), { clickCount: 2 });
  expect(await selection(box)).toEqual([24, 30]);
  await page.keyboard.type('Parts');
  await expect(box).toHaveValue("Avis d'Achat d'achat de Parts en Bourse");
  // A triple click takes the page's line under it, not the box's whole text.
  await clickAt(surface, sheet.x(0, 2), sheet.y(0), { clickCount: 3 });
  expect(await selection(box)).toEqual([0, 12]);
  await expect(surface.locator('[data-selection-line]')).toHaveCount(1);
  await clickAt(surface, sheet.x(1, 0) + 0.6, sheet.y(1));
  await page.keyboard.press('Shift+ArrowRight');
  await page.keyboard.type('D');
  await expect(box).toHaveValue("Avis d'Achat D'achat de Parts en Bourse");
  await page.keyboard.press('Escape');

  const saved = await savedLines(await download(page, tool));
  expect(saved.map((s) => s.text)).toEqual(["Avis d'Achat", "D'achat de Parts en Bourse"]);
});

test('where the two lines meet, what is typed stays on the line the cursor is on', async ({ page }) => {
  const sheet = await heading();
  const { tool, surface, box } = await open(page, sheet.buffer);
  // The end of line one: a space, then a word. The same characters at the start of line two read the same.
  await clickAt(surface, sheet.x(0, 12) + 5, sheet.y(0));
  await expect(box).toBeFocused();
  expect(await selection(box)).toEqual([12, 12]);
  await page.keyboard.type(' net');
  await expect(box).toHaveValue("Avis d'Opéré net d'achat de Titres en Bourse");
  expect((await cursor(surface)).line).toBe(0);
  // The start of line two (just left of its first letter, inside the box: a click outside ends the edit).
  await clickAt(surface, sheet.x(1, 0) - 1, sheet.y(1));
  expect((await cursor(surface)).line).toBe(1);
  await page.keyboard.type('L');
  await expect(box).toHaveValue("Avis d'Opéré net Ld'achat de Titres en Bourse");
  expect((await cursor(surface)).line).toBe(1);
  // Undo in the box takes the last letter back out of line two.
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Escape');

  const saved = await savedLines(await download(page, tool));
  expect(saved.map((s) => s.text)).toEqual(["Avis d'Opéré net", LINES[1]]);
});
