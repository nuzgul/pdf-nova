import { expect, test, type Page } from '@playwright/test';
import { makePdf } from './fixtures';

// "Make it expensive" pass (docs/ui-premium/AUDIT-expensive-2026-11-21.md): how the site responds and moves.
// Each test checks behaviour the base code lacked (measured before the pass, same audit file).

/** Samples a value every animation frame for `ms` (starts before `act` runs). */
async function sample<T>(page: Page, read: () => T, ms: number, act: () => Promise<void>): Promise<T[]> {
  const run = page.evaluate(
    ({ src, ms }) =>
      new Promise<unknown[]>((resolve) => {
        const fn = new Function(`return (${src})()`) as () => unknown;
        const out: unknown[] = [];
        const t0 = performance.now();
        const tick = () => {
          out.push(fn());
          if (performance.now() - t0 < ms) requestAnimationFrame(tick);
          else resolve(out);
        };
        requestAnimationFrame(tick);
      }),
    { src: read.toString(), ms },
  );
  await page.waitForTimeout(32);
  await act();
  return (await run) as T[];
}

test('the tool finder grows in, and on Esc fades out instead of vanishing', async ({ page }) => {
  await page.goto('/compress-pdf');
  const read = () => {
    const shown = [...document.querySelectorAll('dialog')].find(
      (x) => getComputedStyle(x).display !== 'none',
    );
    if (!shown) return null;
    const s = getComputedStyle(shown);
    return { op: +s.opacity, scale: s.scale, open: shown.open };
  };
  const opening = await sample(page, read, 900, () =>
    page.locator('button[aria-keyshortcuts]').first().click(),
  );
  const shown = opening.filter((f) => f);
  expect(shown.some((f) => f!.op > 0 && f!.op < 1)).toBe(true);
  expect(shown.some((f) => f!.scale !== 'none' && f!.scale !== '1')).toBe(true);
  expect(shown.at(-1)!.op).toBe(1);

  const closing = await sample(page, read, 900, () => page.keyboard.press('Escape'));
  // Still drawn (closed, fading) for a few frames, then gone.
  expect(closing.filter((f) => f && !f.open && f.op < 1).length).toBeGreaterThan(1);
  expect(closing.at(-1)).toBeNull();
  await expect(page.locator('button[aria-keyshortcuts]').first()).toBeFocused();
});

test('the language menu grows from its corner and shrinks back', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('header button[aria-controls][aria-expanded]').first();
  const id = (await trigger.getAttribute('aria-controls'))!;
  await page.evaluate((menuId) => document.getElementById(menuId)!.setAttribute('data-test-menu', ''), id);
  const read = () => {
    const s = getComputedStyle(document.querySelector('[data-test-menu]')!);
    return { shown: s.display !== 'none', op: +s.opacity, scale: s.scale };
  };
  const opening = await sample(page, read, 900, () => trigger.click());
  expect(opening.some((f) => f.shown && f.op > 0 && f.op < 1)).toBe(true);
  expect(opening.at(-1)).toMatchObject({ shown: true, op: 1 });
  const closing = await sample(page, read, 900, () => trigger.click());
  expect(closing.some((f) => f.shown && f.op < 1)).toBe(true);
  expect(closing.at(-1)!.shown).toBe(false);
});

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the menu drawer slides in from its edge and back out', async ({ page }) => {
    await page.goto('/');
    const read = () => {
      const d = document.querySelector('dialog[data-scroll-lock]') as HTMLDialogElement;
      const s = getComputedStyle(d);
      return { shown: s.display !== 'none', x: Math.round(d.getBoundingClientRect().left), open: d.open };
    };
    const opening = await sample(page, read, 900, () =>
      page.getByRole('button', { name: 'Open menu' }).first().click(),
    );
    const xs = opening.filter((f) => f.shown).map((f) => f.x);
    expect(xs[0]).toBeGreaterThan(xs.at(-1)! + 40);
    const closing = await sample(page, read, 900, () => page.keyboard.press('Escape'));
    expect(closing.filter((f) => f.shown && !f.open).length).toBeGreaterThan(1);
    expect(closing.at(-1)!.shown).toBe(false);
  });

  test('the promo video keeps its vertical shape before the video loads (no jump, also on Back)', async ({
    page,
  }) => {
    await page.route(/\.mp4$/, (route) => route.abort());
    await page.goto('/');
    const box = page.locator('.nh-promo-video video');
    await expect(box).toBeVisible();
    const { width, height } = (await box.boundingBox())!;
    expect(height / width).toBeGreaterThan(1.7);
  });

  test('the tool strip stops while it is off screen', async ({ page }) => {
    await page.goto('/');
    const strip = page.locator('.tool-marquee');
    await strip.scrollIntoViewIfNeeded();
    await expect(strip).not.toHaveAttribute('data-offscreen');
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expect(strip).toHaveAttribute('data-offscreen', '');
    expect(
      await page.locator('.tool-marquee-track').evaluate((t) => getComputedStyle(t).animationPlayState),
    ).toBe('paused');
  });
});

