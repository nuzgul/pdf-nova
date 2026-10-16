import { withBasePath } from '@/config/base-path';
import { renderError, type ErrorParams } from '@/i18n/errors';

/** The billing error texts a page sends to its buttons (`errors.api.*` in the page language, see billingErrorTexts). */
export type BillingErrorTexts = { billingUnavailable: string } & Record<string, unknown>;

class BillingError extends Error {
  constructor(
    readonly status: number,
    readonly key?: string,
    message = '',
    readonly params?: ErrorParams,
  ) {
    super(message);
  }
}

/** POST to an /api/billing route (same origin, JSON). Throws a BillingError on any failure. */
export async function billingPost<T>(path: string, data: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(withBasePath(path), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(data),
      credentials: 'same-origin',
      cache: 'no-store',
    });
  } catch {
    throw new BillingError(0);
  }
  const body = (await response.json().catch(() => null)) as
    (T & { error?: { key?: string; message?: string; params?: ErrorParams } }) | null;
  if (!response.ok || !body)
    throw new BillingError(response.status, body?.error?.key, body?.error?.message, body?.error?.params);
  return body;
}

export const isUnauthorized = (error: unknown) => error instanceof BillingError && error.status === 401;

/** The text of a billing API error in the page language; "the payment service is not responding" otherwise. */
export function billingErrorText(error: unknown, texts: BillingErrorTexts, locale: string): string {
  const e = error instanceof BillingError ? error : new BillingError(0);
  return (
    (e.key && renderError({ api: texts }, e.key, e.params, locale)) || e.message || texts.billingUnavailable
  );
}
