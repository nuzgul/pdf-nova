// Read-only business numbers (visitors, tool runs, paywall, accounts, billing, Stripe) for docs/GROWTH_STRATEGY_200.md.
// Runs INSIDE the app container, like decision-metrics.mjs:
//   ssh -i ~/.ssh/saber_vps debian@vps-f0163614.vps.ovh.net \
//     'sudo docker exec -i pdf-nova-app-1 node --input-type=module -' < scripts/business-metrics.mjs
// Prints JSON. No e-mail, name, IP, key or document data is printed. Stripe: GET only.
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(process.env.AUTH_DB_PATH ?? '/app/data/auth.sqlite', { readOnly: true });
const out = {};
const q = (sql, ...a) => {
  try {
    return db.prepare(sql).all(...a);
  } catch (e) {
    return { error: String(e.message).slice(0, 120) };
  }
};
const dayAgo = (n) => new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
const BOTS = "('CN','SG','HK')";

out.now = new Date().toISOString();
out.tables = q("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").map?.((r) => r.name);

// Visitors per ISO week (daily-salted hashes: one row = one visitor-day)
out.visitorDaysByWeek = q(
  `SELECT strftime('%Y-%W', day) AS week, COUNT(*) AS visitorDays, SUM(views) AS views, SUM(pricing) AS pricingVisitors,
          SUM(CASE WHEN country IN ${BOTS} THEN 1 ELSE 0 END) AS botCountryVisitorDays,
          SUM(CASE WHEN user_id IS NOT NULL THEN 1 ELSE 0 END) AS signedIn
   FROM visitor_day WHERE day >= ? GROUP BY week ORDER BY week`,
  dayAgo(84),
);
out.visitorDays30 = q(
  `SELECT COUNT(*) AS visitorDays, SUM(views) AS views, SUM(pricing) AS pricingVisitors,
          SUM(CASE WHEN country IN ${BOTS} THEN 0 ELSE 1 END) AS nonBotCountry,
          SUM(CASE WHEN country IN ${BOTS} THEN 0 ELSE pricing END) AS pricingNonBot
   FROM visitor_day WHERE day >= ?`,
  dayAgo(30),
);
out.countries30 = q(
  `SELECT country, COUNT(*) AS visitorDays, SUM(views) AS views FROM visitor_day WHERE day >= ?
   GROUP BY country ORDER BY visitorDays DESC LIMIT 15`,
  dayAgo(30),
);

// Tool runs
for (const d of [7, 30, 90]) {
  out[`runs${d}`] = q(
    `SELECT outcome, COUNT(*) AS n, COUNT(DISTINCT visitor) AS visitorDays FROM tool_run WHERE day >= ? GROUP BY outcome`,
    dayAgo(d),
  );
}
out.runsByTool30 = q(
  `SELECT tool, SUM(outcome='ok') AS ok, COUNT(*) AS total, COUNT(DISTINCT visitor) AS visitorDays
   FROM tool_run WHERE day >= ? GROUP BY tool ORDER BY ok DESC LIMIT 25`,
  dayAgo(30),
);
out.runsByTool90 = q(
  `SELECT tool, SUM(outcome='ok') AS ok, COUNT(DISTINCT visitor) AS visitorDays
   FROM tool_run WHERE day >= ? GROUP BY tool ORDER BY ok DESC LIMIT 25`,
  dayAgo(90),
);
out.runsByWeek = q(
  `SELECT strftime('%Y-%W', day) AS week, SUM(outcome='ok') AS ok, COUNT(DISTINCT visitor) AS visitorDays
   FROM tool_run WHERE day >= ? GROUP BY week ORDER BY week`,
  dayAgo(84),
);
out.runsByPlan30 = q(
  `SELECT COALESCE(plan,'guest') AS plan, SUM(outcome='ok') AS ok FROM tool_run WHERE day >= ? GROUP BY 1`,
  dayAgo(30),
);

// Aggregated dimensions (pages, sources, languages, devices …)
const dims = q(`SELECT DISTINCT dim FROM analytics_daily`);
out.dims = {};
if (Array.isArray(dims))
  for (const { dim } of dims)
    out.dims[dim] = q(
      `SELECT key, SUM(n) AS n FROM analytics_daily WHERE dim = ? AND day >= ? GROUP BY key ORDER BY n DESC LIMIT 25`,
      dim,
      dayAgo(30),
    );

