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

test('workspace shell: named icon rail with a tooltip, floating blurred top bar, the toggle hides the rail', async ({
  page,
}) => {
  await page.goto('/dashboard');
  const rail = page.getByRole('complementary', { name: 'Workspace', exact: true });
  await expect(rail.getByRole('link', { name: 'Home', exact: true })).toHaveAttribute('aria-current', 'page');
  const tools = rail.getByRole('link', { name: 'PDF Tools', exact: true });
  const box = (await tools.boundingBox())!;
  expect(Math.round(box.width)).toBe(44);
  expect(Math.round(box.height)).toBe(44);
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

  await tools.click();
  await expect(page).toHaveURL(/\/tools$/);
  await page.getByRole('button', { name: 'Hide sidebar', exact: true }).click();
  await expect(rail).toBeHidden();
  await expect(bar.getByRole('link', { name: 'PDF NOVA home', exact: true })).toBeVisible();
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

test('home catalog: every category tab wears the number of tools it shows', async ({ page }) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Filter tools' });
  for (const name of ['Popular tools', 'Convert', 'Sign & Forms', 'Intelligence']) {
    const tab = tabs.getByRole('tab', { name, exact: true });
    await tab.click();
    const count = Number(await tab.locator('.nh-tab-count').textContent());
    await expect(page.locator('.nh-tool-card:visible')).toHaveCount(count);
    await expect(tab).toHaveAttribute('title', `${count} tools`);
  }
});
