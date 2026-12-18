import { describe, expect, it } from 'vitest';
import type { Locale } from '@/i18n/config';
import { resolveAuthSettings } from '@/services/auth/config';
import { openAuthDatabase } from '@/services/auth/database';
import { createMigratedAuth } from '@/services/auth/instance';
import {
  audienceReport,
  countryReport,
  dayOf,
  ensureAnalyticsSchema,
  hiddenAddresses,
  isHiddenIp,
  setHiddenAddress,
  isAdminAccount,
  deviceOf,
  osOf,
  browserOf,
  funnelReport,
  limitReport,
  recordFunnel,
  normalizePage,
  parseHit,
  sourceOf,
  previousPeriod,
  recordHit,
  resolvePeriod,
  skipRequest,
  toolReport,
  topTool,
  visitorReport,
  visitorLog,
  weeklyTrend,
  type LogFilter,
  type Requester,
} from './analytics';

async function setup() {
  const status = resolveAuthSettings(
    { NODE_ENV: 'production', AUTH_SECRET: 'analytics-test-secret-'.padEnd(48, 'x') },
    { url: 'http://localhost:3000', basePath: '' },
  );
  if (!status.configured) throw new Error('not configured');
  const db = openAuthDatabase(':memory:');
  await createMigratedAuth(status.settings, db);
  return db;
}

const T = Date.parse('2026-10-17T10:00:00Z'); // Saturday, 12:00 in Paris
const MIN = 60_000;
const guest = (
  address = '203.0.113.1',
  userAgent = 'Firefox/140',
  country: string | null = null,
): Requester => ({
  address,
  ip: address,
  country,
  userAgent,
  userId: null,
  plan: null,
});
const member = (userId: string, plan: 'free' | 'pro', address = '198.51.100.7'): Requester => ({
  address,
  ip: address,
  country: 'FR',
  userAgent: 'Chrome/141',
  userId,
  plan,
});
let n = 0;
const runId = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
/** A page view; `id` null = a beacon from before view ids (always counted). */
const view = (path = '/', locale: Locale = 'en', source: string | null = null, id: string | null = null) =>
  ({ kind: 'view', id, path, locale, source }) as const;
const run = (tool: string, outcome: 'ok' | 'error' = 'ok', id = runId()) =>
  ({ kind: 'run', id, tool, outcome }) as const;
const day = { from: '2026-10-17', to: '2026-10-17' };

describe('beacon validation', () => {
  const isTool = (s: string) => s === 'merge-pdf';
  it('accepts only known shapes and tools', () => {
    expect(parseHit({ kind: 'view' }, isTool)).toBeNull(); // no path
    expect(parseHit({ kind: 'view', path: '/fr/merge-pdf?file=secret.pdf' }, isTool)).toEqual(
      view('/merge-pdf', 'fr'),
    );
    const id = runId();
    expect(parseHit({ kind: 'run', id, tool: 'merge-pdf', outcome: 'ok' }, isTool)).toEqual(
      run('merge-pdf', 'ok', id),
    );
    expect(parseHit({ kind: 'run', id, tool: 'made-up-tool', outcome: 'ok' }, isTool)).toBeNull();
    expect(parseHit({ kind: 'run', id: 'x', tool: 'merge-pdf', outcome: 'ok' }, isTool)).toBeNull();
    expect(parseHit({ kind: 'run', id, tool: 'merge-pdf', outcome: 'maybe' }, isTool)).toBeNull();
    expect(parseHit({ kind: 'click' }, isTool)).toBeNull();
    expect(parseHit(null, isTool)).toBeNull();
  });

  it('drops bots and opted-out browsers', () => {
    const h = (o: Record<string, string>) => new Headers(o);
    expect(skipRequest(h({ 'user-agent': 'Mozilla/5.0 Firefox/140' }))).toBe(false);
    expect(skipRequest(h({ 'user-agent': 'Googlebot/2.1' }))).toBe(true);
    expect(skipRequest(h({ 'user-agent': 'HeadlessChrome/141' }))).toBe(true);
    expect(skipRequest(h({}))).toBe(true);
    expect(skipRequest(h({ 'user-agent': 'Firefox/140', 'sec-gpc': '1' }))).toBe(true);
    expect(skipRequest(h({ 'user-agent': 'Firefox/140', dnt: '1' }))).toBe(true);
  });
});