// Limit hits (paywall / upgrade interest)
out.limitHits30 = q(
  `SELECT kind, tool, COALESCE(plan,'guest') AS plan, COUNT(*) AS visitorDays, SUM(n) AS hits
   FROM limit_hit WHERE day >= ? GROUP BY kind, tool, 3 ORDER BY hits DESC LIMIT 30`,
  dayAgo(30),
);
out.limitHitsSinceNewPrices = q(
  `SELECT day, kind, tool, COUNT(*) AS visitorDays, SUM(n) AS hits FROM limit_hit WHERE day >= '2026-12-12'
   GROUP BY day, kind, tool ORDER BY day`,
);
out.freeQuota = q(`SELECT COUNT(*) AS rows FROM free_quota`);
out.freeQuotaCols = q(`PRAGMA table_info(free_quota)`).map?.((c) => c.name);

// Visitor log (30 days): what real (non-CN/SG/HK) visitors open
out.logTopPages = q(
  `SELECT page, COUNT(*) AS views, COUNT(DISTINCT ip) AS ips FROM visitor_log
   WHERE (country IS NULL OR country NOT IN ${BOTS}) GROUP BY page ORDER BY ips DESC LIMIT 30`,
);
out.logStatus = q(`SELECT status, COUNT(*) AS n FROM visitor_log GROUP BY status`);
out.logDistinctIps = q(
  `SELECT COUNT(DISTINCT ip) AS ips, COUNT(*) AS views,
          COUNT(DISTINCT CASE WHEN tool IS NOT NULL AND tool != '' THEN ip END) AS ipsOnToolPages
   FROM visitor_log WHERE (country IS NULL OR country NOT IN ${BOTS})`,
);
// Returning real visitors: IPs seen on 2+ different days (30-day log)
out.logReturning = q(
  `SELECT SUM(days >= 2) AS ipsOn2PlusDays, SUM(days >= 4) AS ipsOn4PlusDays, COUNT(*) AS ips FROM (
     SELECT ip, COUNT(DISTINCT day) AS days FROM visitor_log
     WHERE (country IS NULL OR country NOT IN ${BOTS}) GROUP BY ip)`,
);

// Accounts
const userCols = q(`PRAGMA table_info(user)`).map?.((c) => c.name) ?? [];
out.userCols = userCols.filter((c) => !/mail|name|image|password/i.test(c));
out.users = q(`SELECT COUNT(*) AS n FROM user`);
if (userCols.includes('plan')) out.usersByPlan = q(`SELECT plan, COUNT(*) AS n FROM user GROUP BY plan`);
if (userCols.includes('emailVerified'))
  out.usersVerified = q(`SELECT emailVerified AS verified, COUNT(*) AS n FROM user GROUP BY 1`);
if (userCols.includes('createdAt'))
  out.usersByMonth = q(
    `SELECT substr(CASE WHEN typeof(createdAt)='integer' THEN datetime(createdAt/1000,'unixepoch') ELSE createdAt END,1,7) AS month,
            COUNT(*) AS n FROM user GROUP BY 1 ORDER BY 1`,
  );

// Billing tables
out.billing = {
  customers: q(`SELECT COUNT(*) AS n FROM billing_customer`),
  subscriptions: q(`SELECT product, status, COUNT(*) AS n FROM billing_subscription GROUP BY 1,2`),
  payments: q(
    `SELECT product, kind, status, livemode, COUNT(*) AS n, SUM(amount) AS cents FROM billing_payment GROUP BY 1,2,3,4`,
  ),
  events: q(
    `SELECT type, result, COUNT(*) AS n, MAX(datetime(created,'unixepoch')) AS last FROM billing_event GROUP BY 1,2 ORDER BY last DESC LIMIT 30`,
  ),
  grants: q(`SELECT plan, COUNT(*) AS n FROM entitlement_grant GROUP BY plan`),
  reconcile: q(
    `SELECT datetime(at/1000,'unixepoch') AS at, mode, checked, changed, errors FROM billing_reconcile ORDER BY at DESC LIMIT 3`,
  ),
};