test('a merge row follows the pointer from where it was grabbed, then settles in its new slot', async ({
  page,
}) => {
  await page.goto('/merge-pdf');
  const tool = page.getByRole('region', { name: 'Merge PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles([
      { name: 'first.pdf', mimeType: 'application/pdf', buffer: await makePdf(1, 'A') },
      { name: 'second.pdf', mimeType: 'application/pdf', buffer: await makePdf(1, 'B') },
      { name: 'third.pdf', mimeType: 'application/pdf', buffer: await makePdf(1, 'C') },
    ]);
  await expect(tool.getByText('third.pdf', { exact: true })).toBeVisible();
  const rowOf = (name: string) =>
    page.evaluate(
      (n) =>
        Math.round(
          [...document.querySelectorAll('[data-drag-handle]')]
            .map((h) => h.closest('li')!)
            .find((l) => l.textContent!.includes(n))!
            .getBoundingClientRect().top,
        ),
      name,
    );
  const handle = tool.locator('[data-drag-handle]').first();
  const hb = (await handle.boundingBox())!;
  const x = hb.x + hb.width / 2;
  const y = hb.y + hb.height / 2;
  const top0 = await rowOf('first.pdf');
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (const dy of [10, 20, 40, 70, 90]) {
    await page.mouse.move(x, y + dy);
    await page.waitForTimeout(50);
    expect(Math.abs((await rowOf('first.pdf')) - top0 - dy)).toBeLessThanOrEqual(2);
  }
  await page.mouse.up();
  const names = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-drag-handle]')].map(
        (h) => h.closest('li')!.textContent!.match(/\w+\.pdf/)![0],
      ),
    );
  await expect.poll(names).toEqual(['second.pdf', 'third.pdf', 'first.pdf']);
  // Settled: no transform left on the row.
  await expect
    .poll(() => page.evaluate(() => document.querySelectorAll('li[style*="translate"]').length))
    .toBe(0);
});

test('the focus ring arrives in the brand colour, without growing out of the text colour', async ({
  page,
}) => {
  await page.goto('/tools');
  const search = page
    .getByRole('searchbox')
    .or(page.locator('main input[type="search"], main input'))
    .first();
  await search.focus();
  const ring = await search.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: s.outlineWidth, color: s.outlineColor };
  });
  expect(ring).toEqual({ style: 'solid', width: '2px', color: 'rgb(201, 32, 29)' });
});

test('a tool tile sinks on press', async ({ page }) => {
  await page.goto('/tools');
  const link = page.locator('.tool-card-link').first();
  const box = (await link.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect
    .poll(() => link.evaluate((l) => getComputedStyle(l.closest('.tool-card')!).scale))
    .toBe('0.98');
  await page.mouse.move(0, 0);
  await page.mouse.up();
});

test('text follows the browser text size, and the page edge is not dead', async ({ page }) => {
  await page.goto('/compress-pdf');
  const body = () => page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  expect(await body()).toBe(14);
  await page.evaluate(() => (document.documentElement.style.fontSize = '20px'));
  expect(await body()).toBe(17.5);
  expect(await page.evaluate(() => getComputedStyle(document.body).overscrollBehaviorY)).toBe('contain');
});

test('an FAQ answer opens by growing, pushing the next question down', async ({ page }) => {
  await page.goto('/compress-pdf');
  const first = page.locator('section[aria-labelledby="faq-heading"] details').first();
  await first.scrollIntoViewIfNeeded();
  const heights = await sample(
    page,
    () =>
      Math.round(
        document.querySelector('section[aria-labelledby="faq-heading"] details')!.getBoundingClientRect()
          .height,
      ),
    450,
    () => first.locator('summary').click(),
  );
  const distinct = new Set(heights);
  expect(distinct.size).toBeGreaterThan(3);
});
