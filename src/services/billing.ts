import 'server-only';

/**
 * Billing provider status. Checkout, customer portal and webhooks are not
 * implemented yet (see docs/BACKEND_REQUIRED.md); until then the UI shows an
 * honest "not available yet" state instead of a fake checkout.
 */
export function isBillingConfigured(): boolean {
  // Credentials alone cannot enable a checkout route that has not been built.
  return false;
}

/** Optional public contact for enterprise enquiries (SALES_CONTACT_EMAIL). */
export function salesContactEmail(): string | undefined {
  const value = process.env.SALES_CONTACT_EMAIL?.trim();
  return value && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value) ? value : undefined;
}