describe('reporting days', () => {
  it('uses calendar days in Europe/Paris (summer, winter, DST change)', () => {
    expect(dayOf(Date.parse('2026-10-17T21:59:59Z'))).toBe('2026-10-17'); // 23:59:59 CEST
    expect(dayOf(Date.parse('2026-10-17T22:00:00Z'))).toBe('2026-10-18'); // 00:00 CEST
    expect(dayOf(Date.parse('2026-12-31T22:59:59Z'))).toBe('2026-12-31'); // 23:59:59 CET
    expect(dayOf(Date.parse('2026-12-31T23:00:00Z'))).toBe('2027-01-01');
    expect(dayOf(Date.parse('2026-10-25T22:59:00Z'))).toBe('2026-10-25'); // the 25-hour day
  });

  it('resolves presets, custom ranges and the previous period', () => {
    expect(resolvePeriod({ range: 'today' }, T)).toEqual({ key: 'today', ...day });
    expect(resolvePeriod({}, T)).toEqual({ key: '7d', from: '2026-10-11', to: '2026-10-17' });
    expect(resolvePeriod({ range: '30d' }, T)).toEqual({ key: '30d', from: '2026-09-18', to: '2026-10-17' });
    // Swapped, future end clamped to today.
    expect(resolvePeriod({ range: 'custom', from: '2026-12-01', to: '2026-10-01' }, T)).toEqual({
      key: 'custom',
      from: '2026-10-01',
      to: '2026-10-17',
    });
    // Invalid dates fall back to 7 days; spans over 366 days are cut.
    expect(resolvePeriod({ range: 'custom', from: '2026-02-30', to: '2026-10-01' }, T).key).toBe('7d');
    expect(resolvePeriod({ range: 'custom', from: '2020-01-01', to: '2026-10-17' }, T).from).toBe(
      '2025-10-17',
    );
    expect(previousPeriod({ from: '2026-10-11', to: '2026-10-17' })).toEqual({
      from: '2026-10-04',
      to: '2026-10-10',
    });
    expect(previousPeriod(day)).toEqual({ from: '2026-10-16', to: '2026-10-16' });
  });
});

describe('visitors', () => {
  it('counts unique visitors per day, guests and members by plan', async () => {
    const db = await setup();
    recordHit(db, view(), guest(), T);
    recordHit(db, view(), guest(), T + MIN); // same browser, same day
    recordHit(db, view(), guest('203.0.113.1', 'Safari/18'), T); // other browser behind the same IP
    recordHit(db, view(), member('u1', 'free'), T);
    recordHit(db, view(), member('u2', 'pro', '192.0.2.9'), T);
    const r = visitorReport(db, day);
    expect(r.now).toEqual({ views: 5, sessions: 4, visitors: 4, guests: 2, members: 2 });
    expect(r.activeByPlan).toEqual({ free: 1, pro: 1, enterprise: 0 });
    expect(r.dailyVisitors).toEqual([{ day: '2026-10-17', value: 4 }]);
    // Nothing stored that identifies the browser: no address, no user agent, only a 32-char hash.
    const rows = db.prepare('SELECT * FROM visitor_day').all() as Record<string, unknown>[];
    expect(JSON.stringify(rows)).not.toMatch(/203\.0|Firefox|Safari/);
    expect(rows.every((row) => /^[0-9a-f]{32}$/.test(String(row.visitor)))).toBe(true);
  });

  it('keys accounts by id (shared IP + browser stays separate); the daily key is deleted the next day', async () => {
    const db = await setup();
    const who = { ...guest(), userAgent: 'Chrome/141' };
    recordHit(db, view(), who, T);
    recordHit(db, view(), { ...who, userId: 'u9', plan: 'free' }, T + MIN);
    recordHit(db, view(), { ...who, userId: 'u8', plan: 'pro' }, T + MIN); // same IP and browser
    recordHit(db, view(), { ...who, userId: 'u9', plan: 'pro' }, T + 2 * MIN); // upgraded today
    expect(visitorReport(db, day).now).toEqual({ views: 4, sessions: 3, visitors: 3, guests: 1, members: 2 });
    expect(visitorReport(db, day).activeByPlan).toEqual({ free: 0, pro: 2, enterprise: 0 });
    recordHit(db, view(), who, T + 86_400_000);
    recordHit(db, view(), { ...who, userId: 'u9', plan: 'pro' }, T + 86_400_000);
    const salts = db.prepare('SELECT day FROM analytics_salt').all() as { day: string }[];
    expect(salts.map((s) => s.day)).toEqual(['2026-10-18']);
    // A guest gets a new key each day; an account is still one member over both days.
    const both = visitorReport(db, { from: '2026-10-17', to: '2026-10-18' }).now;
    expect(both).toMatchObject({ guests: 2, members: 2 });
  });

  it('counts registrations per Paris day', async () => {
    const db = await setup();
    const insert = db.prepare(
      "INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, plan) VALUES (?, 'n', ?, 1, ?, ?, ?)",
    );
    const add = (id: string, iso: string, plan = 'free') => insert.run(id, `${id}@x.test`, iso, iso, plan);
    add('a', '2026-10-16T21:59:00.000Z'); // 23:59 on the 16th in Paris
    add('b', '2026-10-16T22:00:00.000Z'); // 00:00 on the 17th in Paris
    add('c', '2026-10-17T08:00:00.000Z', 'pro');
    const r = visitorReport(db, day);
    expect(r.newAccounts).toBe(2);
    expect(r.newAccountsPrev).toBe(1);
    expect(r.accounts).toBe(3);
    expect(r.accountsByPlan).toEqual({ free: 2, pro: 1, enterprise: 0 });
  });
});

