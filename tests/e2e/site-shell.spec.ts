import { test, expect } from '@playwright/test';

/** The shell shared by the pages outside the home page: icon rail, floating top bar, one search bar. */

test('tools directory: the top bar search filters the cards; the stat and the plan filter show real counts', async ({
  page,
}) => {
  await page.goto('/tools');
  const main = page.getByRole('main');
  const cards = main.locator('[data-tool-item]:visible');
  const total = await main.locator('[data-tool-item]').count();
  await expect(cards).toHaveCount(total);
  // One search bar on the page: the field of the top bar, with the directory's placeholder.
  await expect(main.locator('input')).toHaveCount(0);
  const search = page.getByRole('banner').getByRole('combobox', { name: 'Search tools' });
  await expect(search).toHaveAttribute('placeholder', new RegExp(`Search ${total} tools`));

  // Every tool, how many work here now, and the rest named as coming soon.
  const stat = main.locator('.stat-tile');
  await expect(stat).toContainText(`${total} Tools`);
  const available = Number((await stat.textContent())!.match(/(\d+) available now/)![1]);
  expect(available).toBeGreaterThan(0);
  expect(available).toBeLessThanOrEqual(total);
  if (available < total) await expect(stat).toContainText(`${total - available} coming soon`);
  expect(await main.getByText('Soon', { exact: true }).count()).toBe(total - available);

  // Typing filters the grid (a synonym, no accents needed); no result list opens under the field.
  await search.fill('esign');
  await expect(main.getByRole('link', { name: 'Sign PDF', exact: true })).toBeVisible();
  expect(await cards.count()).toBeLessThan(6);
  await expect(page.getByRole('listbox', { name: 'Tools' })).toHaveCount(0);
  await search.fill('zzzz');
  await expect(cards).toHaveCount(0);
  await expect(main.getByText(/No tools match your search/)).toBeVisible();
  await search.fill('');
  await expect(cards).toHaveCount(total);

  // Plan filter: each choice wears its count, and the count is what it shows.
  const plans = main.getByRole('group', { name: 'Filter by plan' });
  const pro = plans.getByRole('button', { name: /^Pro Features/ });
  await pro.click();
  await expect(pro).toHaveAttribute('aria-pressed', 'true');
  await expect(cards).toHaveCount(Number(await pro.locator('.seg-count').textContent()));
  await plans.getByRole('button', { name: /^All/ }).click();
  await main.getByRole('group', { name: 'Layout' }).getByRole('button', { name: 'List view' }).click();
  await expect(main.locator('#tool-list-view li').first()).toBeVisible();

  // Leaving the directory clears the filter: the same field lists results again on other pages.
  await page.goto('/pricing');
  await page.getByRole('banner').getByRole('combobox', { name: 'Search tools' }).fill('merge');
  await expect(page.getByRole('listbox', { name: 'Tools' }).getByRole('option').first()).toContainText(
    'Merge PDF',
  );
});

