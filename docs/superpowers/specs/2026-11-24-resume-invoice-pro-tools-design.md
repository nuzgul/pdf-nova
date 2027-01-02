# Resume Builder + Invoice Generator: two separate Pro-grade tools

Date: 2026-11-24 · Branch `claude/resume-invoice-pro` (from live `4db708b`)

## Owner request

"Separate resume and invoice as 2 separate tools, make them really pro. Resume: ATS form, rate the uploaded
resume, analyse it with AI, point where it's weak and suggest fixes. Invoice: template calculates the rate / TVA,
capture the visitor's country so the currency (devise) is set beforehand, signature drawn on a canvas, saved in the
signed-in account, stamp (tampon) image/PNG. You choose what is Pro; ATS form and AI resume are Pro."

Owner answers (2026-11-24): Report stays in Create PDF and the Maker is removed (301 to Resume Builder); the
Free/Pro split below; ATS score is rule-based in the browser, only AI suggestions call the AI provider (Groq);
optional job ad for job-match scoring.

## What changes for visitors

| Today | After |
|---|---|
| `/resume-invoice-report-maker` (Resume / Invoice / Report tabs) | `301 → /resume-builder` |
| — | `/resume-builder` (new tool) |
| — | `/invoice-generator` (new tool) |
| `/create-pdf` (5 tabs) | unchanged (still has Resume, Invoice, Report designs) |

Home: the Maker flagship card and the Popular card point to the two new tools (card text "Resume & Invoice"
with two buttons). Tool demos, search synonyms, workspace heights and i18n (6 languages) for both slugs.

## Free / Pro

| Feature | Plan | Feature key |
|---|---|---|
| Resume builder (structured form → PDF, Free designs) | Free | `create.templates` (existing) |
| ATS-safe resume design (single column, standard headings, real text, no tables/images) | **Pro** | `resume.ats` |
| Rate my resume: ATS score 0–100 of an uploaded PDF/DOCX or of the form, optional job ad | **Pro** | `resume.ats` |
| AI review: weak points + rewritten text, "Apply fix" into the form; "Import into builder" | **Pro** | `resume.ai-review` (server enforced) |
| Invoice: line items, per-line VAT rate, tax breakdown by rate, discount, shipping, totals | Free | `create.templates` |
| Currency, tax name (VAT/TVA/GST/IVA/MwSt/Sales tax), default rate and number format preset from visitor country | Free | — |
| Draw / type a signature on the invoice (canvas) | Free | — |
| Signature saved to the account (reused on any device) | **Pro** | `invoice.signature-cloud` (server enforced) |
| Stamp / seal image (PNG/JPG, transparency kept) beside the signature | **Pro** | `invoice.stamp` |
| Pro designs | **Pro** | `create.templates-pro` (existing) |

Client-only gates (PDF built in the browser) stay client-side like today's Pro designs; the AI route and the
signature API check the plan on the server.

## Resume Builder (`/resume-builder`, workspace `resume`)

**Form** (replaces the free-text body): name, headline, email, phone, location, links (≤3), summary,
experience[] (role, company, location, start, end/"present", bullets[]), education[] (degree, school, dates,
details), skills[], languages[], certifications[]. Saved in localStorage (draft survives reload), "Load sample".
Rendered by the existing resume designs: structured data is turned into the designs' title/subtitle/body
format by one mapper (`resume-model.ts → toCreateOptions`), so the 12 resume designs keep working. The ATS design
is a new Pro design added to the catalogue.

**Rate my resume** (panel beside the form; source = the form, or an uploaded PDF/DOCX):
- Text: PDF via pdf.js (`lib/pdf/text.ts`), DOCX via jszip `word/document.xml` (no new dependency).
- `lib/resume/ats-score.ts` (pure, unit-tested) → score 0–100 + checks, each `pass | warn | fail` with a
  one-line reason and the section it points at:
  1. Machine-readable: text layer present (scan → fail), no text in images, reading order sane, one column
     (x-position clustering of lines), no tables for content.
  2. Contact: email, phone, location found.
  3. Standard section headings found (Experience, Education, Skills; 6 languages).
  4. Experience bullets: start with action verbs, contain numbers/results, length 1–2 lines.
  5. Dates: consistent format, no gaps > 12 months unexplained, end ≥ start.
  6. Length: 1–2 pages / 300–900 words; summary present and ≤ 80 words.
  7. Keywords: with a job ad, matched / missing keywords (normalised, stop words removed, 6 languages);
     without, a general skills-section check.
- Score ring + list; clicking a check scrolls to the field.

