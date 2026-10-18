import { describe, expect, it } from 'vitest';
import { billingMail } from '@/services/billing/server';
import { mailLocale, requestLocale } from './mail-locale';
import { mailText, passwordResetMail, verificationMail } from './mailer';

const h = (values: Record<string, string>) => new Headers({ host: 'pdf-nova.com', ...values });

describe('email language', () => {
  it('request: page on this site, then saved choice, then browser language', () => {
    expect(requestLocale(h({ referer: 'https://pdf-nova.com/fr/sign-up', 'accept-language': 'de' }))).toBe(
      'fr',
    );
    // An English page is a choice too (unprefixed URL).
    expect(requestLocale(h({ referer: 'https://pdf-nova.com/sign-up', 'accept-language': 'de' }))).toBe('en');
    // A foreign page (OAuth provider) says nothing: cookie, then Accept-Language.
    expect(
      requestLocale(
        h({
          referer: 'https://accounts.google.com/',
          cookie: 'a=1; pdfnova-lang=it',
          'accept-language': 'de',
        }),
      ),
    ).toBe('it');
    expect(requestLocale(h({ 'accept-language': 'es-MX,en;q=0.5' }))).toBe('es');
    expect(requestLocale(h({ 'accept-language': 'ja' }))).toBeNull();
    expect(requestLocale(null)).toBeNull();
  });

  it("account: the account's language wins, else the request's, else English", () => {
    expect(mailLocale({ locale: 'ar' }, h({ 'accept-language': 'fr' }))).toBe('ar');
    expect(mailLocale({ locale: 'xx' }, h({ 'accept-language': 'fr' }))).toBe('fr');
    expect(mailLocale({ email: 'a@b.c' })).toBe('en');
  });

  it('account emails are written in that language (Arabic right-to-left)', async () => {
    const fr = await verificationMail('fr', 'a@b.c', 'https://pdf-nova.com/v');
    expect(fr.subject).toBe('Confirmez votre adresse e-mail pour PDF NOVA');
    expect(fr.html).toContain('lang="fr" dir="ltr"');
    expect(fr.html).toContain('Si le bouton ne fonctionne pas');
    const ar = await passwordResetMail('ar', 'a@b.c', 'https://pdf-nova.com/r');
    expect(ar.html).toContain('dir="rtl"');
    // English stays exactly as before.
    const en = await verificationMail('en', 'a@b.c', 'https://pdf-nova.com/v');
    expect(en.subject).toBe('Verify your email for PDF NOVA');
    expect(en.text).toContain('not the PDF NOVA mobile app');
  });

  it('billing emails: translated text, localized amount and links', async () => {
    const notice = {
      type: 'payment-failed',
      userId: 'u',
      product: 'pro-monthly',
      amount: 299,
      currency: 'usd',
    } as const;
    const de = billingMail(await mailText('de'), notice, 'a@b.c');
    expect(de.subject).toBe('Ihre PDF NOVA-Zahlung ist fehlgeschlagen');
    expect(de.text).toContain('2,99');
    expect(de.text).toContain('/de/account#billing');
    const en = billingMail(await mailText('en'), notice, 'a@b.c');
    expect(en.text).toContain('Stripe could not charge $2.99 for PDF NOVA Pro.');
    expect(en.text).toContain('/account#billing');
  });
});
