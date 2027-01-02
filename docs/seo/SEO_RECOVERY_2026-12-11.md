# SEO recovery audit — 2026-12-11

Owner brief: "PDF NOVA is on page 6 for its own name; find the real cause, fix it, deploy, monitor."
Everything below is measured on 2026-12-11 unless marked otherwise. Search positions vary by place and person.

## 1. Evidence

### Search Console (property `https://pdf-nova.com/`, account hanoonlabs, Chrome profile index 2)

| Measure | Value |
|---|---|
| Clicks / impressions, last 28 days | 2 / 24 (CTR 8.3 %, avg. position 11.5) |
| Clicks / impressions, all data (since 1 Nov) | 7 / 41 |
| Queries with impressions (all data) | "nova pdf" 2 (pos. 39), "pdf to lossless image" 1 (pos. 2), "pdf nova" 1 (pos. 16), "pdf now" 1 (pos. 79) |
| Indexed pages | 202 (report of 7 Dec) |
| Not indexed | 261 Discovered – not indexed, 132 Crawled – not indexed, 43 noindex |
| Indexed blog guides | **0 of 252** |
| Indexed English pages | 14 of 101 (English `/edit-pdf` is not indexed; ~30–44 per other language) |
| Last crawl of indexed pages | 163 in October, 39 in November, none in December (home: 23 Nov) |
| The 43 noindex URLs | account pages (sign-in, dashboard, settings…), intended; plus `/it/blog` crawled 19 Oct when it was empty |
| `sc-domain:pdf-nova.com` | not verified (only the URL-prefix property exists) |

### Google, logged-in Chrome, `pws=0`, desktop, 2026-12-11 ~17:00 Paris

| Query | Locale | Result |
|---|---|---|
| `pdf nova` | en-US | 1 novapdf.com, 2 PDFNova (Play), 3 novaPDF (Microsoft Store), 4 PDF Nova (Play), 5 YouTube short, 6 pdfnovatools.com, 7 NovaPDF (App Store), 8 oit.va.gov novaPDF — pdf-nova.com not in the first 8 |
| `pdf-nova.com` | en-US | **1 pdf-nova.com** (then Play apps, novaPDF, our YouTube and Instagram posts) |
| `pdf nova editor` | fr-FR | 8 other products (PDF Nova apps, novaPDF, pdfnova.eu) — not pdf-nova.com |

### Server (Apache logs, 14 rotations ≈ 2 weeks, 81 000 requests)

- Googlebot (66.249.x): ~430 requests, of which 219 robots.txt, 134 assets, **~50 HTML pages in two weeks** (≈ 3–4 pages a day).
- Server errors: 10 of 81 000 (6 × 500, 4 × 502 keep-alive races); none systematic.
- http → https, www → apex: single 301. Trailing slash → 308 to the slashless URL. `/en/*` → 308 to `/*`.

### Live HTML (all 606 sitemap URLs fetched as Googlebot)

All 200, `index, follow`, self-canonical, one H1, 7 hreflang links (6 languages + x-default) pointing to sitemap URLs,
JSON-LD parses. Only defect found in the head: the five Latin-script `/blog` index pages shared the title "Blog | PDF NOVA".

**Real defect: tool pages served without their guide links.** In the crawl, 0 of ~300 tool pages linked to a guide;
regenerated pages had the links at 16:36 and were back to the bare copy by ~16:55. Cause: the pages are prerendered by
`next build`, which has no database (`contentDatabase()` returns null during the build), so the build copy has no guide
links; at runtime ISR regenerates them with the guides, but the regenerated copy lives only in the in-memory cache
(`isrFlushToDisk: false`, 256 MB). When that cache drops a page, Next serves the build copy again — which is what a
crawler that comes once every few weeks receives. The deploy warm-up hid this for a few hours after each deploy only.
Effect: the 252 guides had no links from any page Google actually saw except other guides and `/blog` (itself not
indexed), so Google never fetched them ("URL unknown to Google" in URL inspection since November).

## 2. Diagnosis

