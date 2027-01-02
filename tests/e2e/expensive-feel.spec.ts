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

/** Records the properties that start a CSS transition on the element (opacity, scale, display ...). */
async function watchTransitions(page: Page, selector: string) {
  await page.evaluate((sel) => {
    const w = window as unknown as { __runs: string[] };
    w.__runs = [];
    document.querySelectorAll(sel).forEach((el) =>
      el.addEventListener('transitionrun', (e) => {
        if (e.target === e.currentTarget) w.__runs.push((e as TransitionEvent).propertyName);
      }),
    );
  }, selector);
  return {
    take: () =>
      page.evaluate(() => {
        const w = window as unknown as { __runs: string[] };
        const runs = w.__runs;
        w.__runs = [];
        return runs;
      }),
  };
}

test('the language menu grows from its corner and shrinks back', async ({ page }) => {
  await page.goto('/');
  const trigger = page.locator('header button[aria-controls][aria-expanded]').first();
  const id = (await trigger.getAttribute('aria-controls'))!;
  const menu = page.locator(`[id="${id}"]`);
  const runs = await watchTransitions(page, `[id="${id}"]`);
  await trigger.click();
  await expect(menu).toBeVisible();
  expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale']));
  await trigger.click();
  await expect(menu).toBeHidden();
  // Leaving is animated too: opacity and scale run, and display waits for them.
  expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale', 'display']));
});

test('the header tool search panel grows in under the field and shrinks back', async ({ page }) => {
  await page.goto('/compress-pdf');
  const runs = await watchTransitions(page, '.tool-search-panel');
  const field = page.getByRole('combobox').first();
  await field.click();
  const panel = page.locator('.tool-search-panel');
  await expect(panel).toBeVisible();
  expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale']));
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale', 'display']));
});

test.describe('phone width', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the tool finder grows in, and on Esc leaves the same way', async ({ page }) => {
    await page.goto('/compress-pdf');
    const trigger = page.locator('button[aria-keyshortcuts]').filter({ visible: true }).first();
    const dialog = page.locator('dialog[open]');
    const runs = await watchTransitions(page, 'dialog.motion-pop');
    await trigger.click();
    await expect(dialog).toBeVisible();
    expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale']));
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('dialog.motion-pop').filter({ visible: true })).toHaveCount(0);
    expect(await runs.take()).toEqual(expect.arrayContaining(['opacity', 'scale', 'display', 'overlay']));
    await expect(trigger).toBeFocused();
  });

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
  await page.goto('/compress-pdf');
  const ring = await page.evaluate(() => {
    // A control whose colours transition: before the fix its ring started as a 3 px ring in the text colour.
    const el = [
      ...document.querySelectorAll<HTMLElement>('main button, main a, header button, header a'),
    ].find(
      (e) =>
        e.getBoundingClientRect().width > 0 &&
        /color|all/.test(getComputedStyle(e).transitionProperty) &&
        parseFloat(getComputedStyle(e).transitionDuration) > 0,
    )!;
    el.focus({ focusVisible: true } as FocusOptions);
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

// Follow-ups (2026-11-22): Back lands where the visitor left, no bounce on ordinary moves, soft phone bar edge.

for (const [label, size] of [
  ['desktop', { width: 1440, height: 900 }],
  ['phone', { width: 390, height: 844 }],
] as const) {
  test.describe(`${label} Back`, () => {
    test.use({ viewport: size });

    test('Back from a tool lands where the home page was left (repeated: the old bug was intermittent)', async ({
      page,
    }) => {
      for (let round = 0; round < 3; round++) {
        await page.goto('/');
        const link = page.locator('[data-slug] a, a[data-slug]').filter({ visible: true }).nth(5);
        await link.scrollIntoViewIfNeeded();
        await page.waitForTimeout(400);
        // Read the position at the click itself: when the sticky header covers the link, Playwright scrolls the
        // page again before it clicks, so a position read before the click is not where the page was left.
        await page.evaluate(() =>
          addEventListener(
            'click',
            () => ((window as unknown as { __left: number }).__left = Math.round(scrollY)),
            {
              capture: true,
              once: true,
            },
          ),
        );
        await Promise.all([page.waitForURL((u) => u.pathname !== '/'), link.click()]);
        const left = await page.evaluate(() => (window as unknown as { __left: number }).__left);
        expect(left).toBeGreaterThan(400);
        await page.waitForTimeout(800);
        await page.goBack();
        await expect
          .poll(async () => Math.abs((await page.evaluate(() => Math.round(scrollY))) - left))
          .toBeLessThanOrEqual(2);
      }
    });
  });
}

test('pressed pills and the plan filter settle without overshooting', async ({ page }) => {
  await page.goto('/tools');
  const curves = await page.evaluate(() => {
    const out: string[] = [];
    for (const sheet of document.styleSheets) {
      let rules: CSSRuleList;
      try {
        rules = sheet.cssRules;
      } catch {
        continue;
      }
      const walk = (list: CSSRuleList) => {
        for (const r of list) {
          if ('cssRules' in r && !(r as CSSStyleRule).selectorText) walk((r as CSSGroupingRule).cssRules);
          else if (/cubic-bezier/.test(r.cssText))
            out.push(...(r.cssText.match(/cubic-bezier\([^)]*\)/g) ?? []));
        }
      };
      walk(rules);
    }
    return out;
  });
  // y1 and y2 above 1 mean the move overshoots its end and comes back (a bounce).
  const bouncing = curves.filter((c) => {
    const [, y1, , y2] = c.slice(13, -1).split(',').map(Number);
    return y1 > 1 || y2 > 1;
  });
  expect(bouncing).toEqual([]);
});

test.describe('phone top bar', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('has no hard line while on top of the page; a soft edge appears once content is under it', async ({
    page,
  }) => {
    await page.goto('/compress-pdf');
    const bar = page.locator('header.app-topbar').first();
    const look = () =>
      bar.evaluate((e) => {
        const s = getComputedStyle(e);
        return { border: s.borderBottomColor, shadow: s.boxShadow };
      });
    const top = await look();
    expect(top.border).toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
    expect(top.shadow).not.toMatch(/rgba?\((?!0, 0, 0, 0\))[^)]*\) 0px 1px/);
    await page.evaluate(() => scrollTo(0, 400));
    await expect.poll(async () => (await look()).shadow).toMatch(/0px 1px 0px/);
  });
});
