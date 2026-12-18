# AdSense content plan: pdf-nova.com (2026-10-28)

## Status (2026-10-28 evening)
- Step 1 DONE: /about and /contact (6 languages, footer + homepage footer links, sitemap). The blog was already
  noindex and out of the sitemap while empty, so nothing else was needed there.
- Step 2 DONE: 12 English + 6 French guides with 36 real screenshots (owner: "do all the steps … dont wait my
  approuvel", so no per-article review). Files: content/articles, public/blog; published with scripts/articles.mjs.
- Step 3 SKIPPED (recommendation): tool pages already have intro + how-to + 4 benefits + FAQ; a Content & SEO
  override would freeze the English FAQ against future registry changes. The guides link to the tools instead.
- Step 4 NEXT (owner, about 2026-11-04): AdSense → Sites → pdf-nova.com → "Demander un examen".


## Round 2 (2026-11-02)
Rejected again on 2 Nov; the owner resubmitted the same day. Added: Search Console (verified, sitemap submitted),
8 more English guides + 6 French versions (32 in total), "Guides for this tool" links on tool pages. See HANDOFF.

## Why AdSense said no

Emails from 22 and 27 Oct 2026 said "Action requise : votre inscription à AdSense". The AdSense site status is
**"Examen requis"** and Google gives no specific reason. The Policy center shows no problems. ads.txt is correct
live (AdSense still says "Introuvable" because Google hasn't re-checked it, and that doesn't block approval).

What Google's reviewer sees on the live site (checked 2026-10-28):

| Check | Live state | Risk |
| --- | --- | --- |
| /blog | **0 articles**, empty listing page linked from the site and the sitemap | High: looks "under construction" |
| /about | **404**, no page says who runs the site | High: AdSense wants a clear owner |
| /contact | **404** (only /support form + support@ / contact@pdf-nova.com links) | Medium |
| Tool pages (~50) | ~650–730 words each including menus; short how-to + FAQ | Medium: mostly an app, little reading text |
| Privacy / Terms | Present, 6 languages, advertising section | OK |

The most likely reason is **"low value content"**: the site is a tool app with almost no original reading
content, plus an empty blog.

## Plan

### Step 1: quick fixes (code + deploy, ~1 session)
1. **About page** `/about` in 6 languages: who runs PDF NOVA, what it does, how files are handled (browser-side
   processing, deletion), contact. Linked from the footer. *Needs owner text approval (see questions).*
2. **Contact page** `/contact`: contact@pdf-nova.com, the support form link, response time. Footer link.
3. **Empty blog**: hide the /blog link and its sitemap entry until at least 1 article is published (automatic, so
   it comes back by itself).

### Step 2: guide articles (Admin → Content & SEO → Article, no deploy needed)
12 English guides, 900–1 500 words each, written from the real tools (exact steps, limits, tips, common
problems), each linking to its tool and to 2–3 related guides. Claude drafts, the **owner reads and approves
each one** before it is published (Google penalises mass-produced unchecked text).

| # | Title (working) | Links to |
| --- | --- | --- |
| 1 | How to edit text in a PDF online (and when you can't) | /edit-pdf, /pdf-editor |
| 2 | How to compress a PDF without losing quality | /compress-pdf |
| 3 | How to merge PDF files in the right order | /merge-pdf, /organize-pdf |
| 4 | How to split a PDF or extract pages | /split-pdf, /extract-pdf-pages |
| 5 | How to make a scanned PDF searchable and editable (OCR) | /ocr-pdf, /searchable-pdf |
| 6 | How to convert PDF to Word and keep the layout | /pdf-to-word |
| 7 | How to sign a PDF without printing it | /sign-pdf, /fill-pdf-form |
| 8 | How to fill in a PDF form on any device | /fill-pdf-form |
| 9 | PDF/A explained: when you need it and how to convert | /pdf-to-pdfa |
| 10 | How to turn photos or scans into one PDF | /image-to-pdf |
| 11 | Are online PDF tools safe? What happens to your files | /privacy, /about |
| 12 | How to summarise or ask questions about a long PDF with AI | /summarize-pdf, /ask-pdf |

Then **French versions** of the 6 best ones (France is the main market).

### Step 3: tool pages (Admin → Content & SEO → Tool, no deploy)
Top up the 15 most-visited tool pages with a longer intro, real use cases and 2–3 more FAQ answers (unique text
per tool, no copy-paste between tools).

### Step 4: ask Google again
After steps 1–2 are live (at least 8–10 articles published), wait about 1 week for Googlebot to crawl them, then
the owner clicks **AdSense → Sites → pdf-nova.com → "Demander un examen"**. A review usually takes from a few days
up to 2–4 weeks.

## Owner decisions (2026-10-28)
1. About page: "Hanoon LABS, France" (business name and country only, no personal name).
2. Contact page: contact@pdf-nova.com for general questions + the /support form for help with the tools.
3. Articles: English first, then French versions of the best 6.
4. Claude saves each article as a draft in Admin → Content; the owner reads the preview and approves it before
   it is published.
