import 'server-only';
import type { Locale } from '@/i18n/config';
import { getWorkspaceText } from '@/i18n/server';
import type { BillingErrorTexts } from './billing-client';

/** The errors the /api/billing routes can answer with. */
const KEYS = [
  'billingNotConfigured',
  'billingUnavailable',
  'signInToBuy',
  'verifyEmailToBuy',
  'alreadySubscribed',
  'noBillingAccount',
  'checkoutNotFound',
  'accountsNotConfigured',
  'expectedJson',
  'foreignOrigin',
  'rateLimited',
] as const;

/** Just those error texts in `locale`, for the billing buttons (instead of the whole errors namespace). */
export async function billingErrorTexts(locale: Locale): Promise<BillingErrorTexts> {
  const api = (await getWorkspaceText(locale, 'errors')).api;
  return {
    ...Object.fromEntries(KEYS.map((key) => [key, api[key]])),
    billingUnavailable: api.billingUnavailable,
  };
}
