import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { absoluteUrl } from '@/config/site';
import { getAuthStatus } from '@/services/auth/instance';
import { createSmtpSender, layout, type Mail } from '@/services/auth/mailer';
import { formatAmount, PRODUCTS } from './catalog';
import { billingEnv, getStripe } from './index';
import type { BillingDeps, BillingNotice } from './sync';

/**
 * Billing emails for what Stripe does not already send (Stripe sends receipts and invoices itself when that is
 * turned on in the Stripe dashboard): access activated, renewal failed, cancellation, refund, Lifetime purchase.
 * Never throws; sent without waiting so the webhook answers Stripe quickly.
 */
function mailFor(notice: BillingNotice, to: string): Mail {
  const account = absoluteUrl('/account#billing');
  const name = (key: keyof typeof PRODUCTS) =>
    key === 'enterprise-monthly'
      ? 'PDF NOVA Enterprise'
      : key === 'lifetime'
        ? 'PDF NOVA Pro Lifetime'
        : 'PDF NOVA Pro';
  const footer =
    'Payments are processed by Stripe. Questions about a charge: reply to the support address below.';
  switch (notice.type) {
    case 'subscription-started':
      return {
        to,
        subject: `${name(notice.product)} is active`,
        ...layout(
          `${name(notice.product)} is active`,
          'Thank you! Your payment was confirmed by Stripe and your account now has the paid features. Your receipt comes from Stripe.',
          'Open your account',
          account,
          footer,
        ),
      };
    case 'lifetime-paid':
      return {
        to,
        subject: 'PDF NOVA Pro Lifetime is yours',
        ...layout(
          'PDF NOVA Pro Lifetime is yours',
          `Thank you! Stripe confirmed your one-time payment of ${formatAmount(notice.amount, notice.currency)}. Pro features stay on your account with no renewals.`,
          notice.receiptUrl ? 'View receipt' : 'Open your account',
          notice.receiptUrl ?? account,
          footer,
        ),
      };
    case 'subscription-canceling':
      return {
        to,
        subject: `${name(notice.product)} will not renew`,
        ...layout(
          `${name(notice.product)} will not renew`,
          'Your subscription is cancelled at the end of the current billing period. You keep the paid features until then and will not be charged again. You can resume it from your account before it ends.',
          'Manage billing',
          account,
          footer,
        ),
      };
    case 'subscription-ended':
      return {
        to,
        subject: `${name(notice.product)} has ended`,
        ...layout(
          `${name(notice.product)} has ended`,
          'Your subscription has ended and your account is back on the Free plan. Your account and free tools stay available.',
          'See plans',
          absoluteUrl('/pricing'),
          footer,
        ),
      };
    case 'payment-failed':
      return {
        to,
        subject: 'Your PDF NOVA payment did not go through',
        ...layout(
          'Your payment did not go through',
          `Stripe could not charge ${formatAmount(notice.amount, notice.currency)} for ${name(notice.product)}. Stripe will retry automatically; please update your payment method to keep your plan.`,
          'Update payment method',
          account,
          footer,
        ),
      };
    case 'refunded':
      return {
        to,
        subject: 'Your PDF NOVA refund',
        ...layout(
          'Refund issued',
          `A refund of ${formatAmount(notice.amount, notice.currency)} for ${name(notice.product)} was issued through Stripe. It usually reaches your card within 5–10 business days.`,
          'Open your account',
          account,
          footer,
        ),
      };
  }
}

export function sendBillingNotice(db: DatabaseSync, notice: BillingNotice): void {
  const status = getAuthStatus();
  const smtp = status.configured ? status.settings.smtp : undefined;
  if (!smtp) return;
  const row = db.prepare('SELECT email FROM user WHERE id = ?').get(notice.userId) as
    { email: string } | undefined;
  if (!row) return;
  void createSmtpSender(smtp)(mailFor(notice, row.email));
}

/** Dependencies for sync.ts in the running app (null when billing is not configured). */
export function billingDeps(db: DatabaseSync): BillingDeps | null {
  const stripe = getStripe();
  if (!stripe) return null;
  return { db, stripe, prices: billingEnv().prices, notify: (notice) => sendBillingNotice(db, notice) };
}
