# Blog writing guide (PDF NOVA)

Every guide lives in `content/articles/<locale>/<slug>.md` and is published into Content & SEO by
`scripts/articles.mjs` (see the top of that file). The same slug is used in every language, so the pages are linked
by hreflang. Category and the main tool of each slug are set in `src/features/content/blog-topics.ts`.

## File format

```
---
title: <SEO title, ideally ≤ 60 characters, never more than 70>
description: <meta description, 120–158 characters, says what the reader gets>
image: /blog/<slug>/workspace.webp
---
<body>
```

- Front matter: exactly the three keys `title`, `description`, `image`, one per line, no quotes. No colon problems:
  only the first `:` on a line separates key and value.
- Localized files use localized screenshots: `/blog/<slug>/start-<locale>.webp` and `/blog/<slug>/workspace-<locale>.webp`
  (English: no suffix). Keep the same two images in the same places as the English article.

## Markdown that renders (anything else shows as raw text and fails `src/services/content/articles.test.ts`)

- `## ` and `### ` headings only (the page already has the H1 = title; never write `# `).
- Paragraphs separated by a blank line. `- ` bullets, `1. ` numbered lists, never indented/nested lists.
- Inline `**bold**`, `*italic*`, `[text](/path)` or `[text](https://…)`.
- Images on their own line exactly: `![alt text](/blog/<slug>/<name>.webp "Caption")`.
- No tables, no code blocks, no quotes (`>`), no HTML, no `---` lines in the body.
- Links: locale-free tool paths (`/merge-pdf`), `/tools`, `/pricing`, `/privacy`, or `/blog/<slug>` of an article that
  exists in the SAME language. The test fails on any other internal link.

## Content rules (owner's hard rules)

- Describe only what the tool really does. Read the tool's workspace (`src/features/workspaces/…`) and its English
  labels (`src/i18n/messages/en/workspaces/<tool>.ts`, tool text in `src/i18n/messages/en/tools/*.ts`) and quote the
  real button and option names in **bold**. In a translation, use the labels of that language from
  `src/i18n/messages/<locale>/…` (same keys), so the text matches the localized screenshots.
- Free vs Pro comes from `src/lib/entitlements/plans.ts` (FREE_FEATURES / PRO_FEATURES) and the tool's registry entry
  (`src/features/tools/registry/*.ts`). Never call a Pro feature free. AI tools are Pro only.
- Privacy: say "runs in your browser, nothing is uploaded" only for tools that process locally. Server tools
  (Word/Excel/PowerPoint/HTML to PDF, PDF/A, AI) upload the file to PDF NOVA's own server for processing — say so.
- No invented numbers, testimonials, awards, user counts or benchmarks. General facts (e.g. Gmail attachment limit
  25 MB) are fine when they are well known and stable; phrase them as "at the time of writing" if they can change.
- No author names, no fake dates. Dates come from the publishing system.
- Original text. Do not copy competitors. No filler intros ("In today's digital world…"), no repeated boilerplate
  between articles, no keyword stuffing. Answer the question in the first two paragraphs.

## Shape that works (adapt, don't force)

1. 1–2 short paragraphs: the situation and the direct answer, with a link to the tool.
2. `## Step by step` with a numbered list using the real labels.
3. Screenshot `start` after the steps, screenshot `workspace` where the options are explained.
4. Sections on options/choices, real use cases, limits, common problems and fixes.
5. One natural link to 2–3 related guides and to related tools.
6. `## FAQ` with 3–4 `### Question?` items only when they add something new.

Length: as long as the topic needs, usually 900–1,500 words in English. Plain, friendly, precise English.

## Translations

- Native-quality text for searchers in that language, not word-for-word. The title and description use the phrase
  people actually search (fr "fusionner des PDF", es "unir PDF", de "PDF zusammenfügen", it "unire PDF",
  ar "دمج ملفات PDF").
- Keep the structure, links, images and facts identical; translate alt text and captions.
- Arabic: Modern Standard Arabic, keep "PDF" and product/tool names in Latin letters where the UI does.
- Link `/blog/<slug>` only to articles that exist in that language (after the full localization every slug exists in
  every language).
