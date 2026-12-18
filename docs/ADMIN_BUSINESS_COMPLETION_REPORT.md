# Admin, support & payments — completion report (2026-10-16)

## 1. Admin audit

Method: `tests/e2e/admin-audit.spec.ts` drives every admin module as a Super Admin with 2FA on a production build and
checks each change in the database and after a reload (the owner's Chrome was not reachable from the session).

| Module                                       | Controls exercised                                                                                                                                        | Result                                                            |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Dashboard                                    | range tabs, alerts, user/business/AI/job stats                                                                                                            | working (real data)                                               |
| Users                                        | search, plan/status/date filters, pagination, detail, complimentary plan, end one session, sign out everywhere, suspend/reactivate (admin.spec)           | working, persisted                                                |
| Subscriptions & billing                      | Stripe merchant/balance/payouts, revenue periods + custom range, payments filters, refunds, subscriptions, webhook log, catalogue check, sandbox checkout | built; needs Stripe keys for data                                 |
| AI & APIs                                    | emergency switch, fair-use cap, price table, model/tool/user stats                                                                                        | working, persisted                                                |
| PDF Tools                                    | maintenance on/off, public page shows message                                                                                                             | working                                                           |
| Processing jobs / Analytics / Health / Audit | filters, live checks, append-only log                                                                                                                     | working                                                           |
| Admin team                                   | grant, disable, enable, remove, last-Super-Admin guard                                                                                                    | working, persisted                                                |
| Settings                                     | sign-ups on/off (sign-up refused server-side), server processing, notice on tool pages                                                                    | working, persisted                                                |
| Support                                      | was a placeholder                                                                                                                                         | **built** (below)                                                 |
| Cloud storage / Advertising / Content & SEO  | truthful "not built / not configured" pages, no fake controls                                                                                             | not implemented (no storage provider, no web ad provider, no CMS) |

Broken before this round: Support (no backend), Subscriptions (no billing), the overview business section. Fixed by
implementing them. No visual-only buttons remain.

## 2. Support tickets (docs/SUPPORT_TICKETS.md)

- Public form **https://pdf-nova.com/support** (no account needed): name, email, subject, 11 categories, message,
  optional attachment (PDF/PNG/JPEG/TXT ≤ 5 MB, magic-byte check, random file names on the data volume, served only to
  the ticket's owner or staff). Links: footer, account page, account menu/sidebar, tool error messages.
- References `PN-2026-000123` from a per-year counter in a `BEGIN IMMEDIATE` transaction + UNIQUE(year, seq).
- Signed-in users: My support tickets (status, staff replies, reply, close). Guests: private link with a random 32-byte
  key (only its SHA-256 stored), constant-time check, unknown ref and wrong key both 404.
- Admin: list with search, status/priority/category/assignee filters; detail with conversation, internal notes,
  reply, status, priority, category, assignee, close/reopen; permissions `support.read`/`support.write`; audited.
- Emails (existing OVH SMTP): customer confirmation, staff notification (`SUPPORT_NOTIFY_EMAIL` or support admins),
  staff reply → customer, customer reply → staff. Delivery state stored per message; failures never lose a ticket.
- Security: honeypot + minimum fill time + per-IP/per-email limits, length limits, plain-text storage, same-origin
  checks, per-ticket authorization, no enumeration.

## 3. Payments (docs/BILLING.md)

- Provider: **Stripe Checkout + Stripe Billing** (EU merchant; owner has/opens Stripe). Products: Pro $2.99/month,
  Lifetime $199 once, Enterprise $19.99/month.
- Checkout session created on the server from the product name only; Price id from .env and checked against the
  catalogue; customer mapped to the account; success URL grants nothing.
- Webhook `/api/billing/webhook`: signature verified on the raw body, idempotent per event id, every object re-read
  from the Stripe API (out-of-order safe), 500 → Stripe retries. Events: checkout (incl. async), subscription
  lifecycle, invoice paid/failed, refunds, disputes.
- Entitlements: `user.plan` recomputed from active/trialing/past_due subscriptions, paid Lifetime (not fully refunded,
  no open/lost dispute) and admin complimentary grants (kept separately so billing never removes them).
- Customer: pricing buy buttons, account "Billing & subscription" (plan, status, renewal/end date, payment history
  with Stripe receipts/invoices, Manage billing → Stripe portal: cancel/resume, payment method, plan change).
- Emails: plan active, Lifetime confirmed, payment failed, cancellation scheduled, ended, refunded (+ Stripe's own
  receipts).
- Admin: revenue today/7 d/30 d/month/custom (gross, refunds, Stripe fees, net, failed), payments table with filters,
  refunds via Stripe API (`billing.refund`: Super Admin, Billing manager), subscriptions, Lifetime count, webhook log,
  live merchant status (charges/payouts enabled, requirements), balance pending/available, payouts.
- Safety: with Stripe **test** keys checkout is open to active admins only (server-enforced) and public pages keep
  "launching soon"; public buy buttons appear only with **live** keys.

## 4. Status

| Stage                               | State                                                                              |
| ----------------------------------- | ---------------------------------------------------------------------------------- |
| Application implemented             | yes (admin, support, billing)                                                      |
| Automated tests                     | unit 1076 pass; e2e: admin, admin-audit, support, billing-ui, billing-webhook pass |
| Sandbox (Stripe test mode) tested   | **no — needs the owner's Stripe test key**                                         |
| Merchant verified / payouts enabled | **unknown — owner's Stripe account**                                               |
| Live payments                       | **off** (no keys)                                                                  |
| Real transaction confirmed          | no                                                                                 |

## 5. Owner actions required

1. Stripe account for the EU business: activate payments (business details, identity, IBAN, statement descriptor).
2. Copy the test secret key → `scripts/owner/set-stripe-key.ps1` (clipboard → server .env, never shown).
3. Claude runs `scripts/stripe-setup.mjs` in the container (Prices, webhook, portal), adds the ids, rebuilds, and
   runs the sandbox purchase/refund/cancel with you.
4. Approve purchase/renewal/cancellation/refund terms for the Terms page (EU withdrawal-right consent for immediate
   digital services) — legal text, not written automatically.
5. Then the live key + setup script again (live objects), rebuild → public checkout opens.
6. Optional: Stripe Tax for EU VAT (`STRIPE_AUTOMATIC_TAX=1`), `SUPPORT_NOTIFY_EMAIL`.
