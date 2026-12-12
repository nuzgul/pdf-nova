# Billing (Stripe)

PDF NOVA sells three products through **Stripe Checkout + Stripe Billing** (owner's choice 2026-10-16: EU merchant,
Stripe account). Prices are in `src/services/billing/catalog.ts` and must match the Stripe Prices:

| Product              | Price          | Grants                                                             |
| -------------------- | -------------- | ------------------------------------------------------------------ |
| `pro-monthly`        | $5.99 / month  | Pro                                                                |
| `pro-annual`         | $39 / year     | Pro                                                                |
| `pass-7day`          | $3.99 once     | Pro for 7 days from the payment (passes bought back to back stack) |
| `lifetime`           | $59 once       | Pro, permanently (unless fully refunded or a dispute is open/lost) |
| `enterprise-monthly` | $19.99 / month | Enterprise (4 devices)                                             |

Prices changed 2026-12-12 (revenue plan, `docs/REVENUE_PLAN.md`; were Pro $2.99/month and Lifetime $199, no customers
on them). New Stripe lookup keys `pdfnova-pro-monthly-v2`, `pdfnova-pro-annual-v1`, `pdfnova-pass-7day-v1`,
`pdfnova-lifetime-v2`; env `STRIPE_PRICE_PRO_ANNUAL` and `STRIPE_PRICE_PASS_7DAY` added. A pass ends within the hour
(`expirePasses` on the hourly reconcile tick). Free plan: 3 Edit PDF downloads of new edits a day
(`plans.ts dailyEditExports`, `/api/usage/claim`, `services/usage/free-quota.ts`; `FREE_DAILY_LIMITS=off` turns it off).

## How it works

1. Pricing / account → `POST /api/billing/checkout {product}` (signed-in, verified email). The server picks the Price
   id from the .env, checks its amount/currency/interval against the catalogue, creates (once) the Stripe customer for
   the account and a Checkout Session with `client_reference_id = account id`. The browser only names a product.
2. Stripe hosts the payment page (cards, wallets, local methods). No card data reaches PDF NOVA.
3. Stripe sends signed events to `POST /api/billing/webhook`. The route verifies the signature on the raw body
   (`STRIPE_WEBHOOK_SECRET`), records the event id (idempotent; duplicates are skipped, failures answer 500 so Stripe
   retries) and re-reads the subscription / payment from the Stripe API (out-of-order safe).
