import 'server-only';
import { getMigrations } from 'better-auth/db/migration';
import { BASE_PATH } from '@/config/base-path';
import { siteConfig } from '@/config/site';
import { getServerEnv } from '@/lib/env';
import { betterAuth } from 'better-auth';
import type { DatabaseSync } from 'node:sqlite';
import { type Auth, buildAuthOptions } from './auth';
import { type AuthSettings, type AuthStatus, publicAuthInfo, resolveAuthSettings } from './config';
import { openAuthDatabase } from './database';
import { type SendMail, createSmtpSender } from './mailer';

/** Whether accounts are on in this deployment, and why not. Cheap; reads environment variables only. */
export function getAuthStatus(): AuthStatus {
  return resolveAuthSettings(getServerEnv(), { url: siteConfig.url, basePath: BASE_PATH });
}

/** Booleans and provider ids for pages and /api/health. Never contains secrets. */
export function getPublicAuthInfo() {
  return publicAuthInfo(getAuthStatus());
}

/**
 * Applies Better Auth's schema to the database and only then creates the instance (which validates the
 * schema). Safe to run on every start: it only creates what is missing, and refuses (rather than
 * guesses) when a change could lose data.
 */
export async function createMigratedAuth(
  settings: AuthSettings,
  db: DatabaseSync,
  send?: SendMail,
): Promise<Auth> {
  const options = buildAuthOptions(settings, db, send);
  await (await getMigrations(options)).runMigrations();
  return betterAuth(options);
}

// One instance per process, shared by the route handlers and Server Components (which Next may load
// as separate module copies, hence globalThis).
const globalState = globalThis as typeof globalThis & { __pdfNovaAuth?: Promise<Auth | null> };

async function create(): Promise<Auth | null> {
  const status = getAuthStatus();
  if (!status.configured) {
    console.warn(
      `[auth] accounts are off: ${status.reason === 'weak-secret' ? 'AUTH_SECRET is shorter than 32 characters' : 'AUTH_SECRET is not set'}`,
    );
    return null;
  }
  const { settings } = status;
  return createMigratedAuth(
    settings,
    openAuthDatabase(settings.dbPath),
    settings.smtp && createSmtpSender(settings.smtp),
  );
}

/** The shared Better Auth instance (created and migrated on first use), or null when accounts are off. */
export function getAuth(): Promise<Auth | null> {
  if (!globalState.__pdfNovaAuth) {
    const pending = create();
    // A failed start (e.g. the volume is not writable) must be retried by the next request, not cached.
    pending.catch((error: unknown) => {
      console.error(`[auth] could not start: ${error instanceof Error ? error.message : typeof error}`);
      if (globalState.__pdfNovaAuth === pending) globalState.__pdfNovaAuth = undefined;
    });
    globalState.__pdfNovaAuth = pending;
  }
  return globalState.__pdfNovaAuth;
}
