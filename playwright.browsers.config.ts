import { defineConfig, devices } from '@playwright/test';
import base from './playwright.config';

/**
 * The Edit Text cursor specs in Firefox and WebKit (Safari's engine), desktop and an iPhone profile:
 * `npx playwright test -c playwright.browsers.config.ts` (browsers: `npx playwright install firefox webkit`).
 *
 * WebKit needs an https site: the pages' `upgrade-insecure-requests` makes it ask the local http server for https.
 * Set `E2E_BASE_URL` to an https address of the build (a local TLS proxy, or the live site, where the visits are
 * kept out of the statistics).
 */
const site = process.env.E2E_BASE_URL;
const desktop = { viewport: { width: 1440, height: 900 } };
export default defineConfig({
  ...base,
  ...(site && { webServer: undefined }),
  use: {
    ...base.use,
    ...(site && {
      baseURL: site,
      ignoreHTTPSErrors: /\/\/localhost[:/]/.test(site),
      storageState: {
        cookies: [],
        origins: [
          {
            origin: new URL(site).origin,
            localStorage: [{ name: 'pdfnova:analytics-excluded', value: '1' }],
          },
        ],
      },
    }),
  },
  projects: [
    // Chromium is the default config's browser: here for a run against another address.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], ...desktop },
      testMatch: /editor-caret\.spec\.ts/,
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], ...desktop },
      testMatch: /editor-caret\.spec\.ts/,
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], ...desktop },
      testMatch: /editor-caret\.spec\.ts/,
    },
    { name: 'iphone', use: { ...devices['iPhone 14'] }, testMatch: /editor-caret\.mobile\.spec\.ts/ },
  ],
});
