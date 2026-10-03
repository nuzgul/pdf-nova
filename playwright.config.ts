import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT || 3100);

/**
 * End-to-end tests run against a production build (`npm run build` first).
 * Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a preinstalled Chromium
 * (e.g. in CI images); otherwise run `npx playwright install chromium`.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined },
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
      testIgnore: /.*\.mobile\.spec\.ts/,
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /.*\.mobile\.spec\.ts/ },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    // A build with NEXT_PUBLIC_BASE_PATH (see base-path.spec.ts) answers 404 at the domain root.
    url: `http://localhost:${PORT}${process.env.NEXT_PUBLIC_BASE_PATH?.trim().replace(/\/+$/, '') ?? ''}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Every test calls the API from the same loopback address; api.spec.ts checks the per-IP limit
    // with addresses of its own, so lift the shared one above what a full run with Gotenberg sends.
    env: { RATE_LIMIT_CONVERT_PER_MINUTE: process.env.RATE_LIMIT_CONVERT_PER_MINUTE ?? '30' },
  },
});