test('workspace shell: named icon rail with a tooltip, floating blurred top bar, the toggle widens the rail', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const rail = page.getByRole('complementary', { name: 'Workspace', exact: true });
  await expect(rail.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  const tools = rail.getByRole('link', { name: 'PDF Tools', exact: true });
  const box = (await tools.boundingBox())!;
  expect(Math.round(box.width)).toBe(52);
  expect(Math.round(box.height)).toBe(44);
  // The current page: a glow in the row and a lit bar on the rail's edge; other rows have neither.
  const lit = (name: string) =>
    rail.getByRole('link', { name, exact: true }).evaluate((e) => ({
      glow: getComputedStyle(e, '::before').opacity,
      bar: getComputedStyle(e.querySelector('.rail-bar')!).opacity,
    }));
  await expect.poll(() => lit('Home')).toEqual({ glow: '1', bar: '1' });
  expect(await lit('PDF Tools')).toEqual({ glow: '0', bar: '0' });
  await tools.hover();
  const tip = rail.locator('.rail-tip');
  await expect(tip).toHaveText('PDF Tools');
  await expect(tip).toHaveAttribute('data-show', 'true');
  await expect(rail.getByRole('button', { name: 'New / Upload', exact: true })).toBeVisible();

  // The bar floats over the page (fixed, translucent, blurred) and the content scrolls behind it.
  const bar = page.getByRole('banner');
  const style = await bar.evaluate((el) => {
    const s = getComputedStyle(el);
    return { position: s.position, blur: s.backdropFilter, radius: parseFloat(s.borderTopLeftRadius) };
  });
  expect(style.position).toBe('fixed');
  expect(style.blur).toContain('blur');
  expect(style.radius).toBeGreaterThan(20);
  await page.evaluate(() => window.scrollTo(0, 400));
  expect(Math.round((await bar.boundingBox())!.y)).toBe(8);

  // The arrow on the rail's edge (no menu button in the top bar) opens the rail: icons with their titles,
  // the page makes room, the arrow turns round; the choice follows the visitor to the next ordinary page,
  // and no tooltip doubles a title that is written out.
  await expect(bar.getByRole('button', { name: /sidebar/i })).toHaveCount(0);
  const arrow = rail.getByRole('button', { name: 'Expand sidebar', exact: true });
  const turned = () => rail.locator('.rail-toggle svg').evaluate((e) => getComputedStyle(e).rotate);
  expect(await turned()).toBe('none');
  // Half of the arrow sits outside the rail's edge.
  const [arrowBox, railBox] = [(await arrow.boundingBox())!, (await rail.boundingBox())!];
  expect(Math.abs(arrowBox.x + arrowBox.width / 2 - (railBox.x + railBox.width))).toBeLessThanOrEqual(1.5);
  await arrow.click();
  await expect.poll(turned).toBe('180deg');
  const width = () => rail.boundingBox().then((b) => Math.round(b!.width));
  await expect.poll(width).toBe(248);
  await expect
    .poll(() => tools.locator('.rail-label').evaluate((e) => getComputedStyle(e).opacity))
    .toBe('1');
  await expect
    .poll(() => page.locator('.app-content').evaluate((e) => getComputedStyle(e).paddingLeft))
    .toBe('272px');
  await tools.hover();
  await expect(tip).toHaveAttribute('data-show', 'false');
  await page.goto('/pricing');
  await expect.poll(width).toBe(248);
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  await expect.poll(width).toBe(76);
  await expect(bar.getByRole('link', { name: 'PDF NOVA home', exact: true })).toBeVisible();
});

test('tools directory: the rail opens once on its own, over the page, then closes and the toggle pulses', async ({
  page,
}) => {
  await page.goto('/tools');
  const rail = page.getByRole('complementary', { name: 'Workspace', exact: true });
  const toggle = page.getByRole('button', { name: 'Expand sidebar', exact: true });
  const width = () => rail.boundingBox().then((b) => Math.round(b!.width));
  const headingX = () =>
    page
      .getByRole('heading', { level: 1 })
      .boundingBox()
      .then((b) => Math.round(b!.x));
  const before = await headingX();
  // It shows what the toggle does without being the toggle: not "expanded", and the page does not move.
  await expect.poll(width, { timeout: 4000 }).toBe(248);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await headingX()).toBe(before);
  await expect.poll(width, { timeout: 6000 }).toBe(76);
  await expect(toggle).toHaveClass(/sidebar-toggle-hint/);
  // Once the visitor has used the toggle, the demonstration is not repeated.
  await toggle.click();
  await page.getByRole('button', { name: 'Collapse sidebar', exact: true }).click();
  await page.reload();
  await page.waitForTimeout(1800);
  expect(await width()).toBe(76);
});

test('plan filter: one fill slides to the chosen segment', async ({ page }) => {
  await page.goto('/tools');
  const plans = page.getByRole('main').getByRole('group', { name: 'Filter by plan' });
  const thumb = plans.locator('.seg-thumb');
  const box = (name: RegExp) => plans.getByRole('button', { name }).boundingBox();
  const sameBox = async (name: RegExp) => {
    const [t, b] = [(await thumb.boundingBox())!, (await box(name))!];
    return Math.abs(t.x - b.x) < 1.5 && Math.abs(t.width - b.width) < 1.5;
  };
  await expect.poll(() => sameBox(/^All/)).toBe(true);
  await plans.getByRole('button', { name: /^Free/ }).click();
  // It travels (a transition on its transform), then rests exactly under the new segment.
  expect(await thumb.evaluate((e) => getComputedStyle(e).transitionProperty)).toContain('transform');
  await expect.poll(() => sameBox(/^Free/)).toBe(true);
  await expect(plans.getByRole('button', { name: /^Free/ })).toHaveAttribute('aria-pressed', 'true');
});