// Stripe (read-only GETs)
const key = process.env.STRIPE_SECRET_KEY;
const stripe = { mode: key ? (key.startsWith('sk_live_') ? 'live' : 'test') : 'no key' };
const get = async (path) => {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  if (!res.ok) return { httpError: res.status };
  return res.json();
};
if (key)
  try {
    const acct = await get('account');
    stripe.account = {
      charges_enabled: acct.charges_enabled,
      payouts_enabled: acct.payouts_enabled,
      details_submitted: acct.details_submitted,
      country: acct.country,
      default_currency: acct.default_currency,
      requirements_due: acct.requirements?.currently_due?.length ?? null,
      requirements_past_due: acct.requirements?.past_due?.length ?? null,
      disabled_reason: acct.requirements?.disabled_reason ?? null,
      capabilities: acct.capabilities ?? null,
    };
    const prices = await get('prices?active=true&limit=100&expand[]=data.product');
    stripe.prices = prices.data?.map((p) => ({
      idTail: p.id.slice(-6),
      lookup_key: p.lookup_key,
      amount: p.unit_amount,
      currency: p.currency,
      type: p.type,
      interval: p.recurring?.interval ?? null,
      product: p.product?.name,
      productActive: p.product?.active,
      livemode: p.livemode,
      tax_behavior: p.tax_behavior,
    }));
    const envPrices = Object.entries(process.env)
      .filter(([k, v]) => /STRIPE.*PRICE/i.test(k) && v)
      .map(([k, v]) => ({ env: k, idTail: v.slice(-6) }));
    stripe.envPriceVars = envPrices;
    const active = new Set((prices.data ?? []).map((p) => p.id.slice(-6)));
    stripe.envPricesAllActive = envPrices.every((e) => active.has(e.idTail));
    const hooks = await get('webhook_endpoints?limit=20');
    stripe.webhooks = hooks.data?.map((h) => ({
      host: new URL(h.url).host,
      path: new URL(h.url).pathname,
      status: h.status,
      livemode: h.livemode,
      api_version: h.api_version,
      events: h.enabled_events,
    }));
    stripe.webhookSecretSet = Boolean(process.env.STRIPE_WEBHOOK_SECRET);
    const since = Math.floor((Date.now() - 120 * 86_400_000) / 1000);
    const sessions = await get(`checkout/sessions?limit=100&created[gte]=${since}`);
    stripe.checkoutSessions120d = sessions.data?.map((s) => ({
      created: new Date(s.created * 1000).toISOString().slice(0, 16),
      mode: s.mode,
      status: s.status,
      payment_status: s.payment_status,
      amount_total: s.amount_total,
      currency: s.currency,
      locale: s.locale,
      hasCustomer: Boolean(s.customer),
      automatic_tax: s.automatic_tax?.enabled,
      consent: s.consent_collection?.terms_of_service ?? null,
      pm_types: s.payment_method_types,
      livemode: s.livemode,
    }));
    const events = await get('events?limit=100');
    const byType = {};
    for (const e of events.data ?? []) {
      byType[e.type] ??= { n: 0, pending: 0, last: 0 };
      byType[e.type].n++;
      byType[e.type].pending += e.pending_webhooks;
      byType[e.type].last = Math.max(byType[e.type].last, e.created);
    }
    stripe.recentEvents = Object.entries(byType).map(([type, v]) => ({
      type,
      n: v.n,
      pendingWebhooks: v.pending,
      last: new Date(v.last * 1000).toISOString().slice(0, 16),
    }));
    const customers = await get('customers?limit=100');
    stripe.customers = customers.data?.length;
    const subs = await get('subscriptions?status=all&limit=100');
    stripe.subscriptions = subs.data?.map((s) => ({
      status: s.status,
      created: new Date(s.created * 1000).toISOString().slice(0, 10),
    }));
    const charges = await get('charges?limit=100');
    stripe.charges = charges.data?.map((c) => ({
      amount: c.amount,
      status: c.status,
      paid: c.paid,
      created: new Date(c.created * 1000).toISOString().slice(0, 10),
    }));
    const pmc = await get('payment_method_configurations?limit=5');
    stripe.paymentMethods = pmc.data?.map((c) => ({
      name: c.name,
      active: c.active,
      is_default: c.is_default,
      on: Object.entries(c)
        .filter(([, v]) => v && typeof v === 'object' && v.available === true)
        .map(([k]) => k),
    }));
    const tax = await get('tax/settings');
    stripe.tax = { status: tax.status, httpError: tax.httpError };
  } catch (e) {
    stripe.error = String(e.message).slice(0, 160);
  }
out.stripe = stripe;
out.env = {
  FREE_DAILY_LIMITS: process.env.FREE_DAILY_LIMITS ?? '(unset)',
  ANONYMOUS_PLAN: process.env.ANONYMOUS_PLAN ?? '(unset)',
  ADSENSE: Boolean(process.env.ADSENSE_PUBLISHER_ID),
  AI: Boolean(process.env.GROQ_API_KEY)
    ? 'groq'
    : Boolean(process.env.ANTHROPIC_API_KEY)
      ? 'anthropic'
      : 'none',
  CLOUDCONVERT: Boolean(process.env.CLOUDCONVERT_API_KEY),
};
console.log(JSON.stringify(out));
