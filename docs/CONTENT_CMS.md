# Content & SEO (Admin → Content & SEO)

Overrides on top of the code/translation defaults, per language, with Draft → Preview → Publish. Defaults stay in
the tool registry and `src/i18n/messages/*`; an entry only replaces the fields it sets. Unpublish (keeps the draft)
or "Revert to default" / "Delete article" (removes the entry) brings the defaults back.

| Kind      | Key       | Fields                                                     | Applied in                                                       |
| --------- | --------- | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `seo`     | page path | title, description, social image, noindex, sitemap exclude | `pageMetadata()` (home, /tools, /pricing, /blog, tools), sitemap |
| `tool`    | tool slug | H1, intro, how-to steps, FAQ (feeds FAQPage JSON-LD)       | `getLocalizedTools()` in `src/i18n/server.ts`                    |
| `home`    | `home`    | any string of the `home` messages except `meta.*`          | `getHomeT()` (HomeHero, ArchitecturalHome)                       |
| `article` | slug      | title, description, body (safe Markdown), image            | `/blog`, `/blog/<slug>`, sitemap, Article JSON-LD                |

Legal pages (/privacy, /terms, /delete-account) are read-only here: their text needs the owner's approval.

## How it works

- Store: table `content_entry` (`src/services/content/schema.ts`, created at start-up with the other tables):
  `draft` and `published` JSON per (kind, key, locale), status `draft | published | changed`.
- Validation (`model.ts`, server-side): title ≤ 120 (warn > 70), description ≤ 320 (warn > 160), slug
  `^[a-z0-9-]{1,80}$`, image `https://` or a site path, body ≤ 50 000 characters, plain text only.
- Article body: `## `/`### ` headings, `- `/`1. ` lists, paragraphs, images on their own line
  `![alt](/blog/<slug>/x.webp "caption")` (site paths only, files in `public/blog/`), `**bold**`, `*italic*`,
  `[text](https://… or /path)`, rendered to React elements by `features/content/Markdown.tsx`. HTML is shown as text;
  other link schemes render as text. Internal links are locale-free (`/merge-pdf`).
- Reads (`read.ts`, cached per request): published entries; drafts only when Next draft mode is on **and** the
  request is from an admin with `content.read` (checked on every request, not just the cookie). Draft-mode responses
  are never cached. A broken store falls back to the defaults.
- Preview: `/api/admin/content/preview?path=/fr/merge-pdf` (admins only) → the page with a "Preview — draft content"
  bar; "Exit preview" posts to `/api/admin/content/preview/exit`.
- Publishing: `POST /api/admin/content` (`content.write`, audited without the text) calls `revalidatePath()` for the
  affected internal routes (`/en/merge-pdf`, all languages for SEO/articles, `/sitemap.xml`). Pages stay static
  (ISR, `revalidate = 300`) and regenerate on the next visit — no rebuild.
- Read-only container: `next.config.ts` sets `experimental.isrFlushToDisk = false` and `cacheMaxMemorySize = 256 MB`,
  so regenerated pages live in memory. After a restart the build's HTML is served once and regenerated (≤ 5 min).
- The `[lang]` layout and `[tool]` page no longer export `dynamicParams = false`: with it, Next 16 answers 404 for a
  page whose cache entry was invalidated by `revalidatePath`. Unknown languages/tools still 404 via `notFound()`.
- `next build` never reads the store (`NEXT_PHASE`): builds contain the defaults.

## Roles

`content.read`: Super Admin, Admin, Content editor, Read-only analyst. `content.write`: Super Admin, Admin, Content
editor.

## Tests

Unit: `src/services/content/content.test.ts` (validation, Markdown safety, merging, store visibility, sitemap
filtering). E2E: `tests/e2e/content.spec.ts` (draft private → preview → publish changes live HTML → unpublish restores;
tool FAQ + JSON-LD; homepage heading; article in /blog and sitemap; non-admins refused; draft cookie alone shows
nothing).

## Guides kept in the repo

The blog guides live in `content/articles/<locale>/<slug>.md` (front matter `title`, `description`, `image`; body in
the subset above) with screenshots in `public/blog/<slug>/` (`scripts/blog-screenshots.mjs`, 1280×800 WebP).
`src/services/content/articles.test.ts` validates them (lengths, syntax, images exist, links resolve).
`node scripts/articles.mjs | ssh … 'sudo docker exec -i pdf-nova-app-1 node --input-type=module -'` publishes them
(upsert, `updated_by = 'repo'`, first-publication date kept) after the deploy that ships their images. An edit made
in Admin → Content is overwritten by the next run of the script, so edit the file instead.