describe('tool runs', () => {
  it('separates ok, failed and retries, ignores resent beacons and segments by plan', async () => {
    const db = await setup();
    const g = guest();
    recordHit(db, run('compress-pdf', 'error'), g, T);
    recordHit(db, run('compress-pdf', 'ok'), g, T + 2 * MIN); // retry after a failure
    recordHit(db, run('compress-pdf', 'ok'), g, T + 20 * MIN); // not a retry: last failure > 10 min ago
    const resent = run('merge-pdf');
    recordHit(db, resent, member('u1', 'free'), T);
    recordHit(db, resent, member('u1', 'free'), T + 1000); // same id → ignored
    recordHit(db, run('merge-pdf'), member('u2', 'pro', '192.0.2.9'), T);
    recordHit(db, run('merge-pdf'), member('u2', 'pro', '192.0.2.9'), T + MIN);
    const r = toolReport(db, day);
    expect(r.ok).toBe(5);
    expect(r.failed).toBe(1);
    expect(r.retries).toBe(1);
    expect(r.bySegment).toEqual({ guest: 2, free: 1, pro: 2, enterprise: 0 });
    expect(r.tools.map((t) => t.tool)).toEqual(['merge-pdf', 'compress-pdf']);
    expect(r.tools[0]).toMatchObject({ ok: 3, failed: 0, visitors: 2, members: 2, prevOk: 0 });
    expect(r.tools[1]).toMatchObject({ ok: 2, failed: 1, retries: 1, visitors: 1, members: 0 });
    expect(r.daily.ok).toEqual([{ day: '2026-10-17', value: 5 }]);
    expect(r.daily.failed).toEqual([{ day: '2026-10-17', value: 1 }]);
    expect(topTool(db, day)).toEqual({ tool: 'merge-pdf', ok: 3 });
    // A run counts the visitor (tab left open) but is not a page view.
    expect(visitorReport(db, day).now.views).toBe(0);
  });

  it('compares with the previous period and builds weekly trends', async () => {
    const db = await setup();
    const D = 86_400_000;
    recordHit(db, run('split-pdf'), guest(), T - D);
    recordHit(db, run('split-pdf'), guest(), T - D + MIN);
    recordHit(db, run('split-pdf'), guest(), T);
    const r = toolReport(db, day);
    expect(r.tools[0]).toMatchObject({ tool: 'split-pdf', ok: 1, prevOk: 2 });
    expect(r.prevOk).toBe(2);
    expect(topTool(db, { from: '2026-10-18', to: '2026-10-18' })).toBeNull();
    // 2026-10-17 is a Saturday: its week starts Monday 2026-10-12.
    const weekly = weeklyTrend(db, '2026-10-17', 2);
    expect(weekly.runs).toEqual([
      { day: '2026-10-05', value: 0 },
      { day: '2026-10-12', value: 3 },
    ]);
    expect(weekly.visitors.at(-1)?.value).toBe(2); // one browser, two days → two visitor-days
  });

  it('reports from indexes and stays fast with many rows', async () => {
    const db = await setup();
    const insert = db.prepare(
      "INSERT INTO tool_run (id, at, day, tool, outcome, retry, visitor, user_id, plan) VALUES (?, 0, ?, ?, 'ok', 0, ?, NULL, NULL)",
    );
    const tools = ['merge-pdf', 'split-pdf', 'compress-pdf', 'ocr-pdf', 'pdf-to-word'];
    db.exec('BEGIN');
    for (let i = 0; i < 60_000; i++)
      insert.run(
        `r${i}`,
        `2026-${String(1 + (i % 9)).padStart(2, '0')}-1${i % 10}`,
        tools[i % 5],
        `v${i % 3000}`,
      );
    db.exec('COMMIT');
    const plan = (sql: string) =>
      (db.prepare(`EXPLAIN QUERY PLAN ${sql}`).all('2026-10-11', '2026-10-17') as { detail: string }[])
        .map((r) => r.detail)
        .join(' | ');
    expect(
      plan("SELECT tool, SUM(outcome = 'ok') FROM tool_run WHERE day BETWEEN ? AND ? GROUP BY tool"),
    ).toMatch(/tool_run_day/);
    expect(plan('SELECT COUNT(*) FROM visitor_day WHERE day BETWEEN ? AND ?')).toMatch(/PRIMARY KEY|USING/);
    const started = performance.now();
    toolReport(db, { from: '2026-01-01', to: '2026-09-30' });
    // The query plans above prove the indexes are used; this only catches a pathological slowdown, with room
    // for a busy test machine (1.5 s failed under a parallel run).
    expect(performance.now() - started).toBeLessThan(5000);
  });
});