4. `services/billing/entitlements.ts` recomputes `user.plan` from verified rows: subscription `active`/`trialing`/
   `past_due` (Stripe's retry window = grace period), a paid Lifetime purchase, or an admin's complimentary grant.
5. The success page calls `POST /api/billing/reconcile {sessionId}` — the server fetches that session from Stripe
   (it must belong to the signed-in account) and applies the same logic, so access starts without waiting for the
   webhook. The `?checkout=success` URL itself grants nothing.
6. Customers manage everything in the **Stripe Customer Portal** (`POST /api/billing/portal`): payment method,
   invoices, cancel at period end, resume, switch Pro ↔ Enterprise.
7. Emails: Stripe sends receipts/invoices (turn on in Stripe → Settings → Emails). PDF NOVA sends: plan active,
   Lifetime confirmed, renewal failed, cancellation scheduled, subscription ended, refund issued.
8. Admin → Subscriptions & billing: revenue (today/7 d/30 d/month/custom; gross, refunds, Stripe fees, net), payments
   with filters, subscriptions, Lifetime customers, webhook log, catalogue check, and live Stripe merchant status,
   balance (pending/available) and payouts. Refunds (`billing.refund`: Super Admin, Billing manager) go through the
   Stripe API with confirmation, reason and audit entry.

**Test keys on the real site are safe:** with `sk_test_…` checkout is open to active admins only (server-enforced),
public pages keep "launching soon", and the admin page offers a sandbox checkout for the admin's own account.

Account page: a red notice when the subscription is `past_due` (Stripe retrying — access kept) or `unpaid` (access
off), pointing to Manage billing. `invoice.payment_action_required` (3-D Secure on a renewal) is handled like a
failed payment (email). After adding an event to `scripts/stripe-setup.mjs`, run the script again so the existing
webhook endpoint subscribes to it.

**Policy decisions still open (owner):** a dispute (chargeback) on a _subscription_ payment does not end access today
(only Lifetime is revoked); refunds of a subscription payment do not cancel the subscription; cancellation is always
at period end (Stripe portal setting). Terms page purchase/withdrawal text is not written yet (see below).

## Reliability (2026-10-19)

- **Mode separation:** `billing_subscription.livemode` (added; old rows = test) and `billing_payment.livemode`.
  Entitlements (`planSources`), the account billing summary and every admin revenue/MRR query count only rows of
  the mode of `STRIPE_SECRET_KEY` (`currentLivemode()`), so test purchases never grant access or show as revenue once
  live keys are set. No key = no filter.
- **Period-end safety net:** a subscription whose stored `current_period_end` is more than 3 days in the past stops
  counting (missed renewal/cancel webhooks).
- **Daily Stripe check** (`services/billing/reconcile.ts`, in-process timer, first hourly tick after 03:00 UTC and
  60 s after start): syncs completed Checkout Sessions of the last 35 days that are not stored (lost
  `checkout.session.completed`), re-reads every stored subscription of the current mode, recomputes the plan of every
  account with billing rows, a grant or a paid plan. Result rows in `billing_reconcile` (last 60).
- **Admin → Payments → Billing health:** webhook errors (24 h), stuck deliveries, plan mismatches, past-due list, last
  check with details, "Run Stripe check now"; user page "Resync from Stripe" (both `billing.read`, audited
  `billing.reconcile` / `billing.resync`; they only converge on Stripe's state).
- **Watchdog** check `billing` (docs/ALERTS.md): mails when webhook events failed in 24 h, deliveries are stuck > 15 min
  or the last daily check had errors.

## Owner setup (once)

1. Stripe account in the name of the EU business: Stripe dashboard → **Activate payments**: business details, legal
   representative identity, **bank account (IBAN) for payouts**, public business name and support email, statement
   descriptor (e.g. `PDF NOVA`). Stripe verifies identity and the bank account — do this yourself in Stripe; never
   send these details in chat.
2. Settings → Emails: turn on "Successful payments" and "Refunds" receipts. Optional: **Stripe Tax** (EU VAT OSS
   for digital services sold to consumers) — then set `STRIPE_AUTOMATIC_TAX=1`.
3. Developers → API keys: copy the **test** secret key (`sk_test_…`). It goes into the server `.env` as
   `STRIPE_SECRET_KEY` from your clipboard (same method as the other keys; never typed into chat).
4. Run on the server (creates Prices, webhook endpoint and portal settings; prints the Price ids; the webhook secret
   is written to the data volume, not printed):
   `cd /var/www/pdf-nova && sudo docker exec -i pdf-nova-app-1 node --input-type=module - https://pdf-nova.com < scripts/stripe-setup.mjs`
   The running container only sees a key that was in `.env` when it started; right after step 3, pass it in:
   `sudo sh -c "umask 077; grep ^STRIPE_SECRET_KEY= .env > /root/stripe-key.env"`, add
   `--env-file /root/stripe-key.env` after `exec -i`, then `sudo rm /root/stripe-key.env`.
   Then move the secret into `.env` (command printed by the script header) and add the three `STRIPE_PRICE_*` lines.
   Rebuild (`up -d --build`) — the pricing page reads billing state at build time.
5. Sandbox test from Admin → Subscriptions & billing → Sandbox checkout (card 4242 4242 4242 4242): plan turns Pro,
   payment and webhook rows appear; refund it from the payments table; cancel in the portal.
6. Go live: switch Stripe to live mode, copy the **live** secret key into `.env`, run the setup script again (live
   Prices and a live webhook endpoint are separate from test ones), replace the Price ids and webhook secret,
   rebuild. Only then do public buy buttons appear.

## Stripe account facts (2026-10-22, live since 2026-11-02)

- **LIVE since 2026-11-02:** account activated (Payments + Payouts Active, no open tasks), receipts for successful
  payments and refunds on, server `.env` has a live secret key (created by the owner on Developers → API keys; Stripe
  shows it once), live webhook `we_1UXMQOJqFmHGoJ7Wb7KLqoEq` and live prices `price_1UXMQMJqFmHGoJ7WYLXWrIvE` (Pro
  monthly), `price_1UXMQNJqFmHGoJ7WHOmeBPhg` (Lifetime), `price_1UXMQNJqFmHGoJ7WvF93hUKC` (Enterprise monthly).
  The old test values are in `/root/env-before-stripe-live-20261102-144145.bak` on the server. Step 5 (sandbox
  checkout) was never run.
- The site uses **Hanoon LABS `acct_1URfI6JqFmHGoJ7W`**. "Hanoon LABS sandbox"
  (`acct_1URfIMR7dTIdlAG0`, with a Connect test account `testaccount@example.com`) is NOT used by the site — its setup
  guide can be ignored.
- Set by Claude with the owner's OK: business website `https://pdf-nova.com`, product description (PDF tools, prices),
  public name `PDF NOVA`, support email `support@pdf-nova.com`, **Terms of service URL `https://pdf-nova.com/terms`
  (was empty on this account — required by the Checkout consent checkbox)**, statement descriptor `PDF NOVA`. Support
  address left empty on purpose (it would show the owner's home address to customers). Industry category is "Apps".
- Owner only: two-step authentication, "Service agreement: Incomplete → Review", Review and submit; optional VAT number.

## Environment

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_PRO_MONTHLY`, `STRIPE_PRICE_LIFETIME`,
`STRIPE_PRICE_ENTERPRISE_MONTHLY`, optional `STRIPE_AUTOMATIC_TAX=1`. Server-only (`src/lib/env.ts`); none is ever
sent to the browser.

## Before live payments

- **Checkout consent (done in code, branch `claude/stripe-configuration-setup-fb094f`, 2026-10-22):** every Checkout
  Session has a required checkbox (`consent_collection.terms_of_service`) whose text (`checkoutConsent` in
  `catalog.ts`, 6 languages) says the buyer asks for immediate start, that monthly plans renew, and the effect on
  the 14-day withdrawal right (monthly: pay only the days used; Lifetime: right lost once access starts). It links
  to `/<lang>/terms#web-purchases`. **Stripe refuses every Checkout Session until a Terms of Service URL is set in
  Stripe → Settings → Business → Public details** (`https://pdf-nova.com/terms`) — set it before deploying this.
- **Terms text (owner-approved 2026-10-22):** section "Buying on pdf-nova.com" (`id="web-purchases"`) in all 6
  `src/components/legal/terms/*.tsx` + one sentence in "Ending the agreement"; `LEGAL_UPDATED` = 2026-10-22. The owner
  set the Terms of Service URL in Stripe (Public details) the same day.
- **Receipts:** the Terms say receipts are emailed → turn on Stripe → Settings → Emails → "Successful payments" and
  "Refunds" (also the durable-medium confirmation EU law wants for the Lifetime withdrawal waiver).
- Withdrawal refunds: Admin refund is full-amount only; a pro-rata refund (monthly plan withdrawn within 14 days)
  is done in the Stripe dashboard, or simply refund in full from Admin.
