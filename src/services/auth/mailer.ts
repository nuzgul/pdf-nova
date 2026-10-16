import 'server-only';
import { siteConfig } from '@/config/site';
import type { SmtpSettings } from './config';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/** Sends one message. Failures are logged without the recipient or content and never thrown to callers. */
export type SendMail = (mail: Mail) => Promise<unknown>;

/** Every account e-mail says it is about the website (PDF NOVA also has a mobile app) and where to get help. */
const ABOUT_WEBSITE = `This e-mail is about your account on the ${siteConfig.name} website (${siteConfig.url}), not the ${siteConfig.name} mobile app. Questions: ${siteConfig.supportEmail}`;

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

export function layout(
  heading: string,
  body: string,
  actionLabel: string,
  url: string,
  footer: string,
): Pick<Mail, 'text' | 'html'> {
  const text = `${heading}\n\n${body}\n\n${actionLabel}: ${url}\n\n${footer}\n\n${ABOUT_WEBSITE}\n\n— ${siteConfig.name}`;
  const html = `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f4f1;font-family:Arial,Helvetica,sans-serif;color:#1b1b1d">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;padding:28px">
<tr><td>
<h1 style="margin:0 0 12px;font-size:20px">${escapeHtml(heading)}</h1>
<p style="margin:0 0 20px;line-height:1.5">${escapeHtml(body)}</p>
<p style="margin:0 0 20px"><a href="${escapeHtml(url)}" style="display:inline-block;background:#b3261e;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold">${escapeHtml(actionLabel)}</a></p>
<p style="margin:0 0 8px;font-size:13px;color:#5f5f66;word-break:break-all">If the button does not work, copy this link into your browser:<br>${escapeHtml(url)}</p>
<p style="margin:16px 0 0;font-size:13px;color:#5f5f66">${escapeHtml(footer)}</p>
<p style="margin:12px 0 0;font-size:12px;color:#5f5f66">${escapeHtml(ABOUT_WEBSITE)}</p>
</td></tr></table></body></html>`;
  return { text, html };
}

export function verificationMail(to: string, url: string): Mail {
  return {
    to,
    subject: `Verify your email for ${siteConfig.name}`,
    ...layout(
      'Verify your email address',
      `Confirm that this address belongs to you to finish setting up your ${siteConfig.name} account. The link works for 24 hours.`,
      'Verify email',
      url,
      'If you did not create this account, you can ignore this email.',
    ),
  };
}

export function passwordResetMail(to: string, url: string): Mail {
  return {
    to,
    subject: `Reset your ${siteConfig.name} password`,
    ...layout(
      'Reset your password',
      'Someone asked to reset the password for this account. The link works for one hour and can be used once.',
      'Choose a new password',
      url,
      'If you did not ask for this, ignore this email — your password stays the same.',
    ),
  };
}

export function existingAccountMail(to: string, signInUrl: string): Mail {
  return {
    to,
    subject: `You already have a ${siteConfig.name} account`,
    ...layout(
      'You already have an account',
      `Someone tried to create a ${siteConfig.name} account with this email address, but one already exists. You can sign in, or reset your password from the sign-in page if you forgot it.`,
      'Go to sign in',
      signInUrl,
      'If this was not you, you can ignore this email.',
    ),
  };
}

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