**AI review** (button "Find weak points with AI", Pro):
- New route `POST /api/ai/resume` (same guard chain as `/api/ai`: rate limit, configured, requester,
  daily cap, monthly allowance, size limit 40k chars, `EntitlementService.assert('resume.ai-review')`,
  capacity, usage tracking). Body `{ mode: 'review' | 'import', text, jobAd?, locale }`.
- `review` → JSON `{ summary, weakPoints: [{ section, severity: 'high'|'medium'|'low', issue, original,
  suggestion }] }` (max 12). `import` → the structured resume (form schema). JSON validated with a strict
  parser; one retry on bad JSON; error message otherwise.
- UI: cards sorted by severity, "Apply fix" replaces `original` in the matching form field (exact match, else
  copy-to-clipboard + "paste it where it fits"); "Apply all"; undo.
- Provider: `services/ai/provider.ts` gains `runJsonTask(system, user)` for Groq and Anthropic. Groq limit
  (8K tokens/min site-wide) → resumes are trimmed to ~12k chars, error "busy, try again in a minute".

## Invoice Generator (`/invoice-generator`, workspace `invoice`)

**Form**: seller (name, address, email, phone, tax ID, logo), client (name, address, tax ID), number, issue
and due date, currency, items[] (description, qty, unit price, VAT %), discount %, shipping, notes, payment
terms / bank details (free text), "VAT exempt / reverse charge" note toggle. Draft and seller details kept in
localStorage; the invoice number increments after each download.

**Totals** (`lib/invoice/totals.ts`, pure, unit-tested, integer cents): line net = qty × price; discount
spread across lines pro rata; VAT per line; breakdown table per rate; shipping taxed at the main rate; total.
Live in the form and drawn in the PDF.

**Country preset**: new `GET /api/geo` → `{ country }` from `countryOf(clientIp)` (DB-IP, already used by
analytics; null when unavailable). `lib/invoice/countries.ts` maps country → `{ currency, taxName,
standardRate, reducedRates, locale }` for EU-27, UK, CH, NO, US (sales tax 0 default), CA, AU, NZ, MA, DZ, TN,
AE, SA, TR, IN, JP, BR, MX; fallback: browser locale region, then EUR/VAT. Shown as "Set for France · change".
User choice wins and is remembered.

**Signature**: reuses `features/editor/SignatureDialog.tsx` (draw / type / upload). Free: used for this
invoice (and the local vault). Pro: "Save to my account" → new table `user_signature (user_id PK, png BLOB ≤
200 KB, width, height, updated_at)` in the admin schema; `GET/PUT/DELETE /api/account/signature`
(same-origin, session, entitlement on PUT); included in account export and deletion. Shown first when signed in.

**Stamp** (Pro): PNG/JPG ≤ 2 MB, size slider, placed over/beside the signature box; transparency kept.

**PDF**: the invoice renderer gains per-line VAT column, tax breakdown, seller/client tax IDs, payment
details, and a signature + stamp block bottom-right; applies to all invoice designs.

## Code layout

- `src/lib/resume/{model,ats-score,extract,keywords}.ts` (+ tests)
- `src/lib/invoice/{totals,countries}.ts` (+ tests)
- `src/features/resume/ResumeWorkspace.tsx` (+ form, score panel, AI panel components)
- `src/features/invoice/InvoiceWorkspace.tsx` (+ form, signature/stamp block)
- `src/app/api/ai/resume/route.ts`, `src/app/api/geo/route.ts`, `src/app/api/account/signature/route.ts`
- Edits: `lib/pdf/create.ts` / `create-render.ts` (invoice fields, signature, ATS design), `create-designs.ts`,
  registry `create.ts`, `types.ts`, `ToolWorkspace.tsx`, entitlements `features.ts` / `plans.ts`,
  `services/admin/schema.ts`, account export/delete, redirects (`next.config` / proxy), home, demos, i18n.
- CreateWorkspace loses the Maker branch.

## Errors

AI not configured / busy / allowance used → existing messages; scan PDF → "this file is a picture, run OCR
first" with link; DOCX parse failure → message; geo failure → silent fallback; signature API down → keep the
local signature, show "not saved to account".

## Tests

Unit: totals (rounding, mixed rates, discount, shipping), countries map, ATS checks (fixtures: good resume, scan,
two-column, no dates, job-ad match), AI JSON parser, resume mapper, signature route (auth, size, plan).
e2e: both tools load, Free invoice downloads with correct totals, Pro gates show the notice, 301 from the old
slug, 375 px no overflow. Browser check of both tools (light/dark, 1440/375).

## Out of scope

Recurring invoices, sending invoices by email, payment links, e-invoicing formats (Factur-X/UBL),
cover letters, server-side PDF generation.
