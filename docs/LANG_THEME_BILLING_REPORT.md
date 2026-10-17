# Language, theme & subscriptions — report (2026-10-17)

Branch `claude/pdf-nova-lang-theme-subs-b3b5dc` (off `7dd2ffd` = main web branch). Restore point: tag
`restore/before-lang-theme-subs-20261017`. **Not deployed.**

## 1. Language and theme

- **Browser language on the first visit.** `src/proxy.ts` sends a person who opens an unprefixed (English) URL to
  their language with a 307, before any HTML is sent, so there is no flicker. Order of priority:
  1. the choice they made with the switcher (cookie `pdfnova-lang`);
  2. the saved language of their account, on a device that has no choice yet;
  3. `Accept-Language`, matched against the 6 published languages;
  4. English.
- **SEO stays the same.** Prefixed URLs are never redirected. Crawlers, prefetches and in-app navigations always get
  the URL as it is. hreflang, x-default, canonical URLs and the sitemap are unchanged. Every URL still has exactly
  one language, so there are no duplicate indexed pages.
- **Theme.** The system light/dark setting is used until the visitor chooses (this already existed). New: the site
  follows live system changes until a choice is made. The manual choice is saved and wins.
- **Bug fixed: theme lost when switching language.** Switching language used to drop the dark theme, because the
  root `<html>` is re-created. `ThemeSync` restores it before paint.
- **Signed-in users.** Their language and theme are saved to the account (`user.locale`, `user.theme`) and applied
  on a new device. A choice made on the device itself always wins.

## 2. Payment provider

Stripe Checkout + Billing + Customer Portal. It was already chosen by the owner and already built (2026-10-17):

- The owner is an EU merchant (France), and Stripe supports France for both selling and payouts.
- Card data never reaches PDF NOVA (hosted checkout).
- The portal handles cancelling, resuming, changing the card and invoices.

Stripe has to verify the business before live payments work (owner steps, §7).

## 3. Plans (from `src/lib/entitlements/plans.ts` + `src/services/billing/catalog.ts`; owner prices 2026-10-16)

| Plan       | Price  | Billing           | Main limits / features                                                                                               |
| ---------- | ------ | ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| Free       | $0     | —                 | All browser tools; cloud conversions up to 50 MB; no AI, no PDF→Office, no cloud OCR; ads (when AdSense is approved) |
| Pro        | $2.99  | monthly, renewing | PDF→Word/Excel/PowerPoint, cloud OCR, AI tools, no ads; uploads capped by the server (100 MB)                        |
| Lifetime   | $199   | one-time          | Pro permanently (ends on a full refund or a lost dispute)                                                            |
| Enterprise | $19.99 | monthly, renewing | Pro + up to 4 devices                                                                                                |

Pro highlights that are not built yet (batch, cloud storage, certified signing, team admin) are marked "planned" on
the pricing page, and their feature flags unlock nothing. No annual plan is configured.

## 4. Subscription features (existing + this round)

- **Checkout.** `POST /api/billing/checkout` takes only a product name from the browser. The server picks the
  Price, checks its amount/interval against the catalogue and links it to the account (`client_reference_id`).
  Checkout needs a verified email. With test keys, only admins can buy.
- **Activation.** Access starts only from server-verified Stripe state: the signed webhook, or
  `POST /api/billing/reconcile`, which re-reads the session from Stripe and checks it belongs to the signed-in
  account. Visiting `?checkout=success` grants nothing.
