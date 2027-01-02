import { expect, test, type Locator, type Page } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { onScreen } from './heading-fixture';

/**
 * The editor workspace gives the window to the document (owner, P0): two compact bars, a page viewport that ends at
 * the window's bottom, panels that can be put away, fit modes and a focus mode.
 */
test.describe.configure({ timeout: 180_000 });

const [W, H] = [595, 842];
const LINE = { x: 60, y: 120 };

async function a4(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let p = 1; p <= 4; p++) {
    const sheet = doc.addPage([W, H]);
    sheet.drawText(`Page ${p} first line`, { x: LINE.x, y: H - LINE.y, size: 14, font });
    sheet.drawText(`Page ${p} second line`, { x: 60, y: H - 400, size: 14, font });
  }
  return Buffer.from(await doc.save());
}

async function open(page: Page, size = { width: 1366, height: 768 }, path = '/edit-pdf') {
  await page.setViewportSize(size);
  await page.goto(path);
  const buffer = await a4();
  const workspace = page.locator('[data-editor-workspace]');
  // Given again until it is taken: a file picked before the page is interactive is lost.
  await expect(async () => {
    if (!(await workspace.count()))
      await page
        .locator('input[type="file"]')
        .first()
        .setInputFiles({ name: 'four-pages.pdf', mimeType: 'application/pdf', buffer });
    await expect(workspace).toBeVisible({ timeout: 15_000 });
  }).toPass({ timeout: 90_000 });
  const surface = workspace.locator('svg[role="application"]');
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(2, { timeout: 90_000 });
  const viewport = workspace.locator('[data-page-viewport]');
  return { workspace, surface, viewport, inspector: workspace.locator('aside[data-inspector]') };
}