describe('pages, sources, languages and devices', () => {
  const isTool = (s: string) => s === 'merge-pdf';
  it('keeps only known routes, never ids, tokens or query strings', () => {
    expect(normalizePage('/', isTool)).toEqual({ path: '/', locale: 'en' });
    expect(normalizePage('/ar', isTool)).toEqual({ path: '/', locale: 'ar' });
    expect(normalizePage('/merge-pdf', isTool)).toEqual({ path: '/merge-pdf', locale: 'en' });
    expect(normalizePage('/de/pricing#faq', isTool)).toEqual({ path: '/pricing', locale: 'de' });
    expect(normalizePage('/blog/how-to-merge', isTool).path).toBe('/blog/how-to-merge');
    expect(normalizePage('/support/T-123456?token=abc', isTool).path).toBe('/support/…');
    expect(normalizePage('/reset-password?token=secret', isTool).path).toBe('/reset-password');
    expect(normalizePage('/wp-admin/install.php', isTool).path).toBe('(other)');
    expect(normalizePage('/Blog/Bad_Slug!', isTool).path).toBe('(other)');
  });

  it('reduces the referrer to a host name and recognises devices', () => {
    expect(sourceOf('https://www.google.com/search?q=private+words', 'pdf-nova.com')).toBe('google.com');
    expect(sourceOf('https://pdf-nova.com/tools', 'pdf-nova.com')).toBeNull();
    expect(sourceOf('android-app://com.google.android.gm/', 'pdf-nova.com')).toBe('com.google.android.gm');
    expect(sourceOf('not a url', 'pdf-nova.com')).toBeNull();
    expect(sourceOf('', 'pdf-nova.com')).toBeNull();
    const landing = { kind: 'view', path: '/', landing: true };
    expect(parseHit({ ...landing, ref: '' }, isTool, 'pdf-nova.com')).toMatchObject({ source: 'direct' });
    expect(parseHit({ ...landing, ref: 'https://bing.com/x' }, isTool, 'pdf-nova.com')).toMatchObject({
      source: 'bing.com',
    });
    expect(parseHit({ kind: 'view', path: '/', ref: 'https://bing.com/x' }, isTool)).toMatchObject({
      source: null,
    });
    // A link's own label wins over the referrer (apps send none); only a host name is ever kept.
    const from = (src: unknown, ref = '') =>
      (parseHit({ ...landing, ref, src }, isTool, 'pdf-nova.com') as { source: string }).source;
    expect(from('YouTube.com')).toBe('youtube.com');
    expect(from('www.linkedin.com', 'https://bing.com/x')).toBe('linkedin.com');
    expect(from('spring sale <script>', 'https://bing.com/x')).toBe('bing.com');
    expect(from('newsletter')).toBe('direct');
    expect(from('pdf-nova.com')).toBe('direct');
    expect(from(null)).toBe('direct');
    expect(from('a.b/c?d=e')).toBe('direct');
    expect(deviceOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/141')).toBe('desktop');
    expect(deviceOf('Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/141 Mobile Safari')).toBe('mobile');
    expect(deviceOf('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Mobile/15E148')).toBe('mobile');
    expect(deviceOf('Mozilla/5.0 (iPad; CPU OS 18_0)')).toBe('tablet');
    expect(deviceOf('Mozilla/5.0 (Linux; Android 14; SM-X710) Chrome/141 Safari')).toBe('tablet');
    expect(osOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/141')).toBe('Windows');
    expect(osOf('Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/141 Mobile Safari')).toBe('Android');
    expect(osOf('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148')).toBe('iOS');
    expect(osOf('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)')).toBe('iPadOS');
    expect(osOf('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605')).toBe('macOS');
    expect(osOf('Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) Chrome/141')).toBe('ChromeOS');
    expect(osOf('Mozilla/5.0 (X11; Linux x86_64) Firefox/140')).toBe('Linux');
    expect(osOf('curl/8')).toBeNull();
    const chromeWin =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36';
    expect(browserOf(chromeWin)).toBe('Chrome 141');
    expect(browserOf(`${chromeWin} Edg/141.0.3537.57`)).toBe('Edge 141');
    expect(browserOf(`${chromeWin} OPR/123.0.0.0`)).toBe('Opera 123');
    expect(
      browserOf(
        'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36',
      ),
    ).toBe('Samsung Internet 28');
    expect(
      browserOf('Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0'),
    ).toBe('Firefox 140');
    expect(
      browserOf(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('Safari 26');
    expect(
      browserOf(
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15',
      ),
    ).toBe('Safari 18');
    expect(
      browserOf(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/141.0.7390.96 Mobile/15E148 Safari/604.1',
      ),
    ).toBe('Chrome 141');
    expect(
      browserOf(
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22G86 [FBAN/FBIOS;FBAV/530.0.0.43.109]',
      ),
    ).toBe('Facebook 530');
    expect(browserOf('Firefox/140')).toBe('Firefox 140');
    expect(browserOf('curl/8')).toBeNull();
  });

  it('counts page views per page and language, landings per source, devices per visitor', async () => {
    const db = await setup();
    const phone = guest('203.0.113.5', 'Mozilla/5.0 (iPhone) Mobile');
    recordHit(db, view('/merge-pdf', 'fr', 'google.com'), phone, T);
    recordHit(db, view('/pricing', 'fr'), phone, T + MIN);
    recordHit(db, view('/merge-pdf', 'en', 'direct'), guest(), T);
    recordHit(db, run('merge-pdf'), guest(), T + MIN);
    const a = audienceReport(db, day);
    expect(a.pages).toEqual([
      { key: '/merge-pdf', n: 2 },
      { key: '/pricing', n: 1 },
    ]);
    expect(a.locales).toEqual([
      { key: 'fr', n: 2 },
      { key: 'en', n: 1 },
    ]);
    expect(a.sources).toEqual([
      { key: 'direct', n: 1 },
      { key: 'google.com', n: 1 },
    ]);
    expect(a.devices).toEqual([
      { key: 'desktop', n: 1 },
      { key: 'mobile', n: 1 },
    ]);
  });
});

describe('upgrade funnel', () => {
  it('validates strictly and sanitizes the source', () => {
    const isTool = (s: string) => s === 'ask-pdf';
    expect(
      parseHit(
        { kind: 'funnel', step: 'buy', tool: 'ask-pdf', product: 'lifetime', src: 'WWW.Reddit.com' },
        isTool,
      ),
    ).toEqual({ kind: 'funnel', step: 'buy', tool: 'ask-pdf', product: 'lifetime', source: 'reddit.com' });
    expect(parseHit({ kind: 'funnel', step: 'paywall', src: 'javascript:x' }, isTool)).toEqual({
      kind: 'funnel',
      step: 'paywall',
      tool: null,
      product: null,
      source: null,
    });
    for (const bad of [{ step: 'checkout' }, { step: 'buy', tool: 'nope' }, { step: 'buy', product: 'free' }])
      expect(parseHit({ kind: 'funnel', ...bad }, isTool)).toBeNull();
  });

  it('counts each step under its key without any visitor data', async () => {
    const db = await setup();
    recordFunnel(db, 'paywall', { tool: 'ask-pdf', product: 'lifetime', source: 'reddit.com' }, T);
    recordFunnel(db, 'paywall', { tool: 'ask-pdf', product: 'lifetime', source: 'reddit.com' }, T);
    recordFunnel(db, 'checkout', { product: 'lifetime' }, T);
    const day = dayOf(T);
    expect(funnelReport(db, { from: day, to: day })).toEqual([
      { step: 'paywall', tool: 'ask-pdf', product: 'lifetime', source: 'reddit.com', n: 2 },
      { step: 'checkout', tool: '-', product: 'lifetime', source: 'direct', n: 1 },
    ]);
  });
});

describe('Pro limits', () => {
  it('accepts only known limits and tools', () => {
    const isTool = (s: string) => s === 'ask-pdf';
    expect(parseHit({ kind: 'limit', limit: 'upgrade', tool: 'ask-pdf' }, isTool)).toEqual({
      kind: 'limit',
      limit: 'upgrade',
      tool: 'ask-pdf',
    });
    expect(parseHit({ kind: 'limit', limit: 'free-money', tool: 'ask-pdf' }, isTool)).toBeNull();
    expect(parseHit({ kind: 'limit', limit: 'upgrade', tool: 'nope' }, isTool)).toBeNull();
  });

  it('counts visitors per limit and tool, and who opened Pricing the same day', async () => {
    const db = await setup();
    const a = guest('203.0.113.7');
    const b = member('u1', 'free');
    const limit = (tool: string, kind: 'upgrade' | 'file-size' | 'ai-daily' = 'upgrade') =>
      ({ kind: 'limit', limit: kind, tool }) as const;
    recordHit(db, limit('ask-pdf'), a, T);
    recordHit(db, limit('ask-pdf'), a, T + MIN); // same visitor again: one visitor, two refusals
    recordHit(db, view('/pricing'), a, T + 2 * MIN);
    recordHit(db, limit('ask-pdf'), b, T);
    recordHit(db, limit('word-to-pdf', 'file-size'), b, T);
    recordHit(db, view('/pricing'), member('u2', 'free', '192.0.2.1'), T); // pricing without a limit
    const r = limitReport(db, day);
    expect(r.rows).toEqual([
      { kind: 'upgrade', tool: 'ask-pdf', hits: 3, visitors: 2, guests: 1, pricing: 1 },
      { kind: 'file-size', tool: 'word-to-pdf', hits: 1, visitors: 1, guests: 0, pricing: 0 },
    ]);
    expect(r).toMatchObject({ visitors: 2, toPricing: 1, pricingVisitors: 2 });
    // A refusal is not a failed run.
    expect(toolReport(db, day).failed).toBe(0);
  });

  it('adds the pricing column to a visitor_day table from the first release', async () => {
    const db = await setup();
    expect(
      (db.prepare('PRAGMA table_info(visitor_day)').all() as { name: string }[]).map((c) => c.name),
    ).toContain('pricing');
  });
});

describe('pages, sessions and countries', () => {
  it('counts sessions with a 30-minute gap; a tool run keeps a session alive', async () => {
    const db = await setup();
    const g = guest();
    recordHit(db, view(), g, T);
    recordHit(db, view(), g, T + 10 * MIN);
    recordHit(db, run('merge-pdf'), g, T + 35 * MIN);
    recordHit(db, view(), g, T + 60 * MIN); // 25 min after the run: same session
    recordHit(db, view(), g, T + 120 * MIN); // new session
    expect(visitorReport(db, day).now).toMatchObject({ views: 4, sessions: 2, visitors: 1 });
  });

  it('groups visitors and runs by country with the top tool of each', async () => {
    const db = await setup();
    const de = guest('203.0.113.1', 'Firefox/140', 'DE');
    recordHit(db, view(), de, T);
    recordHit(db, run('split-pdf'), de, T);
    recordHit(db, run('merge-pdf'), de, T);
    recordHit(db, run('merge-pdf'), de, T);
    recordHit(db, view(), guest('203.0.113.2', 'Firefox/140', 'DE'), T);
    recordHit(db, view(), member('u1', 'free'), T); // FR
    recordHit(db, run('ocr-pdf', 'error'), member('u1', 'free'), T);
    recordHit(db, view(), guest('10.0.0.1'), T); // unknown
    expect(countryReport(db, day)).toEqual([
      { country: 'DE', visitors: 2, views: 2, ok: 3, failed: 0, top: 'merge-pdf' },
      { country: 'FR', visitors: 1, views: 1, ok: 0, failed: 1, top: null },
      { country: null, visitors: 1, views: 1, ok: 0, failed: 0, top: null },
    ]);
  });

  it('adds the new columns to tables from the first release without losing rows', async () => {
    const { DatabaseSync } = await import('node:sqlite');
    const db = new DatabaseSync(':memory:');
    db.exec(`CREATE TABLE visitor_day (day TEXT NOT NULL, visitor TEXT NOT NULL, user_id TEXT, plan TEXT,
      views INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, visitor)) WITHOUT ROWID;
      INSERT INTO visitor_day VALUES ('2026-10-17', 'v1', NULL, NULL, 3);
      CREATE TABLE tool_run (id TEXT PRIMARY KEY, at INTEGER NOT NULL, day TEXT NOT NULL, tool TEXT NOT NULL,
      outcome TEXT NOT NULL, retry INTEGER NOT NULL DEFAULT 0, visitor TEXT NOT NULL, user_id TEXT, plan TEXT);`);
    ensureAnalyticsSchema(db);
    ensureAnalyticsSchema(db); // idempotent
    expect(db.prepare('SELECT * FROM visitor_day').get()).toMatchObject({
      views: 3,
      sessions: 0,
      country: null,
    });
    const cols = (t: string) =>
      (db.prepare(`PRAGMA table_info(${t})`).all() as { name: string }[]).map((c) => c.name);
    expect(cols('tool_run')).toContain('country');
    expect(cols('visitor_log')).toEqual(expect.arrayContaining(['ip', 'country', 'event', 'status']));
  });
});

describe('admin accounts', () => {
  it('are recognised so their visits are never recorded', async () => {
    const db = await setup();
    const iso = new Date(T).toISOString();
    const insert = db.prepare(
      "INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, plan) VALUES (?, 'n', ?, 1, ?, ?, 'pro')",
    );
    insert.run('owner', 'owner@x.test', iso, iso);
    insert.run('customer', 'c@x.test', iso, iso);
    db.prepare(
      "INSERT INTO admin_member (user_id, role, status, created_at, updated_at) VALUES ('owner', 'SUPER_ADMIN', 'active', 0, 0)",
    ).run();
    expect(isAdminAccount(db, 'owner')).toBe(true);
    expect(isAdminAccount(db, 'customer')).toBe(false);
    expect(isAdminAccount(db, null)).toBe(false);
  });
});

describe('visitor log', () => {
  const base: LogFilter = { ...day, sort: 'at', desc: true, page: 1, pageSize: 50 };

  it('records IP, country, account, plan, page or tool and status; resent beacons once', async () => {
    const db = await setup();
    const iso = new Date(T).toISOString();
    db.prepare(
      "INSERT INTO user (id, name, email, emailVerified, createdAt, updatedAt, plan) VALUES ('u1', 'n', 'u1@x.test', 1, ?, ?, 'free')",
    ).run(iso, iso);
    const id = runId();
    recordHit(db, view('/merge-pdf', 'en', 'google.com', id), guest('203.0.113.5', 'Firefox/140', 'DE'), T);
    recordHit(
      db,
      view('/merge-pdf', 'en', 'google.com', id),
      guest('203.0.113.5', 'Firefox/140', 'DE'),
      T + 1000,
    ); // resent
    const r = run('merge-pdf', 'error');
    recordHit(db, r, member('u1', 'free'), T + MIN);
    recordHit(db, r, member('u1', 'free'), T + MIN + 1000); // resent
    const { rows, total } = visitorLog(db, base);
    expect(total).toBe(2);
    expect(rows[0]).toMatchObject({
      ip: '198.51.100.7',
      country: 'FR',
      userId: 'u1',
      email: 'u1@x.test',
      plan: 'free',
      tool: 'merge-pdf',
      page: null,
      status: 'error',
    });
    expect(rows[1]).toMatchObject({
      ip: '203.0.113.5',
      country: 'DE',
      device: 'desktop',
      os: null,
      browser: 'Firefox 140',
      source: 'google.com',
      userId: null,
      email: null,
      page: '/merge-pdf',
      tool: null,
      status: 'view',
    });
    expect(visitorReport(db, day).now.views).toBe(1);
    expect(toolReport(db, day).failed).toBe(1);
  });

  it('filters by IP prefix, country, user type, plan, tool, status; sorts and pages', async () => {
    const db = await setup();
    recordHit(db, view('/'), guest('203.0.113.5', 'A', 'DE'), T);
    recordHit(db, view('/'), guest('203.0.113.50', 'A', 'US'), T + 1);
    recordHit(db, view('/'), guest('2001:db8::1', 'A'), T + 2);
    recordHit(db, run('merge-pdf'), member('u1', 'free'), T + 3);
    recordHit(db, run('split-pdf', 'error'), member('u2', 'pro'), T + 4);
    const ips = (f: Partial<LogFilter>) => visitorLog(db, { ...base, ...f }).rows.map((r) => r.ip);
    expect(ips({ ip: '203.0.113.5' })).toEqual(['203.0.113.50', '203.0.113.5']);
    expect(ips({ ip: '203.0.113.5%' })).toEqual([]); // LIKE wildcards are literal
    expect(ips({ country: 'US' })).toEqual(['203.0.113.50']);
    expect(ips({ country: 'unknown' })).toEqual(['2001:db8::1']);
    expect(ips({ type: 'guest' })).toHaveLength(3);
    expect(ips({ type: 'registered' })).toHaveLength(2);
    expect(visitorLog(db, { ...base, plan: 'pro' }).rows.map((r) => r.tool)).toEqual(['split-pdf']);
    expect(visitorLog(db, { ...base, plan: 'free' }).rows.map((r) => r.tool)).toEqual(['merge-pdf']);
    expect(visitorLog(db, { ...base, tool: 'merge-pdf' }).total).toBe(1);
    expect(visitorLog(db, { ...base, status: 'view' }).total).toBe(3);
    expect(ips({ sort: 'ip', desc: false })[0]).toBe('198.51.100.7');
    expect(visitorLog(db, { ...base, pageSize: 2, page: 3 }).rows).toHaveLength(1);
    expect(visitorLog(db, { ...base, from: '2026-10-18', to: '2026-10-18' }).total).toBe(0);
  });

  it("leaves the owner's hidden addresses out (IPv6 by /64) and shows them again", async () => {
    const db = await setup();
    recordHit(db, view('/'), guest('203.0.113.5', 'A'), T);
    recordHit(db, view('/'), guest('203.0.113.50', 'A'), T + 1);
    recordHit(db, view('/'), guest('2001:db8:0:1::5', 'A'), T + 2);
    recordHit(db, view('/'), guest('2001:db8:0:2::5', 'A'), T + 3);
    recordHit(db, run('merge-pdf'), member('u1', 'free'), T + 4); // the member fixture's IP
    const ips = () => visitorLog(db, base).rows.map((r) => r.ip);
    expect(setHiddenAddress(db, '203.0.113.5', true, 1)).toBe(true);
    expect(setHiddenAddress(db, '203.0.113.5', true)).toBe(false);
    setHiddenAddress(db, '2001:db8:0:1::/64', true, 2);
    expect(hiddenAddresses(db)).toEqual(['203.0.113.5', '2001:db8:0:1::/64']);
    expect(ips()).toEqual(['198.51.100.7', '2001:db8:0:2::5', '203.0.113.50']);
    expect(visitorLog(db, base).total).toBe(3);
    expect(isHiddenIp(db, '2001:db8:0:1:abcd::9')).toBe(true);
    expect(isHiddenIp(db, '203.0.113.5')).toBe(true);
    expect(isHiddenIp(db, '203.0.113.50')).toBe(false);
    expect(isHiddenIp(db, null)).toBe(false);
    expect(setHiddenAddress(db, '203.0.113.5', false)).toBe(true);
    expect(ips()).toContain('203.0.113.5');
  });

  it('deletes IP rows after 30 days but keeps the anonymous statistics', async () => {
    const db = await setup();
    recordHit(db, run('merge-pdf'), guest(), T);
    recordHit(db, view(), guest(), T + 31 * 86_400_000);
    const all = { ...base, from: '2026-01-01', to: '2026-12-31' };
    expect(visitorLog(db, all).rows.map((r) => r.status)).toEqual(['view']);
    expect(toolReport(db, day).ok).toBe(1);
  });
});
