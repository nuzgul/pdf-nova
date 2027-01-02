import { test, expect } from '@playwright/test';
import { makePdf } from './fixtures';

test('Stitch homepage keeps real workflows, filters, search and upload handoff', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Everything you need for PDFs. In one place.',
  );
  await expect(page.locator('#workflows')).toHaveCount(0);
  await expect(page.getByText(/Purposeful Pipelines/)).toHaveCount(0);
  await expect(page.getByRole('banner').getByRole('link', { name: 'Try Premium' })).toHaveAttribute(
    'href',
    '/pricing',
  );
  await expect(page.getByRole('link', { name: /Read our privacy approach/i })).toHaveAttribute(
    'href',
    '/privacy',
  );
  await expect(page.locator('.nh-tool-card:visible')).toHaveCount(9); // 8 tools + the maker's card under the scanner's
  const tabs = page.getByRole('tablist', { name: 'Filter tools' });
  await tabs.getByRole('tab', { name: 'Sign & Forms', exact: true }).click();
  await expect(page.locator('.nh-tool-card:visible')).toHaveCount(3);
  await expect(page.getByRole('link', { name: 'Open PDF Form Builder', exact: true })).toBeVisible();
  await tabs.getByRole('tab', { name: 'Intelligence', exact: true }).click();
  await expect(page.getByRole('link', { name: 'Open Compare PDF', exact: true })).toBeVisible();
  await expect(page.locator('[data-catalog-group=ai]')).toContainText('Not available yet');
  // Ctrl+K puts the cursor in the header search field; the matches are listed under it.
  await page.keyboard.press('Control+k');
  const search = page.getByRole('banner').getByRole('combobox', { name: 'Search tools' });
  await expect(search).toBeFocused();
  await search.fill('merge');
  await expect(page.getByRole('option', { name: /Merge PDF/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('option')).toHaveCount(0);
  await expect(search).toHaveValue('merge');
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  const dropCard = page.locator('[data-upload-variant]');
  await expect(dropCard).toHaveAttribute('data-ready', 'false');
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'homepage.pdf', mimeType: 'application/pdf', buffer: await makePdf(2) });
  // The illustration's tick is driven by the real selection.
  await expect(dropCard).toHaveAttribute('data-ready', 'true');
  await page.getByRole('button', { name: 'Edit PDF Text', exact: true }).click();
  await expect(page).toHaveURL(/\/edit-pdf$/);
  await expect(page.getByRole('button', { name: 'Close Document: homepage.pdf' })).toBeVisible();
  await expect(page.getByRole('application', { name: 'Page 1 editing surface' })).toBeVisible();
});

test('homepage links resolve, SEO remains server-rendered, and layout fits desktop and phone', async ({
  page,
  request,
}) => {
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await expect
      .poll(() => page.evaluate(() => document.documentElement.scrollWidth - innerWidth))
      .toBeLessThanOrEqual(0);
    await expect(page.locator('.nh-tool-card:visible')).toHaveCount(9); // 8 tools + the maker's card under the scanner's
  }
  const paths = await page
    .locator('.nova-home a[href]')
    .evaluateAll((links) =>
      [...new Set(links.map((a) => a.getAttribute('href')!))].filter((h) => h.startsWith('/')),
    );
  for (const path of paths) expect((await request.get(path.split('#')[0])).status(), path).toBe(200);
  const html = await (await request.get('/')).text();
  expect(html).toContain('Everything you need for PDFs.');
  expect(html).toContain('application/ld+json');
  expect(html).not.toMatch(/ISO 32000-2 Certified|0\.82ms|64 precision instruments|PAdES LTV Signed/);
  await page.getByRole('button', { name: 'Open menu', exact: true }).click();
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Close menu' }).click();
});

