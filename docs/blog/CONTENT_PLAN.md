# Blog content plan and keyword map

Status 2026-11-22. 42 guides × 6 languages (en, fr, es, de, it, ar) = 252 pages (5 text-editing guides added 2026-11-11, owner rule: marketing about the editor; picture guide added 2026-11-22), same slug in every language
(hreflang). Files: `content/articles/<locale>/<slug>.md`; topic + main tool: `src/features/content/blog-topics.ts`;
rules: `docs/blog/WRITING_GUIDE.md`; full per-language list with titles: `docs/blog/INVENTORY.md`.

## Method and honesty note

No paid keyword tool (Ahrefs/Semrush/Search Console) was available, so **no search volumes or difficulty scores are
claimed**. Priorities are judgement from public evidence: the tool queries competitors (iLovePDF, Smallpdf, PDF24,
Sejda, Adobe Acrobat online, PDF Candy) build landing pages and how-to articles for, the "People also ask" style
problems behind them, and where a young domain can realistically compete: long-tail, problem-shaped queries
("PDF too big to email", "can't select text in PDF", "remove blank pages from scan") rather than head terms
("merge pdf"), which the established sites own. Every guide maps to a real, live PDF NOVA tool.

Once Search Console is connected (owner: DNS TXT at OVH), replace this judgement with real impressions/CTR data.

## Keyword-to-article map

Intent: I = informational / how-to, P = problem / troubleshooting, C = comparison / decision.

| Slug | Main English query (target) | Intent | Tool | Topic |
|---|---|---|---|---|
| edit-pdf-text-online | edit text in a PDF online | I | /edit-pdf | edit |
| fix-typo-in-pdf-without-word | fix a typo in a PDF without Word (fr: corriger une faute dans un PDF) | P | /edit-pdf | edit |
| change-date-amount-in-pdf-invoice | change date / amount in a PDF invoice (fr: modifier une facture PDF) | P | /edit-pdf | edit |
| edit-pdf-cv-resume | edit a PDF CV / resume | I | /edit-pdf | edit |
| keep-original-font-when-editing-pdf | font changes when editing a PDF / keep original font | P | /edit-pdf | edit |
| edit-pdf-vs-whiteout | white box over PDF text vs editing it (fr: masquer un texte PDF en blanc) | C | /edit-pdf | edit |
| move-replace-remove-picture-in-pdf | move / replace / remove a picture in a PDF, scans included | I | /pdf-editor | edit |
| fill-pdf-form-online | fill in a PDF form online | I | /fill-pdf-form | edit |
| create-fillable-pdf-form | create a fillable PDF form free | I | /pdf-form-builder | edit |
| annotate-highlight-pdf | highlight / annotate a PDF online | I | /annotate-pdf | edit |
| sign-pdf-without-printing | sign a PDF without printing | I | /sign-pdf | edit |
| add-page-numbers-to-pdf | add page numbers to PDF | I | /add-page-numbers | edit |
| add-watermark-to-pdf | add watermark to PDF | I | /watermark-pdf | edit |
| convert-pdf-to-word-keep-layout | convert PDF to Word keep formatting | I | /pdf-to-word | convert |
| convert-word-to-pdf | convert Word to PDF without losing formatting | I/P | /word-to-pdf | convert |
| pdf-to-excel-tables | PDF to Excel tables | I | /pdf-to-excel | convert |
| convert-pdf-to-powerpoint | convert PDF to PowerPoint editable | I | /pdf-to-powerpoint | convert |
| pdf-to-jpg-images | convert PDF to JPG | I | /pdf-to-jpg | convert |
| extract-images-from-pdf | extract images from PDF original quality | I | /extract-pdf-images | convert |
| photos-to-pdf | combine photos into one PDF | I | /image-to-pdf | convert |
| what-is-pdf-a | what is PDF/A | I | /pdf-to-pdfa | convert |
| merge-pdf-files-in-order | merge PDF files in order | I | /merge-pdf | organize |
| split-pdf-extract-pages | split PDF / extract pages | I | /split-pdf | organize |
| delete-pages-from-pdf | delete pages from PDF | I | /delete-pdf-pages | organize |
| rearrange-pdf-pages | rearrange / reorder PDF pages | I | /organize-pdf | organize |
| rotate-pdf-pages | rotate PDF pages permanently | I/P | /rotate-pdf | organize |
| crop-pdf-margins | crop PDF / remove white margins | I | /crop-pdf | organize |
| compress-pdf-without-losing-quality | compress PDF without losing quality | I | /compress-pdf | organize |
| reduce-pdf-size-for-email | PDF too large to email | P | /compress-pdf | organize |
| ocr-scanned-pdf-searchable | make scanned PDF searchable (OCR) | I | /ocr-pdf | scan |
| why-cant-i-select-text-in-pdf | can't select / copy text in PDF | P | /searchable-pdf | scan |
| scan-documents-to-pdf-with-phone | scan documents to PDF with phone | I | /scan-to-pdf | scan |
| remove-blank-pages-from-scanned-pdf | remove blank pages from scanned PDF | P | /remove-blank-pages | scan |
| protect-pdf-with-password | password protect a PDF | I | /protect-pdf | security |
| unlock-pdf-remove-password | remove password from PDF (known password) | I | /unlock-pdf | security |
| redact-pdf-permanently | redact PDF permanently | I/C | /redact-pdf | security |
| remove-pdf-metadata | remove metadata from PDF | I | /remove-pdf-metadata | security |
| are-online-pdf-tools-safe | are online PDF tools safe | C | (privacy, local tools) | security |
| summarize-pdf-with-ai | summarize a PDF with AI (Pro) | I | /summarize-pdf | ai |
| compare-two-pdfs | compare two PDF files | I | /compare-pdf | guides |
| repair-damaged-pdf | PDF won't open / repair corrupted PDF | P | /repair-pdf | guides |
| pdf-vs-word-which-format | PDF vs Word, which format | C | /pdf-to-word, /word-to-pdf | guides |

Localized titles use the phrase searchers type in each language (e.g. fr "fusionner des PDF", es "unir PDF",
de "PDF zusammenfügen", it "unire PDF", ar "دمج ملفات PDF"), not a literal translation of the English title.

## Topic clusters and internal links

Each guide links to its tool (header button + end box, both automatic from `blog-topics.ts`), to related tools in the
text, and to 2–4 related guides in the same language. The blog page groups guides by topic; every article page
shows 3 related guides (same topic first), so no guide is an orphan.

## Roadmap (next guides, in priority order)

1. Ask questions about a PDF with AI (`/ask-pdf`, Pro) — "chat with PDF".
2. Translate a PDF while keeping the layout (`/translate-pdf`, Pro).
3. PDF to text / Markdown for AI and notes (`/pdf-to-text`).
4. Excel to PDF and PowerPoint to PDF (server conversion, fit-to-page problems).
5. Resize PDF pages to A4 / Letter (`/resize-pdf`) and printing problems.
6. Add a header and footer (`/add-header-footer`).
7. PDF accessibility basics (tags, reading order, alt text) — only what PDF NOVA can and cannot do.
8. Student workflow: study guide from lecture PDFs (`/pdf-study-guide`, Pro).
9. Job applications: one PDF from CV + cover letter + certificates (merge, compress, metadata).
10. Invoices and receipts: scan, OCR, merge per month.

Measure before writing more: once Search Console has 4–8 weeks of data, refresh the guides with impressions but low
CTR (titles/descriptions) and write the next ones from real queries.
