import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Download, type Page } from '@playwright/test';

/** Editor fixes from the 2026-11-22 bug pass (ED-1, ED-2, ED-5, ED-7, ED-8): what only a browser can show. */

async function fixture() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Original page 1', { x: 60, y: 750, font, size: 18 });
  return Buffer.from(await doc.save());
}
async function open(page: Page) {
  await page.goto('/pdf-editor');
  await page
    .getByRole('region', { name: 'PDF Editor tool' })
    .locator('input[type=file]')
    .first()
    .setInputFiles({ name: 'bug-pass.pdf', mimeType: 'application/pdf', buffer: await fixture() });
  await expect(page.getByRole('application')).toBeVisible({ timeout: 20000 });
  return {
    tool: page.getByRole('region', { name: 'PDF Editor tool' }),
    surface: page.getByRole('application'),
    inspector: page.getByRole('complementary', { name: 'Inspector' }),
    field: page.getByLabel('Text', { exact: true }),
  };
}
async function addText(page: Page, text: string) {
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await page.getByRole('application').click({ position: { x: 100, y: 180 } });
  await page.getByLabel('Text', { exact: true }).fill(text);
  await page.keyboard.press('Escape');
}
async function textOf(download: Promise<Download>) {
  const bytes = new Uint8Array(await readFile((await (await download).path())!));
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: bytes,
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  const content = await (await doc.getPage(1)).getTextContent();
  await doc.loadingTask.destroy();
  return content.items.map((i) => ('str' in i ? i.str : '')).join(' ');
}
async function navigate(page: Page, path: string) {
  // The real directory link, clicked through the app's delegated navigation guard.
  const link = page.locator(`a[href="${path}"]:visible`).first();
  if (await link.count()) await link.click();
  else {
    await page.keyboard.press('Control+k');
    await page
      .getByRole('combobox', { name: 'Search tools' })
      .fill(path === '/add-page-numbers' ? 'Add Page Numbers' : path.slice(1).replaceAll('-', ' '));
    await page.getByRole('listbox', { name: 'Tools' }).getByRole('option').first().click();
  }
}
/** Remember the id of the real mouse pointer, to send events for it or for another pointer. */
async function trackPointer(page: Page) {
  await page.evaluate(() =>
    document.addEventListener(
      'pointerdown',
      (e) => {
        if (e.isTrusted) (window as unknown as { pid: number }).pid = e.pointerId;
      },
      true,
    ),
  );
}

test('ED-1: a revision saved but never downloaded is protected; once downloaded, leaving does not ask', async ({
  page,
}) => {
  const { tool } = await open(page);
  await addText(page, 'SAVED NOT DOWNLOADED');
  await tool.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(tool.getByText('All changes saved on this device')).toBeVisible();

  await page.getByRole('button', { name: /Close Document:/ }).click();
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('[data-object-id]')).toHaveCount(1);

  await navigate(page, '/add-page-numbers');
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible();
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save & Continue', exact: true }).click();
  expect(await textOf(downloading)).toContain('SAVED NOT DOWNLOADED');
  await expect(page).toHaveURL(/add-page-numbers/);

  await open(page);
  await addText(page, 'DOWNLOADED');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  await downloaded;
  await expect(page.getByText('Saved and downloaded')).toBeVisible();
  await navigate(page, '/compress-pdf');
  await expect(page).toHaveURL(/compress-pdf/);
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toHaveCount(0);
});

test('ED-2: typing survives a cancelled drag of the text box handle', async ({ page }) => {
  const { surface, field } = await open(page);
  await trackPointer(page);
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await surface.click({ position: { x: 100, y: 180 } });
  await field.fill('Kept typing');
  const handle = (await page.getByRole('button', { name: 'Move text box', exact: true }).boundingBox())!;
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + 40, handle.y + 30, { steps: 5 });
  // The browser takes the pointer away (a scroll, a system gesture): the move is cancelled, not the typing.
  await page.evaluate(() =>
    document.querySelector('svg[role=application]')!.dispatchEvent(
      new PointerEvent('pointercancel', {
        pointerId: (window as unknown as { pid: number }).pid,
        bubbles: true,
      }),
    ),
  );
  await page.mouse.up();
  await expect(field).toHaveValue('Kept typing');
  await page.keyboard.press('Escape');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  expect(await textOf(downloading)).toContain('Kept typing');
});

