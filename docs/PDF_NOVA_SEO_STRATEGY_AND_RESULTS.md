# PDF NOVA — SEO strategy and results

Started 2026-10-19. Facts only: no ranking, traffic or keyword-volume numbers below are invented. Where real data
is missing it says so.

## 1. Initial indexing findings (2026-10-19, live site)

| Check | Result |
| --- | --- |
| Google index | `"pdf-nova.com"` and "PDF NOVA online PDF tools" return **no pdf-nova.com result**; results are all *novaPDF* (novapdf.com, a Windows PDF printer). |
| Domain age | pdf-nova.com went live **2026-10-14** (5 days). Before that the app lived at mwt-services.fr/pdf-nova (now 301 → pdf-nova.com, path kept). |
| Search Console | **No property.** No `google-site-verification` DNS TXT record (only SPF + an OVH record) and no HTML/meta verification. |
| robots.txt | `Allow: /`, `Disallow: /api/`, `Sitemap: https://pdf-nova.com/sitemap.xml` — correct. |
| sitemap.xml | 200, **330 URLs** (6 languages, hreflang alternates + x-default). Crawled all 330 as Googlebot: **330 × 200, all self-canonical, all `index, follow`, no duplicate titles**. |
| Redirects | http → https, www → apex, `/en` → `/` (308), old subpath → new domain (301). One hop each. |
| Rendered HTML | Server-rendered: title, description, canonical, hreflang, H1, FAQ text and JSON-LD are in the raw HTML (no JS needed). |
| Structured data | Home: Organization + WebSite. Tools: WebApplication + Offer, BreadcrumbList, FAQPage (visible FAQs). |
| Multilingual | `<html lang>` per locale, `dir="rtl"` for Arabic, reciprocal hreflang in head and sitemap. |

**Why PDF NOVA is missing from Google (established):** not a technical blocker. The domain is 5 days old, was never
submitted to Search Console, and has no external links, so Google has had no reason to discover it yet. The brand is
also close to an established product name ("novaPDF"), so brand queries are dominated by that site until Google
has pdf-nova.com in its index and some signals that "PDF NOVA" is a separate brand.

## 2. Technical fixes made

No blocker needed fixing. Improvements (commit `0531b87`):

