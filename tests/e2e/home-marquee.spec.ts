import { expect, test } from '@playwright/test';

const offset = (el: Element) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;

test('the homepage tool strip glides left to right, loops, and pauses for the reader', async ({ page }) => {
  await page.goto('/');
  const strip = page.getByRole('navigation', { name: /^All \d+ tools$/ });
  const count = Number((await strip.getAttribute('aria-label'))!.match(/\d+/)![0]);
  // Every tool once for assistive tech and the keyboard; the looping copy is hidden.
  await expect(strip.getByRole('link')).toHaveCount(count);
  await expect(strip.locator('ul[aria-hidden="true"] a[tabindex="-1"]')).toHaveCount(count);

  const track = strip.locator('.tool-marquee-track');
  expect(await track.evaluate((el) => getComputedStyle(el).animationName)).toBe('tool-marquee');
  const width = await track.evaluate((el) => el.scrollWidth);
  const a = await track.evaluate(offset);
  await page.waitForTimeout(600);
  const b = await track.evaluate(offset);
  expect(b).toBeGreaterThan(a); // moving right
  expect(a).toBeLessThanOrEqual(0);
  // Within one copy: the loop point is seamless. (scrollWidth is a whole number, the offset is not: 1 px of slack.)
  expect(a).toBeGreaterThanOrEqual(-width / 2 - 1);

  await strip.hover();
  expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
  await page.mouse.move(0, 0);
  await strip.getByRole('link').first().focus();
  expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
});

test('the tool strip stays still and scrollable with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const strip = page.getByRole('navigation', { name: /^All \d+ tools$/ });
  const track = strip.locator('.tool-marquee-track');
  expect(await track.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await expect(strip.locator('ul[aria-hidden="true"]')).toBeHidden();
  expect(await strip.evaluate((el) => getComputedStyle(el).overflowX)).toBe('auto');
  // No horizontal page scroll from the strip.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the "Explore all tools" button animates, and holds still with reduced motion', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('link', { name: /^Explore all \d+ tools$/ });
  await expect(button).toHaveAttribute('href', '/tools');
  // Animations on the button, its border light (::before) and the arrow.
  const running = () =>
    button.evaluate((el) =>
      el
        .getAnimations({ subtree: true })
        .filter((a) => a.playState === 'running')
        .map((a) => (a as CSSAnimation).animationName)
        .sort(),
    );
  expect(await running()).toEqual(['explore-cta-nudge', 'explore-cta-orbit']);
  // The border light really moves.
  const angle = () => button.evaluate((el) => getComputedStyle(el, '::before').transform);
  const first = await angle();
  await page.waitForTimeout(400);
  expect(await angle()).not.toBe(first);
  // The spinning light never widens the page.
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await running()).toEqual([]);
});