test('ED-5: keys on Inspector buttons, the font list and the unsaved-changes dialog stay with them', async ({
  page,
}) => {
  const { inspector, field } = await open(page);
  await addText(page, 'Keyboard target');
  const object = page.locator('[data-object-id]').first();

  // Enter presses the focused Bold button instead of opening the text for typing.
  const bold = inspector.getByRole('button', { name: 'Bold', exact: true });
  await bold.focus();
  await page.keyboard.press('Enter');
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(field).toHaveCount(0);
  // Measured once bold: a clicked text box widens with its text (Expand).
  // Relative to the page surface: opening the font list may scroll the window.
  const place = async () => {
    const [o, s] = [(await object.boundingBox())!, (await page.getByRole('application').boundingBox())!];
    return [o.x - s.x, o.y - s.y, o.width, o.height].map((v) => Math.round(v * 10) / 10);
  };
  const before = await place();

  // Arrows walk the font list without moving the object; Escape closes the list and keeps the selection.
  await inspector.getByRole('button', { name: 'Font Library', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search fonts' }).focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Escape');
  expect(await place()).toEqual(before);
  await expect(bold).toBeVisible();

  // Delete while the unsaved-changes dialog is open does not remove the selected object behind it.
  await navigate(page, '/compress-pdf');
  await expect(page.getByRole('dialog', { name: 'Unsaved changes' })).toBeVisible();
  await page.keyboard.press('Delete');
  await page.keyboard.press('Backspace');
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(page.locator('[data-object-id]')).toHaveCount(1);
});

test('ED-7: a second pointer neither replaces nor joins an ink stroke', async ({ page }) => {
  const { surface } = await open(page);
  await trackPointer(page);
  await page.getByRole('button', { name: 'Draw', exact: true }).click();
  const b = (await surface.boundingBox())!;
  await page.mouse.move(b.x + 50, b.y + 50);
  await page.mouse.down();
  await page.mouse.move(b.x + 100, b.y + 60, { steps: 5 });
  // A second finger touches the far corner and moves there while the first keeps drawing.
  await page.evaluate(
    ({ x, y }) => {
      const svg = document.querySelector('svg[role=application]')!;
      const pointerId = (window as unknown as { pid: number }).pid + 7;
      for (const [type, dx] of [
        ['pointerdown', 0],
        ['pointermove', -15],
        ['pointermove', -30],
        ['pointerup', -30],
      ] as const)
        svg.dispatchEvent(
          new PointerEvent(type, { pointerId, clientX: x + dx, clientY: y, bubbles: true, isPrimary: false }),
        );
    },
    { x: b.x + b.width - 20, y: b.y + b.height - 20 },
  );
  await page.mouse.move(b.x + 150, b.y + 70, { steps: 5 });
  await page.mouse.up();
  const ink = page.locator('[data-object-type="ink"]');
  await expect(ink).toHaveCount(1);
  const drawn = (await ink.boundingBox())!;
  expect(drawn.x + drawn.width).toBeLessThan(b.x + b.width / 2);
  expect(drawn.y + drawn.height).toBeLessThan(b.y + b.height / 2);
});

test('ED-8: a new text box can be styled before typing; left empty, it goes', async ({ page }) => {
  const { surface, inspector, field } = await open(page);
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await surface.click({ position: { x: 100, y: 180 } });
  await inspector.getByLabel('Size', { exact: true }).fill('28');
  await expect(field).toBeVisible();
  await field.fill('Styled first');
  await page.keyboard.press('Escape');
  await expect(inspector.getByLabel('Size', { exact: true })).toHaveValue('28');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF', exact: true }).click();
  expect(await textOf(downloading)).toContain('Styled first');

  // Styled but never typed in: clicking the page elsewhere removes the empty box.
  await page.getByRole('button', { name: 'Add Text', exact: true }).click();
  await surface.click({ position: { x: 100, y: 400 } });
  await inspector.getByLabel('Size', { exact: true }).fill('30');
  await expect(field).toBeVisible();
  await surface.click({ position: { x: 300, y: 600 } });
  await expect(field).toHaveCount(0);
  await expect(page.locator('[data-object-id]')).toHaveCount(1);
});