- Homepage H1 now starts with the visible brand line "PDF NOVA" (all languages).
- Organization/WebSite JSON-LD: `alternateName` (PDF-Nova, PDFNova, pdf-nova.com), `description`, logo as
  `ImageObject` 512×512. Deliberately **not** "novaPDF" (another company's product).
- Keyword cannibalisation fix in French: "Modifier un PDF en ligne" was the title of the *Edit Text* page; it now
  belongs to the editor page (see map below).

## 3. Search Console status — needs the owner (Google sign-in is the owner's)

1. Open https://search.google.com/search-console → *Add property* → **Domain** → `pdf-nova.com`.
2. Google shows a TXT value `google-site-verification=…`. Add it in the OVH Control Panel → Domains →
   pdf-nova.com → DNS zone → *Add an entry* → TXT, sub-domain empty, value as given. Wait ~10–30 min, click *Verify*.
3. *Sitemaps* → submit `https://pdf-nova.com/sitemap.xml`.
4. *URL inspection* → request indexing for `https://pdf-nova.com/`, `/pdf-editor`, `/fr/pdf-editor`, `/edit-pdf`,
   `/fr`, `/tools` (a few per day; Google limits this).
5. Optional, same day: Bing Webmaster Tools → *Import from Google Search Console* (also feeds DuckDuckGo/Yahoo).

Do not use the Indexing API for these pages (Google limits it to job postings / livestreams). Indexing is not
confirmed until URL inspection says "URL is on Google".

## 4. Keyword → URL map (one target page per intent)

Difficulty is qualitative (who ranks today), not a measured score; verify with Search Console impressions.

| Query (intent) | Target URL | Competition (observed SERP) |
| --- | --- | --- |
| PDF NOVA, PDF-Nova, pdf-nova.com | `/` (and `/fr` …) | Brand; novaPDF occupies it today |
| edit pdf online, online pdf editor, free online pdf editor, pdf editor | `/pdf-editor` | Very high (Adobe, Smallpdf, iLovePDF, Sejda, PDF24) |
| modifier pdf en ligne, modifier un pdf gratuitement, éditeur pdf gratuit/en ligne | `/fr/pdf-editor` | High |
| edit pdf text online, edit text in pdf online free, modify pdf text | `/edit-pdf` | Medium — fewer pages answer "edit existing text" |
| modifier texte pdf en ligne | `/fr/edit-pdf` | Medium |
| add text to pdf online / ajouter du texte sur pdf | `/pdf-editor` today (no separate page — avoids a near-duplicate) | Medium |
| edit scanned pdf / modifier un pdf scanné | `/ocr-pdf` (+ future guide) | Medium-low |
| sign pdf online / signer pdf en ligne | `/sign-pdf` | High |
| annotate pdf online / annoter pdf en ligne | `/annotate-pdf` | Medium |
| merge / split / compress pdf, pdf to word, word to pdf, pdf to jpg | `/merge-pdf`, `/split-pdf`, `/compress-pdf`, `/pdf-to-word`, `/word-to-pdf`, `/pdf-to-jpg` | Very high |
| redact pdf, remove pdf metadata, pdf to pdf/a, add header footer pdf | matching tool pages | Lower — good early targets |

**Most attainable first:** brand queries, "edit pdf text online" (+ FR), "edit scanned pdf", niche tools
(redact, PDF/A, metadata removal, header & footer, remove blank pages), long-tail FR queries.

## 5. Homepage and editor pages

- Home: title "PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign" (kept), H1 with brand line, JSON-LD
  as above.
- `/pdf-editor`: title "Free Online PDF Editor — Edit PDF, Add Text & Sign", new description mentioning editing
  existing text, new FAQ "Is PDF Editor free?" (true: `edit.text` is a Free-plan feature) in 6 languages.
- `/fr/pdf-editor`: "Modifier un PDF en ligne gratuitement — Éditeur PDF", natural French description.
- `/fr/edit-pdf`: "Modifier le texte d’un PDF en ligne — Mots et polices".
- Editor layout unchanged: compact header + workspace first, SEO content (how-to, benefits, FAQ) below the
  workspace, the same text for users and crawlers.

## 6. Tool pages, content, Admin, Core Web Vitals

- Tool pages already have unique title/description/H1/intro/how-to/benefits/FAQ, related links, schema and
  self-canonicals from the registry (see docs/SEO.md). Not changed beyond the editor pages in this round.
- Admin → Content & SEO already edits per-page title/description/social image/noindex/sitemap exclude, tool H1/intro/
  how-to/FAQ and articles with draft → preview → publish, wired to the real metadata (docs/CONTENT_CMS.md).
- **Not built yet:** Search Console API integration (OAuth, sync, dashboard, keyword tracking, URL inspection,
  alerts) and technical-SEO monitoring in Admin. Blocked first by the owner creating the Search Console property;
  it also needs a Google Cloud OAuth client (owner). Design in §8.
- Core Web Vitals: no field data yet (CrUX needs real traffic). Not measured this round.

## 7. Deployment verification

Local production build (`NEXT_PUBLIC_SITE_URL=https://pdf-nova.com`): typecheck, lint, 1187 unit tests, i18n 0
missing, build OK; rendered HTML checked for the new H1, JSON-LD and FR/EN titles. **Deployed 2026-10-19 ~12:05 UTC** (`a0b0eba`):
live pages, robots, sitemap (330 URLs) and /api/health 200; new H1, JSON-LD, titles and FAQ verified in the live HTML.

## 8. Roadmap

**Short term (week 1–2, owner):** create the Search Console domain property, submit the sitemap, inspect + request
indexing for the 6 URLs above; Bing import. Then: real listings where the product genuinely belongs — Product
Hunt, AlternativeTo (as "PDF NOVA", web), a GitHub/LinkedIn/X profile linked from the site (then add them to
Organization `sameAs`). No paid links, no fake reviews.

**Medium term (weeks 2–8, code):**
1. Admin → SEO: Search Console connection (server-side OAuth, tokens encrypted in the DB, never sent to the
   browser), daily sync of `searchanalytics.query` (query/page/country/device/date) into a table, overview with
   7/28/90-day and custom ranges + last-sync time, keyword tracker (labelled "Search Console average position"),
   URL Inspection for key pages within quota, alerts (home noindex, sitemap not 200, key page 5xx, canonical
   change, clicks −50 % week over week with a minimum volume).
2. Technical monitor: crawl the sitemap from the server (status, canonical, robots, title/description duplicates,
   hreflang reciprocity, JSON-LD present) — the same checks as §1, run daily.
3. Guides (real workflows, screenshots): "How to edit PDF text online", "How to edit a scanned PDF with OCR",
   "How to sign a PDF without printing" (+ FR), each linking to its tool. Publish via Admin → Content (blog).
4. An About page (who runs PDF NOVA, what runs locally vs on the server) in 6 languages, linked from the footer.

**Long term (months 3+):** use Search Console data to pick pages with impressions at positions 8–20 and improve them;
compete on "edit pdf online" / "modifier pdf en ligne" with the editor page once brand and long-tail pages rank;
measure CWV from CrUX once there is traffic. No position can be guaranteed.

## 9. Baseline

2026-10-19: 0 indexed pages observed in Google results; no Search Console data exists yet (no property). The
first real baseline is the Search Console performance report ~3–7 days after verification.
