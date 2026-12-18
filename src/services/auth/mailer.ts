import 'server-only';
import { siteConfig } from '@/config/site';
import { localeDir, type Locale } from '@/i18n/config';
import { getWorkspaceText } from '@/i18n/dictionaries';
import { fmt } from '@/i18n/format';
import type { WorkspaceMessages } from '@/i18n/messages/en/workspaces';
import type { SmtpSettings } from './config';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends one message. Failures are logged without the recipient or content and never thrown to callers. */
export type SendMail = (mail: Mail) => Promise<unknown>;

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

/** Texts of the emails sent to account holders, in one language (`emails` messages namespace). */
export interface MailText {
  locale: Locale;
  t: WorkspaceMessages['emails'];
}

export async function mailText(locale: Locale): Promise<MailText> {
  return { locale, t: await getWorkspaceText(locale, 'emails') };
}

/** `{site}` etc. filled in; every email names the site the same way. */
export const fill = (text: string, values: Record<string, string> = {}) =>
  fmt(text, { site: siteConfig.name, ...values });

/**
 * One email: heading, body, a button and a footer, in the email's language (Arabic right-to-left). Every account
 * email also says it is about the website (PDF NOVA also has a mobile app) and where to get help.
 */
export function layout(
  { locale, t }: MailText,
  heading: string,
  body: string,
  actionLabel: string,
  url: string,
  footer: string,
): Pick<Mail, 'text' | 'html'> {
  const about = fill(t.common.aboutWebsite, { url: siteConfig.url, support: siteConfig.supportEmail });
  const text = `${heading}

${body}

${actionLabel}: ${url}

${footer}

${about}

— ${siteConfig.name}`;
  const html = `<!doctype html><html lang="${locale}" dir="${localeDir(locale)}"><body style="margin:0;padding:24px;background:#f6f4f1;font-family:Arial,Helvetica,sans-serif;color:#1b1b1d">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px">
<tr><td>
<h1 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h1>
<p style="margin:0 0 20px;line-height:1.5">${escapeHtml(body)}</p>
<p style="margin:0 0 20px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#b3261e;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold">${escapeHtml(actionLabel)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#5f5f66;word-break:break-all">${escapeHtml(t.common.linkFallback)}<br>${escapeHtml(url)}</p>
<p style="margin:16px 0 0;font-size:13px;color:#5f5f66">${escapeHtml(footer)}</p>
<p style="margin:12px 0 0;font-size:12px;color:#5f5f66">${escapeHtml(about)}</p>
</td></tr></table></body></html>`;
  return { text, html };
}

function accountMail(
  text: MailText,
  kind: keyof WorkspaceMessages['emails']['account'],
  to: string,
  url: string,
): Mail {
  const m = text.t.account[kind];
  return { to, subject: fill(m.subject), ...layout(text, m.heading, fill(m.body), m.action, url, m.footer) };
}

export const verificationMail = async (locale: Locale, to: string, url: string) =>
  accountMail(await mailText(locale), 'verify', to, url);

export const passwordResetMail = async (locale: Locale, to: string, url: string) =>
  accountMail(await mailText(locale), 'reset', to, url);

export const existingAccountMail = async (locale: Locale, to: string, signInUrl: string) =>
  accountMail(await mailText(locale), 'existing', to, signInUrl);

/** SMTP sender via nodemailer, loaded only when mail is actually sent. Resolves true once the server accepted it. */
export function createSmtpSender(smtp: SmtpSettings): (mail: Mail) => Promise<boolean> {
  return async (mail) => {
    try {
      const { createTransport } = await import('nodemailer');
      const transport = createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        // Never send passwords or message content over an unencrypted hop to a remote server.
        requireTLS: !smtp.secure && !/^(?:localhost|127\.0\.0\.1|\[::1\])$/.test(smtp.host),
        ...(smtp.user && smtp.pass ? { auth: { user: smtp.user, pass: smtp.pass } } : {}),
        connectionTimeout: 10_000,
        socketTimeout: 20_000,
      });
      await transport.sendMail({ from: smtp.from, replyTo: siteConfig.supportEmail, ...mail });
      return true;
    } catch (error) {
      // No recipient, subject or body in the log: only that sending failed and why in general.
      console.error(`[auth] email could not be sent: ${error instanceof Error ? error.name : typeof error}`);
      return false;
    }
  };
}
