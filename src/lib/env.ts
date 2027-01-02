import 'server-only';

/**
 * Server-side environment variables. Read through this module so secrets are
 * never imported into client code (the `server-only` guard fails the build if
 * a Client Component imports it). See .env.example for documentation.
 * Variables that change which tools are offered are read at build time: list new ones in
 * BUILD_SETTINGS in compose.yml so the Docker build notices when they change.
 */
export interface ServerEnv {
  NODE_ENV: string;
  /** Git commit of this build, set by scripts/deploy.sh (shown by /api/health). */
  APP_REVISION?: string;
  // Document conversion
  GOTENBERG_URL?: string;
  CLOUDCONVERT_API_KEY?: string;
  /** Path to a LibreOffice `soffice` binary on this server (Office → PDF). */
  LIBREOFFICE_PATH?: string;
  // Certificate-based signing
  SIGNING_SERVICE_URL?: string;
  // AI
  ANTHROPIC_API_KEY?: string;
  AI_MODEL?: string;
  /** Used when ANTHROPIC_API_KEY is not set (src/services/ai/groq.ts). */
  GROQ_API_KEY?: string;
  GROQ_MODEL?: string;
  // Temporary file storage for cloud jobs
  TEMP_STORAGE_TTL_MINUTES?: string;
  // Plan applied to visitors without an account ("free" unless set).
  // Setting "pro" unlocks Pro-only cloud tools for everyone — use for staging/testing only.
  ANONYMOUS_PLAN?: string;
  // Requests per client IP per minute (0 = no limit); see src/services/api/rate-limit.ts.
  RATE_LIMIT_CONVERT_PER_MINUTE?: string;
  /** "off" turns the free plan's daily allowances off (end-to-end tests run many exports from one address). */
  FREE_DAILY_LIMITS?: string;
  RATE_LIMIT_AI_PER_MINUTE?: string;
  /** Requests per client IP per minute to /api/auth (sign-in, sign-up, …); see docs/ACCOUNTS.md. */
  RATE_LIMIT_AUTH_PER_MINUTE?: string;
  /** One-time bootstrap: this verified account becomes Super Admin while no Super Admin exists (docs/ADMIN_DASHBOARD_REPORT.md). */
  ADMIN_BOOTSTRAP_EMAIL?: string;
  // Accounts (docs/ACCOUNTS.md). Accounts are on when AUTH_SECRET is set.
  /** Signs and encrypts sessions and tokens. 32+ random characters; changing it signs everyone out. */
  AUTH_SECRET?: string;
  /** SQLite file for accounts and sessions (default ./data/auth.sqlite; /app/data/auth.sqlite in Docker). */
  AUTH_DB_PATH?: string;
  // Social sign-in: a provider's button appears only when its id and secret are both set.
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  MICROSOFT_CLIENT_ID?: string;
  MICROSOFT_CLIENT_SECRET?: string;
  FACEBOOK_CLIENT_ID?: string;
  FACEBOOK_CLIENT_SECRET?: string;
  /** Apple "Services ID". The secret is either APPLE_CLIENT_SECRET (a ready JWT) or generated from the key. */
  APPLE_CLIENT_ID?: string;
  APPLE_CLIENT_SECRET?: string;
  APPLE_TEAM_ID?: string;
  APPLE_KEY_ID?: string;
  /** Contents of the Apple .p8 key (a literal "
" is accepted for line breaks). */
  APPLE_PRIVATE_KEY?: string;
  // Cloud drives (docs/CLOUD_DRIVES.md): public browser identifiers, no secrets. A drive appears only when all of
  // its values are set; read at build time (static pages + CSP), so rebuild after changing them.
  GOOGLE_DRIVE_CLIENT_ID?: string;
  GOOGLE_PICKER_API_KEY?: string;
  GOOGLE_CLOUD_PROJECT_NUMBER?: string;
  DROPBOX_APP_KEY?: string;
  MICROSOFT_DRIVE_CLIENT_ID?: string;
  // Outgoing mail for verification and password-reset emails (all of HOST, FROM required).
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  SMTP_FROM?: string;
  /** Where new support tickets and customer replies are announced (docs/SUPPORT_TICKETS.md). Default: support admins. */
  SUPPORT_NOTIFY_EMAIL?: string;
  /** Optional public contact for enterprise enquiries (pricing page). */
  SALES_CONTACT_EMAIL?: string;
  /**
   * TEST ONLY: without SMTP, support emails are written as JSON files to this folder. Ignored unless the site's own
   * origin is localhost (a local build), so it can never take effect on the public site.
   */
  E2E_MAIL_OUTBOX?: string;
  // Billing and database (not wired yet)
  DATABASE_URL?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** Stripe Price ids (docs/BILLING.md): Pro monthly, Lifetime one-time, Enterprise monthly. */
  STRIPE_PRICE_PRO_MONTHLY?: string;
  STRIPE_PRICE_LIFETIME?: string;
  /** Pro yearly subscription and the one-time 7-day Pro pass (added 2026-12-12). */
  STRIPE_PRICE_PRO_ANNUAL?: string;
  STRIPE_PRICE_PASS_7DAY?: string;
  STRIPE_PRICE_ENTERPRISE_MONTHLY?: string;
  /** '1' turns on Stripe Tax in Checkout (needs Stripe Tax set up in the dashboard). */
  STRIPE_AUTOMATIC_TAX?: string;
  /**
   * Google AdSense publisher id, ca-pub-<16 digits> (docs/ADVERTISING.md). Public by design. Also read at build
   * time by next.config.ts (CSP), so rebuild after setting it. Ads stay off until the admin enables placements.
   */
  ADSENSE_PUBLISHER_ID?: string;
  /**
   * Cloudflare Turnstile bot check (docs/SECURITY.md). The site key is public (sent to the browser and read at
   * build time for the CSP); the secret key stays here. Both must be set, otherwise no check is shown or required.
   */
  TURNSTILE_SITE_KEY?: string;
  TURNSTILE_SECRET_KEY?: string;
}

