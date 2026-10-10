import { expect, test } from '@playwright/test';

test.describe('Light / dark theme', () => {
  test.describe('with a dark system setting', () => {
    test.use({ colorScheme: 'dark' });
    test('follows the system until the visitor picks a theme', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });
  });

  test('the switch changes the theme, swaps the logo and is remembered', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');
    const header = page.getByRole('banner');
    await expect(header.locator('img[src$="logo-light.webp"]')).toBeVisible();

    await header.getByRole('button', { name: 'Switch light or dark theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(header.locator('img[src$="logo-light.webp"]')).toBeHidden();
    const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(background).toBe('rgb(19, 18, 21)');

    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
