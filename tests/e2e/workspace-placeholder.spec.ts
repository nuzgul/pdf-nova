import { expect, test, type Page } from '@playwright/test';

/**
 * The loading placeholder of a tool workspace reserves the workspace's own height
 * (src/features/tools/workspace-heights.ts), so the page does not shift when the lazy chunk loads.
 * CPU is slowed down 4× so the placeholder is on screen long enough to be measured, as in Lighthouse.
 */
const ROUTES = ['/merge-pdf', '/pdf-editor', '/compress-pdf', '/ocr-pdf', '/fr/merge-pdf'];
const WIDTHS = [375, 1440];

async function layoutShift(page: Page): Promise<number> {
  return page.evaluate(() => {
    const entries = (window as unknown as { __shifts: { value: number; startTime: number }[] }).__shifts;
    // Lighthouse's CLS: the largest session window (shifts < 1 s apart, window < 5 s).
    let max = 0;
    let current = 0;
    let start = 0;
    let last = -Infinity;
    for (const e of entries) {
      if (e.startTime - last > 1000 || e.startTime - start > 5000) {
        current = 0;
        start = e.startTime;
      }
      current += e.value;
      last = e.startTime;
      max = Math.max(max, current);
    }
    return max;
  });
}

for (const width of WIDTHS) {
  for (const route of ROUTES) {
    test(`no layout shift when the workspace loads: ${route} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: width < 768 ? 812 : 900 });
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.addInitScript(() => {
        const shifts: { value: number; startTime: number }[] = [];
        (window as unknown as { __shifts: typeof shifts }).__shifts = shifts;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & {
            value: number;
            hadRecentInput: boolean;
          })[])
            if (!entry.hadRecentInput) shifts.push({ value: entry.value, startTime: entry.startTime });
        }).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(route);
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 30_000 });
      await page.waitForTimeout(1500);
      const section = page.locator('section[style*="--ws-h"]');
      const reserved = await section.evaluate(
        (el, lg) => getComputedStyle(el).getPropertyValue(lg ? '--ws-h-lg' : '--ws-h'),
        width >= 1024,
      );
      const height = Math.round((await section.boundingBox())!.height);
      console.log(`${route} @${width}: workspace ${height}px, reserved ${reserved}`);
      expect(await layoutShift(page)).toBeLessThan(0.02);
    });
  }
}
