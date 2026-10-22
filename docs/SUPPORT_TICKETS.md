# Support tickets (Help & Support)

Customer support built into the website (2026-10-16). Customers: `/support` (all six languages, `noindex`). Team:
`/admin/support` (English, admin gate + two-factor).

## Architecture

| Part             | Where                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| Tables           | `src/services/support/schema.ts` (applied at start-up after the admin tables, same SQLite file)   |
| Logic (pure, DB) | `src/services/support/tickets.ts` — validation, refs, access checks, queries                      |
| Attachments      | `src/services/support/files.ts`                                                                   |
| Emails           | `src/services/support/mail.ts` (reuses the account SMTP sender, `src/services/auth/mailer.ts`)    |
| Route helpers    | `src/services/support/request.ts` — rate limits, CSRF origin check, spam checks                   |
| Customer API     | `POST /api/support/tickets`, `POST /api/support/tickets/:ref`, `GET /api/support/attachments/:id` |
| Admin API        | `POST /api/admin/support/:ref` (`reply`, `note`, `update`)                                        |
| Customer pages   | `src/app/[lang]/(workspace)/support/` (form + My support tickets, ticket page)                    |
| Admin pages      | `src/app/[lang]/(admin)/admin/support/` (list with search/filters/pages, ticket page)             |
| Strings          | `src/i18n/messages/<locale>/workspaces/support.ts`, errors `api.support*`                         |

Tables: `support_counter` (one row per year), `support_ticket`, `support_message` (`internal` = staff note,
`email_status` = none / sent / failed / not_configured), `support_attachment`. All additive; deleting an account sets
`user_id` to NULL (the ticket stays for the team). References `PN-2026-000123`: the year's counter is incremented in
the same `BEGIN IMMEDIATE` transaction as the ticket insert, with `UNIQUE(year, seq)` as the backstop.

Statuses: open, in_progress, waiting_customer, resolved, closed. A customer reply sets the ticket back to `open`
(and reopens a closed one); the overview shows how many tickets are `open`. Permissions: `support.read` (Super
Admin, Admin, Support agent, Read-only analyst), `support.write` (Super Admin, Admin, Support agent).

## Security

- **Who sees a ticket**: the account that opened it, or the holder of the guest link. Guest links are
  `/support/ticket/<ref>?key=<32 random bytes, base64url>`; only the SHA-256 of the key is stored, compared in
  constant time. Unknown reference, other account, wrong or missing key → the same 404 (no enumeration). The ticket
  page sets `<meta name="referrer" content="no-referrer">`.
- **Admin**: every page `adminPage('support.read')`; every change `adminRoute` (rate limit, same-Origin, MFA gate) +
  `requirePermission('support.write')` + an audit entry (`support.reply|note|update`) without message text.
- **Spam / abuse**: `support` rate bucket (30 requests/min per IP on every support route), at most 5 new tickets per
  10 minutes per IP and per email address, a hidden honeypot field, a minimum fill time (3 s). Refusals are openly
  reported, never faked as success.
- **Input**: plain text only (control and bidi-override characters removed), length limits (name 100, subject
  3–150, message 10–10 000, reply 1–10 000), rendered as text (`white-space: pre-wrap`), escaped in HTML emails.
  Nothing logs message bodies, emails or file names.
- **Attachments**: one per message, ≤ 5 MB, PDF / PNG / JPEG / TXT decided by magic bytes (UTF-8 for text) and a
  matching extension. Stored as `support-files/<32 hex chars>` next to the accounts database (Docker: the
  `auth_data` volume, `/app/data/support-files`), never executed. Download only through
  `/api/support/attachments/:id` after the same access check (or an admin with `support.read`), with
  `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy: sandbox`.

## Retention and erasure

Owner decision 2026-10-19 (privacy policy "How long we keep data", 6 languages), `src/services/support/retention.ts`:

- Attachment files are deleted **90 days** after the ticket was closed (the text stays); whole tickets (messages,
  name, email) **2 years** after they were closed. A reopened ticket starts again. The job runs a minute after
  start-up, then every 24 h.
- Deleting an account (account page or admin; Better Auth `databaseHooks.user.delete.before`) deletes its tickets,
  messages and files at once, removes it as author of staff messages, and clears `user_id` in `usage_event`,
  `visitor_day`, `visitor_log`, `tool_run` and `limit_hit` (counts stay). Billing records stay (legal obligation).

## Email

Uses the account SMTP settings (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`; see `docs/ACCOUNTS.md`).
Sent: confirmation to the customer (guests get their private link), "new ticket" to the team, the staff reply to the
customer (with the reply text; guests are pointed to the link in their confirmation, since the key is not kept),
"customer replied" to the team. Customer emails use the language of the page the ticket came from; team emails are
English. Without SMTP tickets still save, `email_status` is `not_configured` and the success page says that no email
was sent. Failures never fail the request.

## Environment variables

| Variable               | Meaning                                                                                                                                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SUPPORT_NOTIFY_EMAIL` | Optional. Address(es, comma-separated) for team notifications. Empty: active admins with `support.write`.                                                                                                                           |
| `E2E_MAIL_OUTBOX`      | **Tests only.** Without SMTP, support emails are written as JSON files to this folder. Ignored unless the site's own origin (`NEXT_PUBLIC_SITE_URL`) is localhost, so it cannot act on the public site. Never set it on the server. |

## Tests

- Unit: `src/services/support/support.test.ts` (refs, validation, access, internal notes, attachments, search).
- E2E: `tests/e2e/support.spec.ts` (guest → admin note/reply → guest link and reply; signed-in customer ↔ admin;
  other account 404; honeypot and fill-time refusals). The Playwright config sets `E2E_MAIL_OUTBOX`.
