#!/usr/bin/env node
/**
 * SEO regression check of a running site, from its sitemap: what Googlebot gets in the raw HTML.
 *   node scripts/seo-check.mjs [origin]          (default https://pdf-nova.com)
 * Fails (exit 1) on: robots.txt blocking or no sitemap line, non-200 / redirected sitemap URLs, noindex
 * (meta or X-Robots-Tag), canonical not the URL itself, not exactly one H1, missing or duplicate title /
 * description, html lang missing, hreflang without x-default or pointing outside the sitemap, broken JSON-LD,
 * internal links answering 4xx/5xx, http/www not 301 to the origin, a tool page or the home page without guide
 * links (pages prerendered without the database lost them: docs/seo/SEO_RECOVERY_2026-12-11.md).
 * Only Node built-ins. Gentle: 4 requests at a time, one retry for a 5xx or a network error.
 */
const ORIGIN = (process.argv[2] || 'https://pdf-nova.com').replace(/\/$/, '');
const UA = 'Mozilla/5.0 (compatible; pdf-nova-seo-check/1.0)';
const failures = [];
const fail = (url, msg) => failures.push(`${msg}  ${url}`);

async function get(url, method = 'GET') {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { method, redirect: 'manual', headers: { 'user-agent': UA } });
      if (res.status >= 500 && attempt === 0) continue;
      return { status: res.status, headers: res.headers, body: method === 'GET' ? await res.text() : '' };
    } catch (error) {
      if (attempt === 0) continue;
      return { status: 0, headers: new Headers(), body: '', error };
    }
  }
}

async function pool(items, size, fn) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length) await fn(queue.shift());
    }),
  );
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
const norm = (u) => (u === `${ORIGIN}/` ? ORIGIN : u.replace(/\/$/, ''));

// robots.txt and the sitemap
const robots = await get(`${ORIGIN}/robots.txt`);
if (robots.status !== 200) fail(`${ORIGIN}/robots.txt`, `robots.txt ${robots.status}`);
// Only the groups search engines follow (`*` or Googlebot); AI-training bots are blocked on purpose (2026-12-12).
const searchGroups = robots.body
  .split(/\n\s*\n/)
  .filter((group) => /^User-Agent:\s*(\*|Googlebot)\s*$/im.test(group));
if (searchGroups.some((group) => /^Disallow:\s*\/\s*$/m.test(group)))
  fail(`${ORIGIN}/robots.txt`, 'robots.txt blocks the whole site');
if (!robots.body.includes(`Sitemap: ${ORIGIN}/sitemap.xml`))
  fail(`${ORIGIN}/robots.txt`, 'robots.txt has no Sitemap line');
const sitemap = await get(`${ORIGIN}/sitemap.xml`);
const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]));
if (sitemap.status !== 200 || locs.length === 0)
  fail(`${ORIGIN}/sitemap.xml`, `sitemap ${sitemap.status}, ${locs.length} URLs`);
const inSitemap = new Set(locs.map(norm));
if (inSitemap.size !== locs.length) fail(`${ORIGIN}/sitemap.xml`, 'sitemap lists a URL twice');

