import type { DatabaseSync } from 'node:sqlite';

type Row = Record<string, unknown>;

/** The most rows of one log-like table in the export (newest first), so one huge history cannot stall the server. */
const MAX_LOG_ROWS = 20_000;

/**
 * Everything the database holds about one person, for the "Download my data" export (GDPR Art. 15 and 20).
 * Explicit column lists on purpose: password hashes, two-factor secrets and backup codes, sign-in provider
 * tokens, session tokens, support-link hashes, staff notes and other people's data are never selected.
 * Every query is bound to the user id.
 */
export function exportAccountData(db: DatabaseSync, userId: string, now = new Date()): Row {
  const all = (sql: string, ...params: (string | number)[]) => db.prepare(sql).all(...params) as Row[];
  const user = db
    .prepare(
      `SELECT id, name, email, emailVerified, plan, locale, theme, twoFactorEnabled, suspended, createdAt, updatedAt
       FROM user WHERE id = ?`,
    )
    .get(userId) as Row | undefined;
  if (!user) return { exportedAt: now.toISOString(), account: null };

  const tickets = all(
    `SELECT id, ref, name, email, locale, subject, category, priority, status, created_at, updated_at, closed_at
     FROM support_ticket WHERE user_id = ? ORDER BY id`,
    userId,
  );
  const supportTickets = tickets.map((ticket) => {
    const messages = all(
      `SELECT id, author_type, body, created_at FROM support_message
       WHERE ticket_id = ? AND internal = 0 ORDER BY id`,
      ticket.id as number,
    );
    return {
      ...ticket,
      id: undefined,
      messages: messages.map((message) => ({
        ...message,
        id: undefined,
        attachments: all(
          'SELECT original_name, mime, size, created_at FROM support_attachment WHERE message_id = ? ORDER BY id',
          message.id as number,
        ),
      })),
    };
  });

  return {
    exportedAt: now.toISOString(),
    account: user,
    // Which methods are linked (password, Google, …): never the hashes or provider tokens.
    signInMethods: all(
      'SELECT providerId, createdAt FROM account WHERE userId = ? ORDER BY createdAt',
      userId,
    ),
    sessions: all(
      'SELECT createdAt, expiresAt, ipAddress, userAgent FROM session WHERE userId = ? ORDER BY createdAt',
      userId,
    ),
    billing: {
      customers: all('SELECT stripe_customer_id, created_at FROM billing_customer WHERE user_id = ?', userId),
      subscriptions: all(
        `SELECT id, product, price_id, status, amount, currency, current_period_end, cancel_at_period_end,
                canceled_at, livemode, created_at, updated_at
         FROM billing_subscription WHERE user_id = ? ORDER BY created_at`,
        userId,
      ),
      payments: all(
        `SELECT id, product, kind, subscription_id, invoice_id, charge_id, amount, currency, status,
                amount_refunded, disputed, receipt_url, invoice_url, livemode, created_at
         FROM billing_payment WHERE user_id = ? ORDER BY created_at`,
        userId,
      ),
      grants: all('SELECT plan, reason, created_at FROM entitlement_grant WHERE user_id = ?', userId),
    },
    supportTickets,
    // Staff actions about this account; who acted is not included.
    adminActionsAboutYou: all(
      `SELECT at, action, result, summary FROM admin_audit
       WHERE target_type = 'user' AND target_id = ? ORDER BY id`,
      userId,
    ),
    // The saved invoice signature (PNG, base64).
    invoiceSignature: all(
      'SELECT png, width, height, updated_at FROM user_signature WHERE user_id = ?',
      userId,
    ).map((row) => ({ ...row, png: Buffer.from(row.png as Uint8Array).toString('base64') })),
    usage: {
      aiAndConversionEvents: all(
        `SELECT at, kind, tool, provider, model, outcome, error_code, duration_ms, input_tokens, output_tokens, plan
         FROM usage_event WHERE user_id = ? ORDER BY id DESC LIMIT ${MAX_LOG_ROWS}`,
        userId,
      ),
      toolRuns: all(
        `SELECT at, tool, outcome, retry, plan FROM tool_run
         WHERE user_id = ? ORDER BY at DESC LIMIT ${MAX_LOG_ROWS}`,
        userId,
      ),
      limitHits: all('SELECT day, kind, tool, plan, n FROM limit_hit WHERE user_id = ? ORDER BY day', userId),
      pageViewsPerDay: all('SELECT day, plan, views FROM visitor_day WHERE user_id = ? ORDER BY day', userId),
      visitLog: all(
        `SELECT at, ip, country, page, tool, status, plan FROM visitor_log
         WHERE user_id = ? ORDER BY at DESC LIMIT ${MAX_LOG_ROWS}`,
        userId,
      ),
    },
  };
}
