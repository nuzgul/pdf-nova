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
  // Document conversion
  GOTENBERG_URL?: string;
  CLOUDCONVERT_API_KEY?: string;
  /** Path to a LibreOffice `soffice` binary on this server (Office → PDF). */
  LIBREOFFICE_PATH?: string;
  // OCR / encryption / repair worker (qpdf, ocrmypdf, …)
  PROCESSING_SERVICE_URL?: string;
  PROCESSING_SERVICE_TOKEN?: string;
  // Certificate-based signing
  SIGNING_SERVICE_URL?: string;
  // AI
  ANTHROPIC_API_KEY?: string;
  AI_MODEL?: string;
  // Temporary file storage for cloud jobs
  TEMP_STORAGE_TTL_MINUTES?: string;
  // Plan applied to visitors without an account until auth exists ("free" unless set).
  // Setting "pro" unlocks Pro-only cloud tools for everyone — use for staging/testing only.
  ANONYMOUS_PLAN?: string;
  // Requests per client IP per minute (0 = no limit); see src/services/api/rate-limit.ts.
  RATE_LIMIT_CONVERT_PER_MINUTE?: string;
  RATE_LIMIT_AI_PER_MINUTE?: string;
  // Accounts, billing, database (not wired yet)
  DATABASE_URL?: string;
  AUTH_SECRET?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
}

function read(name: keyof ServerEnv): string | undefined {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : undefined;
}

export function getServerEnv(): ServerEnv {
  return {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    GOTENBERG_URL: read('GOTENBERG_URL'),
    CLOUDCONVERT_API_KEY: read('CLOUDCONVERT_API_KEY'),
    LIBREOFFICE_PATH: read('LIBREOFFICE_PATH'),
    PROCESSING_SERVICE_URL: read('PROCESSING_SERVICE_URL'),
    PROCESSING_SERVICE_TOKEN: read('PROCESSING_SERVICE_TOKEN'),
    SIGNING_SERVICE_URL: read('SIGNING_SERVICE_URL'),
    ANTHROPIC_API_KEY: read('ANTHROPIC_API_KEY'),
    AI_MODEL: read('AI_MODEL'),
    TEMP_STORAGE_TTL_MINUTES: read('TEMP_STORAGE_TTL_MINUTES'),
    ANONYMOUS_PLAN: read('ANONYMOUS_PLAN'),
    RATE_LIMIT_CONVERT_PER_MINUTE: read('RATE_LIMIT_CONVERT_PER_MINUTE'),
    RATE_LIMIT_AI_PER_MINUTE: read('RATE_LIMIT_AI_PER_MINUTE'),
    DATABASE_URL: read('DATABASE_URL'),
    AUTH_SECRET: read('AUTH_SECRET'),
    STRIPE_SECRET_KEY: read('STRIPE_SECRET_KEY'),
    STRIPE_WEBHOOK_SECRET: read('STRIPE_WEBHOOK_SECRET'),
  };
}
