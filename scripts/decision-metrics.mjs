// Read-only numbers for the 2026-11-25 decision report (docs/DECISION_2026-11-25.md), trailing 7 days.
// Runs INSIDE the app container (the Stripe SDK is bundled there, so this uses plain fetch):
//   ssh -i ~/.ssh/saber_vps debian@vps-f0163614.vps.ovh.net \
//     'sudo docker exec -i pdf-nova-app-1 node --input-type=module -' < scripts/decision-metrics.mjs
// Prints one JSON line. Stripe is only read (GET); no key, name or address is printed.
import { DatabaseSync } from 'node:sqlite';

const DAYS = 7;
const since = Date.now() - DAYS * 86_400_000;

const db = new DatabaseSync(process.env.AUTH_DB_PATH ?? '/app/data/auth.sqlite', { readOnly: true });
const ok = "FROM tool_run WHERE outcome = 'ok' AND at >= ?";
const completedToolRuns = db.prepare(`SELECT COUNT(*) AS n ${ok}`).get(since).n;
const topTools = db
  .prepare(`SELECT tool, COUNT(*) AS n ${ok} GROUP BY tool ORDER BY n DESC LIMIT 5`)
  .all(since);

// A "checkout start" = a Stripe Checkout Session created by the site, paid or not.
const checkoutStarts = { sessions: null, paid: null, mode: null, error: null };
const key = process.env.STRIPE_SECRET_KEY;
if (!key) checkoutStarts.error = 'STRIPE_SECRET_KEY is not set';
else
  try {
    let sessions = 0;
    let paid = 0;
    let after = '';
    for (;;) {
      const url = `https://api.stripe.com/v1/checkout/sessions?limit=100&created[gte]=${Math.floor(since / 1000)}${after}`;
      const res = await fetch(url, { headers: { Authorization: `Bearer ${key}` } });
      if (!res.ok) throw new Error(`Stripe answered HTTP ${res.status}`);
      const page = await res.json();
      sessions += page.data.length;
      paid += page.data.filter((s) => s.payment_status === 'paid').length;
      if (!page.has_more) break;
      after = `&starting_after=${page.data.at(-1).id}`;
    }
    Object.assign(checkoutStarts, { sessions, paid, mode: key.startsWith('sk_live_') ? 'live' : 'test' });
  } catch (error) {
    checkoutStarts.error = String(error.message).slice(0, 80);
  }

console.log(
  JSON.stringify({
    days: DAYS,
    since: new Date(since).toISOString(),
    completedToolRuns,
    topTools,
    checkoutStarts,
  }),
);