function read(name: keyof ServerEnv): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : undefined;
}

export function getServerEnv(): ServerEnv {
  return {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    APP_REVISION: read('APP_REVISION'),
    GOTENBERG_URL: read('GOTENBERG_URL'),
    CLOUDCONVERT_API_KEY: read('CLOUDCONVERT_API_KEY'),
    LIBREOFFICE_PATH: read('LIBREOFFICE_PATH'),
    SIGNING_SERVICE_URL: read('SIGNING_SERVICE_URL'),
    ANTHROPIC_API_KEY: read('ANTHROPIC_API_KEY'),
    AI_MODEL: read('AI_MODEL'),
    GROQ_API_KEY: read('GROQ_API_KEY'),
    GROQ_MODEL: read('GROQ_MODEL'),
    TEMP_STORAGE_TTL_MINUTES: read('TEMP_STORAGE_TTL_MINUTES'),
    ANONYMOUS_PLAN: read('ANONYMOUS_PLAN'),
    RATE_LIMIT_CONVERT_PER_MINUTE: read('RATE_LIMIT_CONVERT_PER_MINUTE'),
    FREE_DAILY_LIMITS: read('FREE_DAILY_LIMITS'),
    RATE_LIMIT_AI_PER_MINUTE: read('RATE_LIMIT_AI_PER_MINUTE'),
    RATE_LIMIT_AUTH_PER_MINUTE: read('RATE_LIMIT_AUTH_PER_MINUTE'),
    ADMIN_BOOTSTRAP_EMAIL: read('ADMIN_BOOTSTRAP_EMAIL'),
    AUTH_SECRET: read('AUTH_SECRET'),
    AUTH_DB_PATH: read('AUTH_DB_PATH'),
    GOOGLE_CLIENT_ID: read('GOOGLE_CLIENT_ID'),
    GOOGLE_CLIENT_SECRET: read('GOOGLE_CLIENT_SECRET'),
    MICROSOFT_CLIENT_ID: read('MICROSOFT_CLIENT_ID'),
    MICROSOFT_CLIENT_SECRET: read('MICROSOFT_CLIENT_SECRET'),
    FACEBOOK_CLIENT_ID: read('FACEBOOK_CLIENT_ID'),
    FACEBOOK_CLIENT_SECRET: read('FACEBOOK_CLIENT_SECRET'),
    APPLE_CLIENT_ID: read('APPLE_CLIENT_ID'),
    APPLE_CLIENT_SECRET: read('APPLE_CLIENT_SECRET'),
    APPLE_TEAM_ID: read('APPLE_TEAM_ID'),
    APPLE_KEY_ID: read('APPLE_KEY_ID'),
    APPLE_PRIVATE_KEY: read('APPLE_PRIVATE_KEY'),
    GOOGLE_DRIVE_CLIENT_ID: read('GOOGLE_DRIVE_CLIENT_ID'),
    GOOGLE_PICKER_API_KEY: read('GOOGLE_PICKER_API_KEY'),
    GOOGLE_CLOUD_PROJECT_NUMBER: read('GOOGLE_CLOUD_PROJECT_NUMBER'),
    DROPBOX_APP_KEY: read('DROPBOX_APP_KEY'),
    MICROSOFT_DRIVE_CLIENT_ID: read('MICROSOFT_DRIVE_CLIENT_ID'),
    SMTP_HOST: read('SMTP_HOST'),
    SMTP_PORT: read('SMTP_PORT'),
    SMTP_USER: read('SMTP_USER'),
    SMTP_PASS: read('SMTP_PASS'),
    SMTP_FROM: read('SMTP_FROM'),
    SUPPORT_NOTIFY_EMAIL: read('SUPPORT_NOTIFY_EMAIL'),
    SALES_CONTACT_EMAIL: read('SALES_CONTACT_EMAIL'),
    E2E_MAIL_OUTBOX: read('E2E_MAIL_OUTBOX'),
    DATABASE_URL: read('DATABASE_URL'),
    STRIPE_SECRET_KEY: read('STRIPE_SECRET_KEY'),
    STRIPE_WEBHOOK_SECRET: read('STRIPE_WEBHOOK_SECRET'),
    STRIPE_PRICE_PRO_MONTHLY: read('STRIPE_PRICE_PRO_MONTHLY'),
    STRIPE_PRICE_LIFETIME: read('STRIPE_PRICE_LIFETIME'),
    STRIPE_PRICE_PRO_ANNUAL: read('STRIPE_PRICE_PRO_ANNUAL'),
    STRIPE_PRICE_PASS_7DAY: read('STRIPE_PRICE_PASS_7DAY'),
    STRIPE_PRICE_ENTERPRISE_MONTHLY: read('STRIPE_PRICE_ENTERPRISE_MONTHLY'),
    STRIPE_AUTOMATIC_TAX: read('STRIPE_AUTOMATIC_TAX'),
    ADSENSE_PUBLISHER_ID: read('ADSENSE_PUBLISHER_ID'),
    TURNSTILE_SITE_KEY: read('TURNSTILE_SITE_KEY'),
    TURNSTILE_SECRET_KEY: read('TURNSTILE_SECRET_KEY'),
  };
}
