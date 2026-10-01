# SEO

Goal: every tool has one clean, crawlable, fast URL with unique useful content, and only pages that actually work
get indexed.

## What every tool page has

Generated from the registry entry (`src/features/tools/registry/*.ts` → `seo`, `howTo`, `benefits`, `faqs`,
`related`) by `src/app/(workspace)/[tool]/page.tsx`:

| Element                                                | Source                                                                                 |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------- |
| `<title>` (template `%s \| PDF NOW`), meta description | `seo.title`, `seo.description` via `buildMetadata()`                                   |
| Canonical URL                                          | `absoluteUrl('/<slug>')` (`NEXT_PUBLIC_SITE_URL`)                                      |
| Open Graph / Twitter card                              | `buildMetadata()` + per-tool OG image (`[tool]/opengraph-image.tsx`, built statically) |
| H1 + intro                                             | `seo.h1`, `seo.intro` (`ToolHero`)                                                     |
| The working tool UI                                    | `ToolWorkspace` (client island) or `UnavailableWorkspace`                              |
| How-to steps, benefits, FAQs, related tools            | `ToolSeoContent` (server-rendered, semantic `<section>`s)                              |
| Breadcrumbs                                            | Visible nav + `BreadcrumbList` JSON-LD                                                 |
| JSON-LD                                                | `WebApplication` (tool), `BreadcrumbList`, `FAQPage` (`src/lib/seo/jsonld.ts`)         |

Site-wide: `WebSite` + `Organization` JSON-LD on the homepage, `robots.ts`, `sitemap.ts`, `manifest.ts`, icons.

## Indexing policy

`src/lib/seo/indexing.ts`:

- **Live** tools → indexable, in `sitemap.xml`, when public indexing is enabled.
- **Needs backend** tools → indexable only when their provider is configured at build time. Otherwise the page
  renders an honest "not available yet" state with alternatives and gets `noindex, follow`.
  The current anonymous visitor plan must also permit the feature. Accounts/billing do not exist yet;
  provider keys alone cannot make Pro tools usable. The same check gates the optional cloud engine on PDF to Word.
- **Planned** tools → `noindex, follow`.
- App pages (`/dashboard`, `/files`, `/settings`) → `noindex, follow`, not in the sitemap. They stay crawlable in
  `robots.txt` on purpose, so crawlers can see the `noindex`. `/api/` is disallowed.

`src/lib/seo/public-routes.ts` is the single source for the sitemap: `/`, `/tools`, `/pricing`, `/privacy` plus
indexable tools. With a public origin and no providers that is **33 URLs** (4 site pages + 29 working tools).

`NEXT_PUBLIC_SITE_URL` must be an HTTP(S) origin without credentials, path, query or fragment. Missing/local
origins force `noindex` throughout the site and produce an empty sitemap; `robots.txt` omits its sitemap link.
Use `NEXT_PUBLIC_ALLOW_INDEXING=false` on public previews/staging. Robots still allows HTML crawling so bots
can read `noindex`. Rebuild after changing these public settings or provider/plan configuration.
Do not invent a domain or use the validation fixture domain for a real deployment.

Unavailable tools emit breadcrumbs only, not `WebApplication`, offers or FAQ schema. Their working alternatives
remain linked. Available pages keep visible FAQs and matching structured data. Social cards reflect tool tier
and availability rather than labelling every tool free.

## Internal linking

- Header nav, footer columns (`config/navigation.ts`) and the app sidebar link to top tools.
- `/tools` lists all 45 tools by category (server-rendered links, no JS needed), with availability labels.
- Each tool links 3–4 `related` tools. A unit test ensures they exist; unavailable ones are marked.
- Homepage featured tools, the dashboard kit and category cards.

## Content rules

- Copy must describe what the tool **actually does in this deployment**. No invented stats, certifications or
  features. Several Stitch claims (SOC 2, HIPAA, "14M documents", AES claims for local tools) were intentionally
  not reproduced.
- Keep `seo.title` ≤ ~60 characters and `seo.description` ≤ ~160. Make each unique.
- FAQs must be true for the current implementation (e.g. Crop explains that content outside the crop box is
  hidden, not erased).

## Adding a tool page

1. Add a `ToolDefinition` to the right `registry/<category>.ts` file with `status`, `processing`, `feature`, `seo`,
   `howTo`, `benefits`, `faqs` and `related`.
2. Implement the workspace in `src/features/<tool>/` and register it in `features/tools/ToolWorkspace.tsx`.
3. Set `status: 'live'` only after an e2e test proves it works. The route, sitemap entry, OG image and JSON-LD
   follow automatically.

## Checks

- Unit tests cover origin validation, local/preview noindex, exact provider support and Free/Pro availability.
- `tests/e2e/seo.spec.ts` checks built responses: canonical/robots agreement, sitemap membership, unique metadata,
  actual 404s, unavailable-tool schema exclusions, FAQs without JavaScript, and real PNG social images.
  Build and test with the same public environment settings. A missing origin should yield an empty sitemap.
- Performance: see README and `npm run check:bundles`. The earlier Lighthouse result in HANDOFF predates this
  continuation; it is not a current Core Web Vitals measurement.

References: [Google canonical URL guidance](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
and [structured data quality guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).
