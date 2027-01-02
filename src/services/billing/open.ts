import 'server-only';
import { billingMode, isBillingConfigured } from './index';

/**
 * Whether visitors may buy: billing fully configured AND live Stripe keys. With test keys (sandbox) checkout is
 * open to active admin members only — enforced in /api/billing/checkout — so nobody can obtain a paid plan with
 * a Stripe test card on the real site. Public pages show buy buttons only when this is true.
 */
export function isCheckoutOpen(): boolean {
  return isBillingConfigured() && billingMode() === 'live';
}
