import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { absoluteUrl } from '@/config/site';
import { localizePath } from '@/i18n/config';
import { formatNumber } from '@/i18n/intl';
import { getAuthStatus } from '@/services/auth/instance';
import { mailLocale } from '@/services/auth/mail-locale';
import { createSmtpSender, fill, layout, mailText, type Mail, type MailText } from '@/services/auth/mailer';
import { PRODUCTS } from './catalog';
import { billingEnv, getStripe } from './index';
import type { BillingDeps, BillingNotice } from './sync';

/**
 * Billing emails for what Stripe does not already send (Stripe sends receipts and invoices itself when that is
 * turned on in the Stripe dashboard): access activated, renewal failed, cancellation, refund, Lifetime purchase.
 * In the account's language (`user.locale`, else English). Never throws; sent without waiting so the webhook
 * answers Stripe quickly.
 */
export function billingMail(text: MailText, notice: BillingNotice, to: string): Mail {
  const { locale, t } = text;
  const b = t.billing;
  const link = (path: string) => absoluteUrl(localizePath(locale, path));
  const account = link('/account#billing');
  const product = (key: keyof typeof PRODUCTS) =>
    key === 'enterprise-monthly'
      ? 'PDF NOVA Enterprise'
      : key === 'lifetime'
        ? 'PDF NOVA Pro Lifetime'
        : key === 'pass-7day'
          ? 'PDF NOVA Pro 7-day pass'
          : 'PDF NOVA Pro';
  const amount = (cents: number, currency: string) =>
    formatNumber(locale, cents / 100, { style: 'currency', currency: currency.toUpperCase() });
  const mail = (subject: string, heading: string, body: string, action: string, url: string): Mail => ({
    to,
    subject,
    ...layout(text, heading, body, action, url, b.footer),
  });
  switch (notice.type) {
    case 'subscription-started': {
      const subject = fill(b.started.subject, { product: product(notice.product) });
      return mail(subject, subject, b.started.body, b.openAccount, account);
    }
    case 'lifetime-paid':
      return mail(
        b.lifetime.subject,
        b.lifetime.subject,
        fill(b.lifetime.body, { amount: amount(notice.amount, notice.currency) }),
        notice.receiptUrl ? b.lifetime.receipt : b.openAccount,
        notice.receiptUrl ?? account,
      );
    case 'subscription-canceling': {
      const subject = fill(b.canceling.subject, { product: product(notice.product) });
      return mail(subject, subject, b.canceling.body, b.canceling.action, account);
    }
    case 'subscription-ended': {
      const subject = fill(b.ended.subject, { product: product(notice.product) });
      return mail(subject, subject, b.ended.body, b.ended.action, link('/pricing'));
    }
    case 'payment-failed':
      return mail(
        b.failed.subject,
        b.failed.heading,
        fill(b.failed.body, {
          amount: amount(notice.amount, notice.currency),
          product: product(notice.product),
        }),
        b.failed.action,
        account,
      );
    case 'refunded':
      return mail(
        b.refunded.subject,
        b.refunded.heading,
        fill(b.refunded.body, {
          amount: amount(notice.amount, notice.currency),
          product: product(notice.product),
        }),
        b.openAccount,
        account,
      );
  }
}

function sendBillingNotice(db: DatabaseSync, notice: BillingNotice): void {
  const status = getAuthStatus();
  const smtp = status.configured ? status.settings.smtp : undefined;
  if (!smtp) return;
  const row = db.prepare('SELECT email, locale FROM user WHERE id = ?').get(notice.userId) as
    { email: string; locale: unknown } | undefined;
  if (!row) return;
  void mailText(mailLocale(row))
    .then((text) => createSmtpSender(smtp)(billingMail(text, notice, row.email)))
    .catch(() => {});
}

/** Dependencies for sync.ts in the running app (null when billing is not configured). */
export function billingDeps(db: DatabaseSync): BillingDeps | null {
  const stripe = getStripe();
  if (!stripe) return null;
  return { db, stripe, prices: billingEnv().prices, notify: (notice) => sendBillingNotice(db, notice) };
}
