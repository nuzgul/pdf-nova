import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { absoluteUrl, siteConfig } from '@/config/site';
import { isLocale, localeDir, localizePath, type Locale } from '@/i18n/config';
import { getWorkspaceText } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import { getServerEnv } from '@/lib/env';
import { getAuthStatus } from '@/services/auth/instance';
import { createSmtpSender, escapeHtml, type Mail } from '@/services/auth/mailer';
import { setEmailStatus, supportStaff, type EmailStatus, type Ticket } from './tickets';

/**
 * Support emails, through the same SMTP settings as the account emails. Sending never fails a request: the
 * outcome is stored per message (`email_status`). Customer emails use the language of the page the ticket was
 * opened from; staff emails are English (the admin dashboard is English).
 */
type Send = (mail: Mail) => Promise<boolean>;

/**
 * TEST ONLY (E2E_MAIL_OUTBOX): writes each email as a JSON file instead of sending it, so the browser tests can
 * read the guest link. Used only when SMTP is not configured AND the site's own origin is localhost, so it
 * cannot take effect on the public site even if the variable were set there.
 */
function outbox(dir: string): Send {
  return async (mail) => {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${Date.now()}-${randomBytes(4).toString('hex')}.json`), JSON.stringify(mail));
    return true;
  };
}

function sender(): Send | null {
  const status = getAuthStatus();
  if (!status.configured) return null;
  if (status.settings.smtp) return createSmtpSender(status.settings.smtp);
  const dir = getServerEnv().E2E_MAIL_OUTBOX;
  return dir && status.settings.allowLoopbackOrigins ? outbox(dir) : null;
}

/** Sends every mail; 'sent' only when all were accepted. */
async function deliver(mails: Mail[]): Promise<EmailStatus> {
  if (!mails.length) return 'none';
  const send = sender();
  if (!send) return 'not_configured';
  const results = await Promise.all(mails.map((mail) => send(mail)));
  return results.every(Boolean) ? 'sent' : 'failed';
}

function render(
  dir: 'ltr' | 'rtl',
  heading: string,
  paragraphs: string[],
  action: { label: string; url: string; fallback: string } | null,
  footer: string,
): Pick<Mail, 'text' | 'html'> {
  const text = [
    heading,
    ...paragraphs,
    action && `${action.label}: ${action.url}`,
    footer,
    `— ${siteConfig.name}`,
  ]
    .filter(Boolean)
    .join('\n\n');
  const p = (value: string, style = 'margin:0 0 16px;line-height:1.5;white-space:pre-wrap') =>
    `<p style="${style}">${escapeHtml(value)}</p>`;
  const html = `<!doctype html><html dir="${dir}"><body style="margin:0;padding:24px;background:#f6f4f1;font-family:Arial,Helvetica,sans-serif;color:#1b1b1d">
<table role="presentation" width="100%" style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px">
<tr><td>
<h1 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h1>
${paragraphs.map((value) => p(value)).join('\n')}
${
  action
    ? `<p style="margin:0 0 20px"><a href="${escapeHtml(action.url)}" style="display:inline-block;background:#b3261e;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold">${escapeHtml(action.label)}</a></p>
${p(`${action.fallback}\n${action.url}`, 'margin:0 0 8px;font-size:13px;color:#5f5f66;word-break:break-all;white-space:pre-wrap')}`
    : ''
}
${p(footer, 'margin:16px 0 0;font-size:12px;color:#5f5f66')}
</td></tr></table></body></html>`;
  return { text, html };
}

const customerLocale = (ticket: Ticket): Locale => (isLocale(ticket.locale) ? ticket.locale : 'en');

/** The customer's ticket page: the account page for signed-in customers, the private link for guests. */
function ticketUrl(ticket: Ticket, key?: string | null): string {
  const path = `/support/ticket/${ticket.ref}${key ? `?key=${encodeURIComponent(key)}` : ''}`;
  return absoluteUrl(localizePath(customerLocale(ticket), path));
}

/** Who hears about new tickets and customer replies: SUPPORT_NOTIFY_EMAIL, else the support admins. */
function staffRecipients(db: DatabaseSync): string[] {
  const configured = getServerEnv().SUPPORT_NOTIFY_EMAIL;
  if (configured)
    return configured
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  return supportStaff(db).map((s) => s.email);
}

function staffMail(db: DatabaseSync, ticket: Ticket, heading: string): Mail[] {
  const url = absoluteUrl(`/admin/support/${ticket.ref}`);
  const body = render(
    'ltr',
    heading,
    [
      `${ticket.ref}: ${ticket.subject}`,
      `From ${ticket.name} <${ticket.email}>${ticket.guest ? ' (guest)' : ''} · category ${ticket.category}`,
    ],
    { label: 'Open in the admin dashboard', url, fallback: 'Link:' },
    'Read and answer the ticket in the admin dashboard; the message is not included in this email.',
  );
  return staffRecipients(db).map((to) => ({ to, subject: `[${ticket.ref}] ${heading}`, ...body }));
}

/**
 * After a new ticket: confirmation to the customer (with the private link for guests) and a notification to the
 * team. Returns whether the customer's confirmation was accepted (the success page says so honestly).
 */
export async function sendNewTicketMails(
  db: DatabaseSync,
  ticket: Ticket,
  messageId: number,
  key: string | null,
): Promise<boolean> {
  const locale = customerLocale(ticket);
  const t = (await getWorkspaceText(locale, 'support')).email;
  const values = { ref: ticket.ref };
  const confirmation: Mail = {
    to: ticket.email,
    subject: fmt(t.confirmSubject, values),
    ...render(
      localeDir(locale),
      t.confirmHeading,
      [fmt(t.confirmBody, values), ...(key ? [t.confirmGuest] : [])],
      { label: t.open, url: ticketUrl(ticket, key), fallback: t.linkFallback },
      fmt(t.footer, { url: siteConfig.url }),
    ),
  };
  const [customer, staff] = await Promise.all([
    deliver([confirmation]),
    deliver(staffMail(db, ticket, 'New support ticket')),
  ]);
  setEmailStatus(db, messageId, customer === 'sent' && staff !== 'failed' ? 'sent' : customer);
  return customer === 'sent';
}

/** A staff reply: the reply text to the customer (guests are pointed to their private link; we only keep its hash). */
export async function sendStaffReplyMail(db: DatabaseSync, ticket: Ticket, messageId: number, body: string) {
  const locale = customerLocale(ticket);
  const t = (await getWorkspaceText(locale, 'support')).email;
  const values = { ref: ticket.ref, subject: ticket.subject };
  const status = await deliver([
    {
      to: ticket.email,
      subject: fmt(t.replySubject, values),
      ...render(
        localeDir(locale),
        t.replyHeading,
        [fmt(t.replyIntro, values), body, ...(ticket.guest ? [fmt(t.replyGuest, values)] : [])],
        ticket.guest ? null : { label: t.open, url: ticketUrl(ticket), fallback: t.linkFallback },
        fmt(t.footer, { url: siteConfig.url }),
      ),
    },
  ]);
  setEmailStatus(db, messageId, status);
}

// ponytail: in-memory (reset on restart); one staff notification per ticket per 10 minutes.
const notified = new Map<string, number>();
const NOTIFY_EVERY_MS = 10 * 60_000;

/** A customer reply: tells the team (at most once per ticket per 10 minutes; the dashboard shows every reply). */
export async function sendCustomerReplyMail(db: DatabaseSync, ticket: Ticket, messageId: number) {
  const now = Date.now();
  if ((notified.get(ticket.ref) ?? 0) + NOTIFY_EVERY_MS > now) return;
  for (const [ref, at] of notified) if (at + NOTIFY_EVERY_MS <= now) notified.delete(ref);
  notified.set(ticket.ref, now);
  setEmailStatus(db, messageId, await deliver(staffMail(db, ticket, 'Customer replied')));
}