// Every sitemap page
const titles = new Map();
const descriptions = new Map();
const links = new Set();
const guideless = [];
await pool(locs, 4, async (url) => {
  const { status, headers, body, error } = await get(url);
  if (status !== 200)
    return fail(
      url,
      `status ${status}${error ? ` (${error.message})` : ''}${headers.get('location') ? ` → ${headers.get('location')}` : ''}`,
    );
  const head = body.split('</head>')[0];
  const one = (re) => decode(re.exec(head)?.[1] ?? '');
  if (/noindex/i.test(headers.get('x-robots-tag') ?? '')) fail(url, 'X-Robots-Tag noindex');
  const robotsMeta = one(/<meta name="robots" content="([^"]*)"/);
  if (/noindex/i.test(robotsMeta)) fail(url, `meta robots "${robotsMeta}" on a sitemap URL`);
  const canonical = one(/<link rel="canonical" href="([^"]*)"/);
  if (norm(canonical) !== norm(url)) fail(url, `canonical is "${canonical}"`);
  if (!/<html[^>]* lang="[a-z]{2}/.test(body)) fail(url, 'html lang missing');
  const h1s = body.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) fail(url, `${h1s} H1`);
  const title = one(/<title>([^<]*)<\/title>/);
  const description = one(/<meta name="description" content="([^"]*)"/);
  if (!title) fail(url, 'no title');
  if (!description) fail(url, 'no meta description');
  titles.set(title, [...(titles.get(title) ?? []), url]);
  descriptions.set(description, [...(descriptions.get(description) ?? []), url]);
  const alternates = [...head.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)];
  if (alternates.length && !alternates.some((a) => a[1] === 'x-default'))
    fail(url, 'hreflang without x-default');
  if (alternates.length && !alternates.some((a) => norm(a[2]) === norm(url)))
    fail(url, 'hreflang does not list the page itself');
  for (const [, lang, href] of alternates)
    if (!inSitemap.has(norm(href))) fail(url, `hreflang ${lang} → ${href} not in the sitemap`);
  for (const [, json] of body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(json);
    } catch {
      fail(url, 'JSON-LD does not parse');
    }
  }
  for (const [, href] of body.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) links.add(norm(ORIGIN + decode(href)));
  const path = url.slice(ORIGIN.length).replace(/^\/(fr|es|de|it|ar)(?=\/|$)/, '') || '/';
  const isTool =
    path !== '/' &&
    path.split('/').length === 2 &&
    /<section aria-label="[^"]+"/.test(body) &&
    /"WebApplication"/.test(body);
  if ((isTool || path === '/') && !/<a [^>]*href="(\/(fr|es|de|it|ar))?\/blog\/[a-z]/.test(body))
    guideless.push(url);
});

for (const [text, urls] of titles)
  if (text && urls.length > 1) fail(urls.join(' '), `duplicate title "${text}"`);
for (const [text, urls] of descriptions)
  if (text && urls.length > 1) fail(urls.join(' '), `duplicate description "${text.slice(0, 60)}…"`);

// Guide links: the home pages and the tool pages that have guides must link to them. Allow pages without any
// guide in their language (rare), but not a sweep of them: that is the prerender bug coming back.
const homes = guideless.filter((u) => /^https?:\/\/[^/]+(\/(fr|es|de|it|ar))?$/.test(u));
for (const u of homes) fail(u, 'home page has no guide links');
if (guideless.length - homes.length > 30)
  fail(
    `${guideless.length - homes.length} tool pages`,
    'tool pages without guide links (prerendered copy served?)',
  );

// Internal links outside the sitemap (sign-in, filtered views…): must not be broken.
await pool(
  [...links].filter((u) => !inSitemap.has(u)),
  4,
  async (url) => {
    const { status } = await get(url, 'HEAD');
    if (status >= 400 || status === 0) fail(url, `internal link answers ${status}`);
  },
);

// One host, one scheme.
const host = new URL(ORIGIN).host;
if (!/^(localhost|127\.)/.test(host)) {
  for (const variant of [`http://${host}/`, `https://www.${host}/`, `http://www.${host}/`]) {
    const { status, headers } = await get(variant, 'HEAD');
    if (status !== 301 || norm(headers.get('location') ?? '') !== ORIGIN)
      fail(variant, `answers ${status} → ${headers.get('location')}, expected 301 → ${ORIGIN}/`);
  }
}

console.log(
  `SEO check ${ORIGIN}: ${locs.length} sitemap URLs, ${links.size} internal links, ${guideless.length} pages without guide links, ${failures.length} failures`,
);
for (const f of failures.slice(0, 60)) console.log(`  FAIL ${f}`);
if (failures.length > 60) console.log(`  … ${failures.length - 60} more`);
process.exit(failures.length ? 1 : 0);
