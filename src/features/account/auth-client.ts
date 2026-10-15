import { createAuthClient } from 'better-auth/client';
import { twoFactorClient } from 'better-auth/client/plugins';
import { BASE_PATH, withBasePath } from '@/config/base-path';
import type { ErrorParams } from '@/i18n/errors';
import { AccountApiError } from './error-messages';

/**
 * Browser client for /api/auth. Created on first use (it needs window.location) and pointed at
 * `${BASE_PATH}/api/auth`, so it works at the domain root locally and under /pdf-nova in production.
 * Only the account pages and forms import it; the header menu uses plain fetch to stay light.
 */
let client: ReturnType<typeof create> | undefined;

function create() {
  return createAuthClient({
    baseURL: window.location.origin,
    basePath: `${BASE_PATH}/api/auth`,
    // Two-factor: set up, check a code, backup codes. It does not redirect by itself: the sign-in form shows the second step.
    plugins: [twoFactorClient()],
  });
}

export function authClient() {
  return (client ??= create());
}

/**
 * JSON helper for our own /api/account/* routes. Throws an AccountApiError: the server's English message plus its
 * `key` (a message of the `errors` namespace) and its `params`, shown with `useAccountForms().apiError`.
 */
export async function accountFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(withBasePath(path), {
    ...init,
    headers: { 'content-type': 'application/json', ...init?.headers },
    credentials: 'same-origin',
  });
  const body = (await response.json().catch(() => null)) as {
    error?: { code?: string; message?: string; key?: string; params?: Record<string, unknown> };
  } | null;
  if (!response.ok) {
    const failure = body?.error;
    const params: ErrorParams = {};
    for (const [name, value] of Object.entries(failure?.params ?? {}))
      if (typeof value === 'string' || typeof value === 'number') params[name] = value;
    throw new AccountApiError(
      failure?.message ?? 'Something went wrong. Please try again.',
      failure?.key ?? (failure ? undefined : 'api.internal'),
      params,
      failure?.code,
    );
  }
  return body as T;
}