/** How much of the page viewport is inside the window, and where the workspace ends. */
const measure = (viewport: Locator) =>
  viewport.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const w = el.closest('[data-editor-workspace]')!.getBoundingClientRect();
    return {
      visible: Math.min(r.bottom, innerHeight) - Math.max(r.top, 0),
      bottom: Math.round(w.bottom),
      window: innerHeight,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

/** The page's size on screen beside the viewport's inner size. */
const fit = (viewport: Locator) =>
  viewport.evaluate((el) => {
    const page = el.querySelector('svg[role="application"]')!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return {
      width: page.width,
      height: page.height,
      below: page.bottom - box.bottom,
      room: el.clientWidth - 32,
      roomHigh: (el as HTMLElement).offsetHeight - 32,
      scrollX: el.scrollWidth - el.clientWidth,
      scrollY: el.scrollHeight - el.clientHeight,
    };
  });

async function zoomTo(workspace: Locator, item: string) {
  await workspace.getByRole('button', { name: /^Zoom options/ }).click();
  await workspace.getByRole('dialog').getByRole('button', { name: item, exact: true }).click();
}
const zoomValue = (workspace: Locator) => workspace.locator('[data-zoom-value]');

test('the document has the window: two bars, no window scroll for the workspace, focus mode', async ({
  page,
}) => {
  const { workspace, viewport, inspector } = await open(page);
  const normal = await measure(viewport);
  expect(normal.visible).toBeGreaterThanOrEqual(600);
  expect(normal.bottom).toBeLessThanOrEqual(normal.window);
  expect(normal.overflowX).toBeLessThanOrEqual(0);
  expect((await workspace.locator('[data-editor-bar]').boundingBox())!.height).toBeLessThanOrEqual(44);
  expect((await workspace.getByRole('toolbar').boundingBox())!.height).toBeLessThanOrEqual(40);

  const pages = workspace.getByRole('complementary', { name: 'Pages' });
  await workspace.getByRole('button', { name: 'Focus mode' }).click();
  await expect(workspace.getByRole('button', { name: 'Exit focus' })).toBeVisible();
  await expect(pages).toHaveCount(0);
  await expect(inspector).toBeHidden();
  const focused = await measure(viewport);
  expect(focused.visible).toBeGreaterThanOrEqual(660);
  // Nothing of the site chrome is over the workspace.
  expect(
    await page.evaluate(() => !!document.elementFromPoint(600, 20)?.closest('[data-editor-workspace]')),
  ).toBe(true);
  await workspace.getByRole('button', { name: 'Exit focus' }).click();
  await expect(pages).toBeVisible();
  await expect(inspector).toBeVisible();

  await page.keyboard.press('Control+Shift+F');
  await expect(workspace.getByRole('button', { name: 'Exit focus' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(workspace.getByRole('button', { name: 'Focus mode' })).toBeVisible();
  await expect(pages).toBeVisible();

  // The text below the tool is still reached by scrolling the window.
  await page.mouse.move(8, 400);
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500);
});

test('thumbnails hide and return; the stepper changes the page without them', async ({ page }) => {
  const { workspace, viewport } = await open(page);
  const pages = workspace.getByRole('complementary', { name: 'Pages' });
  const toggle = workspace.getByRole('button', { name: 'Page thumbnails' });
  const before = (await viewport.boundingBox())!.width;
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(pages).toHaveCount(0);
  expect((await viewport.boundingBox())!.width).toBeGreaterThan(before + 80);

  await workspace.getByRole('button', { name: 'Next page' }).click();
  await expect(workspace.getByRole('application', { name: 'Page 2 editing surface' })).toBeVisible();
  const number = workspace.getByRole('spinbutton', { name: 'Page number' });
  await number.fill('4');
  await number.press('Enter');
  await expect(workspace.getByRole('application', { name: 'Page 4 editing surface' })).toBeVisible();
  await workspace.getByRole('button', { name: 'Previous page' }).click();
  await expect(number).toHaveValue('3');

  await toggle.click();
  await expect(pages).toBeVisible();
  await expect(pages.getByRole('button', { name: 'Open page 3' })).toHaveAttribute('aria-current', 'page');
  expect((await viewport.boundingBox())!.width).toBeCloseTo(before, 0);
});

test('an unpinned Inspector takes no column, floats for a selection, and stays so after a reload', async ({
  page,
}) => {
  const { workspace, surface, viewport, inspector } = await open(page);
  const docked = (await viewport.boundingBox())!.width;
  await workspace.getByRole('button', { name: 'Unpin Inspector' }).click();
  await expect(inspector).toBeHidden();
  expect((await viewport.boundingBox())!.width).toBeGreaterThan(docked + 200);

  await workspace.getByRole('button', { name: 'Select & Move' }).click();
  await surface.locator('rect[data-text-run]').first().click();
  await workspace.getByRole('button', { name: 'Select All' }).click();
  await expect(inspector).toBeVisible();
  // Over the page area, not beside it.
  expect((await viewport.boundingBox())!.width).toBeGreaterThan(docked + 200);

  await page.reload();
  await expect(surface.locator('rect[data-text-run]')).toHaveCount(2, { timeout: 90_000 });
  await expect(workspace.getByRole('button', { name: 'Inspector panel' })).toHaveAttribute(
    'aria-pressed',
    'false',
  );
  await workspace.getByRole('button', { name: 'Inspector panel' }).click();
  await expect(inspector).toBeVisible();
  expect((await viewport.boundingBox())!.width).toBeCloseTo(docked, 0);
});

test('fit page, fit width, actual size, custom and keyboard zoom', async ({ page }) => {
  const { workspace, viewport } = await open(page);
  // Opens at actual size: the width fits it, the whole page does not.
  await expect(zoomValue(workspace)).toHaveText('100%');

  await zoomTo(workspace, 'Fit page');
  await expect.poll(async () => (await fit(viewport)).scrollY).toBeLessThanOrEqual(0);
  let shown = await fit(viewport);
  expect(shown.scrollX).toBeLessThanOrEqual(0);
  expect(shown.below).toBeLessThanOrEqual(0);
  expect(shown.roomHigh - shown.height).toBeLessThan(10);

  await zoomTo(workspace, 'Fit width');
  await expect.poll(async () => (await fit(viewport)).scrollY).toBeGreaterThan(0);
  shown = await fit(viewport);
  expect(shown.scrollX).toBeLessThanOrEqual(0);
  expect(shown.room - shown.width).toBeLessThan(8);

  await zoomTo(workspace, 'Actual size (100%)');
  await expect(zoomValue(workspace)).toHaveText('100%');
  await expect.poll(async () => Math.round((await fit(viewport)).width)).toBe(W);

  await workspace.getByRole('button', { name: /^Zoom options/ }).click();
  const custom = workspace.getByRole('spinbutton', { name: 'Custom zoom (%)' });
  await custom.fill('137');
  await custom.press('Enter');
  await expect(zoomValue(workspace)).toHaveText('137%');
  await expect(workspace.getByRole('dialog')).toHaveCount(0);

  // Escape closes the menu and gives the focus back.
  await workspace.getByRole('button', { name: /^Zoom options/ }).click();
  await page.keyboard.press('Escape');
  await expect(workspace.getByRole('dialog')).toHaveCount(0);
  await expect(workspace.getByRole('button', { name: /^Zoom options/ })).toBeFocused();

  await page.keyboard.press('Control+0');
  await expect(zoomValue(workspace)).toHaveText('100%');
  await page.keyboard.press('Control+=');
  await expect(zoomValue(workspace)).toHaveText('125%');
  await page.keyboard.press('Control+-');
  await expect(zoomValue(workspace)).toHaveText('100%');
});

test('a document opens larger when the whole page fits larger, smaller when its width does not fit', async ({
  page,
}) => {
  let { workspace, viewport } = await open(page, { width: 1920, height: 1400 });
  const shown = await fit(viewport);
  expect(shown.scrollY).toBeLessThanOrEqual(0);
  expect(shown.roomHigh - shown.height).toBeLessThan(10);
  expect(shown.height).toBeGreaterThan(H);

  ({ workspace, viewport } = await open(page, { width: 390, height: 844 }));
  const narrow = await fit(viewport);
  expect(narrow.width).toBeLessThan(W);
  expect(narrow.room - narrow.width).toBeLessThan(8);
  await expect(workspace.getByRole('button', { name: 'Next page' })).toBeVisible();
});

test('a click still opens the text at its place after the Inspector is unpinned and the zoom changed', async ({
  page,
}) => {
  const { workspace, surface } = await open(page);
  await workspace.getByRole('button', { name: 'Unpin Inspector' }).click();
  await zoomTo(workspace, '150%');
  await expect(zoomValue(workspace)).toHaveText('150%');
  await page.mouse.click(...(await onScreen(surface, LINE.x + 20, LINE.y - 5)));
  await expect(workspace.getByRole('textbox', { name: 'Text', exact: true })).toHaveValue(
    'Page 1 first line',
  );
});

for (const size of [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 844, height: 390 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
])
  for (const path of ['/edit-pdf', '/ar/edit-pdf'])
    test(`fits ${size.width}x${size.height} at ${path}`, async ({ page }) => {
      const { workspace, viewport } = await open(page, size, path);
      const m = await measure(viewport);
      expect(m.overflowX).toBeLessThanOrEqual(0);
      // Every control of the two bars is inside the window, or in the tool row that scrolls.
      const outside = await workspace.evaluate((root) =>
        [
          ...root.querySelectorAll(
            '[data-editor-bar] button, [data-editor-bar] input, [role="toolbar"] ~ * button',
          ),
        ]
          .map((el) => [el.getAttribute('aria-label') ?? el.textContent, el.getBoundingClientRect()] as const)
          .filter(([, r]) => r.width && (r.left < -1 || r.right > innerWidth + 1))
          .map(([name]) => name),
      );
      expect(outside).toEqual([]);
      const bar = (await workspace.locator('[data-editor-bar]').boundingBox())!;
      if (size.width >= 1280) {
        expect(bar.height).toBeLessThanOrEqual(44);
        expect(m.bottom).toBeLessThanOrEqual(m.window);
        expect(m.visible).toBeGreaterThanOrEqual(size.height - 180);
      }
      const strip = (await workspace.locator('[role="toolbar"]').locator('xpath=../..').boundingBox())!;
      // From tablet width the tools and the selection line are one line.
      if (size.width >= 640) expect(strip.height).toBeLessThanOrEqual(52);
      if (size.width < 1024) {
        // The bar is one line (the file, undo and the actions): the page, the zoom and focus mode are with the
        // tools, then the menu. On a phone they are the tools' second line; from 640 px the same line.
        if (size.width >= 640) expect(bar.height).toBeLessThanOrEqual(48);
        const line = () =>
          workspace.evaluate((root) => {
            const end = root.querySelector('[role="toolbar"]')!.parentElement!.nextElementSibling!;
            const shown = [...end.querySelectorAll('button, input')].filter(
              (el) => (el as HTMLElement).offsetParent,
            );
            const boxes = shown.map((el) => el.getBoundingClientRect());
            return {
              rows: new Set(boxes.map((r) => Math.round((r.top + r.bottom) / 2))).size,
              right: Math.max(...boxes.map((r) => r.right)) - innerWidth,
              left: Math.min(...boxes.map((r) => r.left)),
              stepper: !!end.querySelector('[data-page-stepper]'),
            };
          });
        expect(await line()).toMatchObject({ rows: 1, stepper: true });
        expect(await workspace.locator('[data-editor-bar] [data-page-stepper]').count()).toBe(0);
        if (size.width < 640) {
          // A phone: the tool's heading gives its place to the bar (a thin line more where the Free plan's note
          // shows). The page started 364 px down, then 278: now 210.
          expect(bar.y).toBeLessThanOrEqual(90);
          expect(bar.height).toBeLessThanOrEqual(80);
          expect(strip.height).toBeLessThanOrEqual(84);
          expect((await viewport.boundingBox())!.y).toBeLessThanOrEqual(245);
        }
        // Focus mode adds the two panel buttons to that line: still one line, inside the window.
        // The focus button: the one pressed-state button shown in that line.
        await workspace
          .locator('[role="toolbar"]')
          .locator('xpath=../following-sibling::*')
          .locator('button[aria-pressed]:visible')
          .last()
          .click();
        await expect(workspace).toHaveAttribute('data-focus', 'true');
        const focused = await line();
        expect(focused.rows).toBe(1);
        expect(focused.right).toBeLessThanOrEqual(1);
        expect(focused.left).toBeGreaterThanOrEqual(-1);
        await page.keyboard.press('Escape');
        // Download keeps its name where only its icon is shown.
        if (!path.startsWith('/ar'))
          await expect(workspace.getByRole('button', { name: 'Download PDF' })).toBeVisible();
      }
      if (process.env.EDIT_SHOTS)
        await page.screenshot({
          path: `${process.env.EDIT_SHOTS}/${size.width}x${size.height}${path.startsWith('/ar') ? '-ar' : ''}.png`,
        });
    });

test.describe('a touch tablet held sideways', () => {
  test.use({ hasTouch: true });
  test('1024x768: the bar is one line, the page and the zoom are with the tools', async ({ page }) => {
    const { workspace, viewport } = await open(page, { width: 1024, height: 768 });
    const bar = workspace.locator('[data-editor-bar]');
    expect((await bar.boundingBox())!.height).toBeLessThanOrEqual(48);
    await expect(bar.locator('[data-page-stepper]')).toHaveCount(0);
    const end = workspace.locator('[role="toolbar"]').locator('xpath=../following-sibling::*');
    await expect(end.locator('[data-page-stepper]')).toBeVisible();
    await expect(end.getByRole('button', { name: 'More actions' })).toBeVisible();
    await expect(workspace.locator('[data-zoom-value]')).toHaveCount(1);
    expect((await measure(viewport)).overflowX).toBeLessThanOrEqual(0);
  });
});