test('header search: synonyms, accents and keyboard; the dashboard lives in the account menu', async ({
  page,
}) => {
  await page.goto('/fr');
  const banner = page.getByRole('banner');
  // The dashboard is no longer a header link: it is in the account menu (and in the footer).
  await expect(banner.getByRole('link', { name: 'Tableau de bord' })).toHaveCount(0);
  const search = banner.getByRole('combobox', { name: 'Rechercher un outil' });
  await expect(search).toHaveAttribute('placeholder', 'Rechercher un outil PDF…');
  // "/" puts the cursor in the field; the popular tools are suggested before anything is typed.
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await expect(page.getByRole('option', { name: /Fusionner des PDF/ })).toBeVisible();
  // An English name, a word without its accent that is in no tool name, and nonsense.
  await search.fill('compress');
  await expect(page.getByRole('option').first()).toContainText('Compresser un PDF');
  await search.fill('alleger');
  await expect(page.getByRole('option').first()).toContainText('Compresser un PDF');
  await search.fill('zzzz');
  await expect(banner.getByRole('status')).toContainText('Aucun outil ne correspond à');
  await search.fill('fusionner');
  await expect(page.getByRole('option').first()).toContainText('Fusionner des PDF');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/fr\/merge-pdf$/);

  await page.goto('/');
  await page.getByRole('banner').getByRole('button', { name: 'Account menu' }).click();
  await expect(page.getByRole('menuitem', { name: 'Dashboard' })).toHaveAttribute('href', '/dashboard');
});

test('catalog tabs: arrow keys, "view all" and counts from the registry; phones get the finder dialog', async ({
  page,
}) => {
  await page.goto('/');
  const tabs = page.getByRole('tablist', { name: 'Filter tools' });
  const popular = tabs.getByRole('tab', { name: 'Popular tools' });
  await expect(popular).toHaveAttribute('aria-selected', 'true');
  // Every tab wears the number of tools it shows (owner, 2026-11-21); its name stays the plain label.
  await expect(tabs.locator('[role=tab] .nh-tab-count')).toHaveCount(await tabs.getByRole('tab').count());
  await popular.focus();
  await page.keyboard.press('ArrowRight');
  const edit = tabs.getByRole('tab', { name: 'Edit & Markup' });
  await expect(edit).toHaveAttribute('aria-selected', 'true');
  await expect(edit).toBeFocused();
  const cards = page.locator('.nh-tool-card:visible');
  await expect(page.locator('[data-catalog-group=edit] .nh-group-count')).toHaveText(
    `${await cards.count()} tools`,
  );
  await page.keyboard.press('Home');
  await expect(popular).toHaveAttribute('aria-selected', 'true');
  // "View all" in a category heading opens that category.
  await page.locator('[data-catalog-group=convert] .nh-group-all').click();
  await expect(tabs.getByRole('tab', { name: 'Convert', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.locator('[data-catalog-group=convert] .nh-group-count')).toHaveText(
    `${await cards.count()} tools`,
  );
  await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', 'catalog-tab-convert');

  // Phone: the tab row scrolls sideways without a scrollbar, its arrow moves it; search is the finder dialog.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const viewport = page.locator('.nh-tabs-viewport');
  await expect(viewport).toHaveCSS('scrollbar-width', 'none');
  const next = page.getByRole('button', { name: 'More categories' });
  await expect(next).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Previous categories' })).toBeDisabled();
  await next.click();
  await expect.poll(() => viewport.evaluate((el) => el.scrollLeft)).toBeGreaterThan(40);
  await expect(page.getByRole('button', { name: 'Previous categories' })).toBeEnabled();
  await page.getByRole('banner').getByRole('button', { name: 'Search tools' }).click();
  const finder = page.getByRole('dialog', { name: 'Find a tool' });
  await finder.getByRole('combobox').fill('shrink');
  await expect(finder.getByRole('option').first()).toContainText('Compress PDF');
});

test('the drop card reacts to a dragged file and the theme switch works with reduced motion', async ({
  page,
}) => {
  await page.goto('/');
  const card = page.locator('[data-upload-variant]');
  await expect(card.locator('svg.upload-glyph')).toBeVisible();
  await expect(card).toHaveAttribute('data-drag', 'false');
  const dataTransfer = await page.evaluateHandle(() => new DataTransfer());
  await card.dispatchEvent('dragenter', { dataTransfer });
  await expect(card).toHaveAttribute('data-drag', 'true');
  await card.dispatchEvent('drop', { dataTransfer });
  await expect(card).toHaveAttribute('data-drag', 'false');

  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.reload();
  await page.getByRole('banner').getByRole('button', { name: 'Switch light or dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