| Layer | Verdict | Evidence |
|---|---|---|
| Discovery | **Problem** | 261 "Discovered – not indexed"; guides unknown to Google; guides linked only from pages Google doesn't crawl |
| Crawling | Weak demand, no block | ~3–4 HTML pages a day; robots/status/redirects clean |
| Rendering | OK | full text, metadata and JSON-LD in the raw HTML |
| Indexing | Quality/priority threshold | 132 "Crawled – not indexed", mostly English tool pages in the most competitive niche |
| Canonical selection | OK | self-canonicals, no Google-chosen-canonical issue reported |
| Brand recognition | **Name collision** | "PDF NOVA" is shared by novaPDF (since ~2004) and ≥5 apps/sites named PDF Nova/PDFNova; the domain query ranks #1 |
| Search demand | Near zero | 1 impression for "pdf nova" in 40 days: almost nobody searches the name yet |
| Authority | **Main ceiling** | 88 external links, 86 from hanoon-labs.com, all to the home page; domain live since 14 Oct |

So "page 6 for PDF NOVA" is not a technical penalty: Google reads "pdf nova" as the long-established novaPDF and
the PDF Nova apps, and pdf-nova.com has almost no independent signals yet. The technical problem that was ours is the
guide-link prerender bug, which kept the blog out of Google entirely.

## 3. Changes (branch `claude/seo-recovery-2026-12-11`)

| Change | File |
|---|---|
| The build reads the guides from `content/articles` (same parser as `articles.mjs`), so prerendered tool pages and the home page carry guide links even after the cache drops them | `src/services/content/repo-articles.ts`, `read.ts`; test `repo-articles.test.ts` (build copy = published copy) |
| Home page links the 9 main guides (other session, commit `6dde0b0`) — now also in the prerendered copy | `src/features/home/HomeGuides.tsx` |
| `/blog` title and H1 describe the page in each language ("PDF Guides & Tutorials: Edit, Convert, Sign", "Guides PDF : modifier, convertir, signer"…) instead of "Blog" | `src/i18n/messages/*/blog.ts` |
| Space between "PDF NOVA" and the tagline inside the home H1 (text extractors read "PDF NOVAEverything") | `src/features/home/HomeHero.tsx` |
| SEO regression check of a running site from its sitemap; runs at the end of every deploy | `scripts/seo-check.mjs`, `scripts/deploy.sh` |

Build proof: `.next/server/app/*/edit-pdf.html` etc. — 234 of 246 tool-page build copies link guides (the other 12
are Resume Builder / Invoice Generator, which have no guide); `en.html` / `fr.html` have 9 guide links each.

Not changed, on purpose: no new pages, no noindex of languages, no redirect changes, nothing on hanoon-labs.com (its
case study already says "Ouvrir PDF NOVA sur pdf-nova.com" with followed links).

## 4. What Google has to show next (measure, don't assume)

1. URL Inspection of `/blog/edit-pdf-text-online` and `/blog/merge-pdf-files-in-order`: from "URL unknown to Google"
   to a referring page that is a tool page or the home page.
2. Pages report: "Discovered – not indexed" (261) going down, guides appearing in "Indexed".
3. Performance: impressions on guide pages and non-branded queries (e.g. "edit pdf text online", "modifier texte pdf").
4. Branded: impressions/position for "pdf nova", "pdf-nova", "pdf nova editor".

## 5. What only the owner can do (free)

- ~~Verify the **Domain property** `sc-domain:pdf-nova.com`~~ **Done 2026-12-12:** TXT `google-site-verification=UUrfUliQ0L9g2zt1XCdq3Ipnb2_lZKG_FP7GZ4wBhLk` added at the zone apex in OVH (seen on dns103/ns103.ovh.net, 8.8.8.8, 1.1.1.1), property verified in Search Console (hanoonlabs, u/2). Keep the TXT record: deleting it un-verifies the property. Its data starts filling in ~1 day.
- Consistent profile text everywhere: **"PDF NOVA — free online PDF editor — https://pdf-nova.com"** (Instagram, TikTok,
  YouTube, Facebook, LinkedIn, Product Hunt, the Play listing's "Website" field when the app is public).
- Links to **guides**, not only the home page: answer real questions on forums the owner already uses with the relevant
  guide when it genuinely answers them (no automated posting), directory listings already prepared in
  `C:\claude\MARKETING AGENT\directories\`.
- Monthly: run `node scripts/seo-check.mjs` (or rely on the weekly scheduled check) and read Search Console → Pages.