test('every tool shows the drawn add-file illustration, and it reacts to a dragged file', async ({
  page,
}) => {
  for (const path of ['/merge-pdf', '/compress-pdf', '/pdf-to-word', '/sign-pdf']) {
    await page.goto(path);
    await expect(page.getByRole('main').locator('.upload-zone .upload-glyph').first()).toBeVisible({
      timeout: 20000,
    });
  }
  const zone = page.getByRole('main').locator('.upload-zone').first();
  await zone.dispatchEvent('dragenter', {
    dataTransfer: await page.evaluateHandle(() => new DataTransfer()),
  });
  await expect(zone).toHaveAttribute('data-drag', 'true');
});

test('home: a second, mirrored flagship card for Scan to PDF, and the plans with the call to action', async ({
  page,
}) => {
  await page.goto('/');
  const scan = page.locator('.nh-flagship-scan');
  await expect(
    scan.getByRole('link', { name: 'Scan a document – Scan to PDF', exact: true }),
  ).toHaveAttribute('href', '/scan-to-pdf');
  // Mirrored: its picture comes first, the words after it (the editor's card is the other way round).
  const [stage, copy] = [
    (await scan.locator('.nh-stage').boundingBox())!,
    (await scan.locator('.nh-flagship-copy').boundingBox())!,
  ];
  expect(stage.x).toBeLessThan(copy.x);
  // The editor's card and the Maker's card under the scanner's have their words first.
  for (const slug of ['edit-pdf', 'resume-invoice-report-maker']) {
    const card = page.locator(`.nh-flagship[data-slug="${slug}"]`);
    expect((await card.locator('.nh-stage').boundingBox())!.x).toBeGreaterThan(
      (await card.locator('.nh-flagship-copy').boundingBox())!.x,
    );
  }
  const maker = page.locator('.nh-flagship-make');
  await expect(
    maker.getByRole('link', { name: 'Make a document – Resume, Invoice & Report Maker', exact: true }),
  ).toHaveAttribute('href', '/resume-invoice-report-maker');
  await maker.scrollIntoViewIfNeeded();
  await expect(maker).toHaveAttribute('data-play', '');
  await expect
    .poll(() => maker.locator('.nh-make-tag').evaluate((e) => getComputedStyle(e).opacity), { timeout: 8000 })
    .toBe('1');
  // Its demo plays when the card is in view and ends on the finished picture.
  await scan.scrollIntoViewIfNeeded();
  await expect(scan).toHaveAttribute('data-play', '');
  await expect
    .poll(() => scan.locator('.nh-scan-tag').evaluate((e) => getComputedStyle(e).opacity), { timeout: 8000 })
    .toBe('1');

  const pricing = page.locator('#pricing');
  await expect(pricing.getByRole('heading', { level: 3 })).toHaveCount(2);
  await expect(pricing.locator('.pr-card-pro .pr-price')).toContainText('$2.99');
  await expect(pricing.locator('.pr-card:not(.pr-card-pro) .pr-price')).toContainText('$0');
  await expect(pricing.getByRole('link', { name: 'Use Free Tools Now' })).toHaveAttribute('href', '/tools');
  await expect(pricing.getByRole('link', { name: /Get Started with PDF NOVA/ })).toHaveAttribute(
    'href',
    '/tools',
  );
});

test('home catalog: every category tab wears the number of tools it shows', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Filter tools' });
  for (const name of ['Popular tools', 'Convert', 'Sign & Forms', 'Intelligence']) {
    const tab = tabs.getByRole('tab', { name, exact: true });
    await tab.click();
    const count = Number(await tab.locator('.nh-tab-count').textContent());
    // Distinct tools: in the Popular view the Maker has a card of its own and one under the scanner's.
    await expect
      .poll(
        async () =>
          new Set(
            await page
              .locator('.nh-tool-card:visible')
              .evaluateAll((cards) => cards.map((c) => c.getAttribute('data-slug'))),
          ).size,
      )
      .toBe(count);
    await expect(tab).toHaveAttribute('title', `${count} tools`);
  }
});