- **Lifecycle.** The states active, trialing and past_due (Stripe's retry window) give access. Unpaid, canceled,
  incomplete, incomplete_expired and paused do not. The webhooks also handle:
  - cancel at period end;
  - renewals;
  - refunds (a full refund ends Lifetime);
  - disputes on Lifetime.

  The user gets emails for: plan active, Lifetime confirmed, payment failed, cancellation scheduled, subscription
  ended, refund.

- **Account page.**
  - Plan, its source, status, price per month, renewal or end date.
  - Payment history with receipt and invoice links.
  - Manage billing (Stripe portal) and Upgrade.
  - **New:** a red notice for a failed payment or an unpaid subscription, in 6 languages.
- **Server-side limits.** `EntitlementService` reads the plan from the database session; the browser cannot change
  it. It is checked on `/api/convert`, `/api/process/*`, `/api/ai*`, the session limit and `/api/ads/config`.
- **Admin.** Under Admin → Subscriptions & billing (gated by `billing.read`):
  - revenue, payments with filters (failed and disputed included), subscriptions, Lifetime customers;
  - webhook log including errors, Stripe balance and payouts;
  - refunds, which need `billing.refund` (Super Admin or Billing manager).

  Admin → Users has search and a plan filter.

- **New this round.** `invoice.payment_action_required` (3-D Secure on a renewal) is handled and subscribed in
  `scripts/stripe-setup.mjs`.

## 5. Files, tables, endpoints

**Code:**

- `src/proxy.ts`
- `src/i18n/config.ts` (`LANG_COOKIE`, `rememberLocale`, `pickLocale`)
- `src/lib/preferences.ts` (new)
- `src/components/layout/LanguageSwitcher.tsx`
- `src/components/layout/AccountMenu.tsx`
- `src/components/ui/ThemeToggle.tsx` (`ThemeSync`)
- `src/app/[lang]/layout.tsx`
- `src/app/api/account/me/route.ts` (GET adds `preferences` when signed in; new **PATCH**)
- `src/services/auth/auth.ts` and `src/services/auth/session.ts`
- `src/features/account/BillingSection.tsx`
- `src/i18n/messages/*/account.ts`
- `src/services/billing/sync.ts`
- `scripts/stripe-setup.mjs`

**Database:** two nullable TEXT columns, `user.locale` and `user.theme`. Better Auth's start-up migration adds them
(additive only, no data change). No billing tables changed.

**Endpoints:** `PATCH /api/account/me` is new. It requires the same origin and a signed-in user, and accepts only a
known locale and `light`/`dark`.

**Webhook:** one more event type, `invoice.payment_action_required`.

**Tests:**

- `src/i18n/negotiate.test.ts` (new)
- `tests/e2e/preferences.spec.ts` (new)
- `tests/e2e/account.spec.ts` (expects the new `preferences` field)
- `src/services/auth/two-factor.test.ts` (fixture)

**Docs:** I18N.md, DESIGN_SYSTEM.md, BILLING.md, HANDOFF.md.

## 6. Tests

- **Unit:** 1115 passed, 8 skipped. typecheck and lint clean. i18n check: 0 missing, 0 empty, 0 extra, 0 mismatched.
- **e2e, new `preferences.spec`:**
  - a French browser lands on `/fr`;
  - choosing English sticks across reloads;
  - shared `/de` links and Googlebot are not redirected;
  - dark system gives dark, live system changes are followed, a manual choice wins and survives reloads and a
    language switch;
  - cross-device: language and theme saved on one device apply after sign-in on another;
  - forged values get 400, guests get 401.
- **e2e, billing:**
  - `billing-ui` 3/3 without Stripe keys: honest "not enabled" state, checkout 503, a forged
    `?checkout=success&session_id=` changes nothing;
  - `billing-webhook` 2/2 with dummy test keys: unsigned, forged-secret and altered-body events get 400; a correctly
    signed event is accepted once and its duplicate is skipped; test-mode checkout is refused to visitors and
    customers; the plan cannot be set from the browser.
- **Full e2e suite (first pass):** 167 passed, 25 failed. Rerunning the affected specs after fixes and a proper
  `npm run build` (the first pass lacked `public/vendor`) left only the 10 OCR tests failing. That is the known
  local Kaspersky block on tessdata. `security`, `extract-images`, `pdf-assets` (non-OCR), `account`, `admin-audit`,
  `preferences`, `theme` and `i18n` pass, except the known `i18n.spec:48`.
- **Not tested:** a real Stripe test-mode checkout. It needs the owner's Stripe test key (§7). The webhook logic is
  covered with locally signed events.

## 7. What the owner must supply

1. Stripe → **Activate payments**: business details, identity, IBAN for payouts, statement descriptor. Do this
   yourself in Stripe; never paste these details in chat.
2. A test secret key in the server `.env` (`scripts/owner/set-stripe-key.ps1`, from the clipboard).
3. **Terms page purchase text**: renewal, cancellation at period end, refunds, and the EU 14-day withdrawal waiver
   for digital services. This is a legal text to approve.
4. **Decisions:**
   - Should a chargeback on a subscription payment end access? (Today only Lifetime is revoked.)
   - Should refunding a subscription payment also cancel it?
   - Stripe Tax (EU VAT OSS): yes or no?

## 8. Activating live payments

Follow docs/BILLING.md "Owner setup" steps 4–6:

1. Run `scripts/stripe-setup.mjs` in the container with the test key. It creates the Prices, the webhook and the
   portal settings.
2. Add the `STRIPE_PRICE_*` ids and `STRIPE_WEBHOOK_SECRET` to `.env` and rebuild.
3. Make a sandbox purchase from Admin → Subscriptions (card 4242…), refund it, and cancel in the portal.
4. Switch Stripe to live mode, put the live key in `.env`, run the script again, and replace the ids and the
   secret.
5. Rebuild. Public buy buttons appear only with live keys.

## 9. Backup and restore

- **Code:** `git checkout restore/before-lang-theme-subs-20261017`, or revert commit range `7dd2ffd..HEAD`.
- **Deploying:** use the usual per-deploy backups (HANDOFF): code tgz, image tag `pdf-nova-app:before-<name>-<ts>`,
  and the accounts DB via `VACUUM INTO`.
- **Rolling back the database:** not needed. The two new columns are ignored by older code.
- **Rolling back the site:** `docker tag` the backup image and run `up -d` (HANDOFF).

## 10. Limits and open issues

- Live payments are **not** working until §7 and §8 are done.
- A signed-in user's language is applied by a full reload right after the first sign-in on a new device. There can be
  a brief view of the previous language, only that one time.
- The language cookie is per browser. Clearing cookies falls back to the account (if signed in), then to the browser
  language.
- Not enforced anywhere because the features are not built: batch, cloud storage, history, certified signing.
- Billing emails are in English only.
- There is no subscription-history table: current state plus the webhook log only.
