import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
  // 5 s (the default) failed sign-in, 2FA and first-file steps when the PC was busy (password hashing, cold chunks).
  expect: { timeout: 10_000 },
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
    env: {
      RATE_LIMIT_CONVERT_PER_MINUTE: process.env.RATE_LIMIT_CONVERT_PER_MINUTE ?? '30',
      // Editor specs download many edits from one address; free-limit.spec sets its own server.
      FREE_DAILY_LIMITS: process.env.FREE_DAILY_LIMITS ?? 'off',
      // Accounts (tests/e2e/account.spec.ts): a throwaway secret and database that exist only for the test run.
      AUTH_SECRET: process.env.AUTH_SECRET ?? 'e2e-only-secret-0123456789abcdefghijklmnop',
      AUTH_DB_PATH: process.env.AUTH_DB_PATH ?? join(tmpdir(), `pdfnova-e2e-auth-${PORT}.sqlite`),
      // Every test shares one loopback address; sign-in and sign-up attempts must not trip the per-IP caps.
      RATE_LIMIT_AUTH_PER_MINUTE: process.env.RATE_LIMIT_AUTH_PER_MINUTE ?? '0',
      // Support emails are written here as JSON (no SMTP in the tests; honoured for localhost sites only), so
      // support.spec.ts can open the guest's private link. See docs/SUPPORT_TICKETS.md.
      E2E_MAIL_OUTBOX: process.env.E2E_MAIL_OUTBOX ?? join(tmpdir(), `pdfnova-e2e-mail-${PORT}`),
    },
  },
});
