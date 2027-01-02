# Resume Builder + Invoice Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "Resume, Invoice & Report Maker" with two separate tools, `/resume-builder` (structured form, ATS score, AI review) and `/invoice-generator` (per-line VAT, country preset, signature, stamp), as specified in `docs/superpowers/specs/2026-11-24-resume-invoice-pro-tools-design.md`.

**Architecture:** Two new client workspaces (`resume`, `invoice`) reuse the Create PDF engine (`lib/pdf/create*.ts`). Pure logic (ATS scoring, totals, country map, resume model) lives in `src/lib/resume` and `src/lib/invoice` with Vitest tests. Three small server routes: `/api/ai/resume`, `/api/geo` and `/api/account/signature`.

**Tech Stack:** Next.js 16 App Router, TypeScript, pdf-lib, pdfjs-dist, jszip, node:sqlite, Vitest, Playwright.

**Repo rules:** Work in `E:\CLAUDE PROJECTS\pdf-nova`, branch `claude/resume-invoice-pro`. Vitest needs `--maxWorkers=2`. Use `npm run lint`, `npx tsc --noEmit`. Keep each file's line endings. Never run `npm run build` while another session serves `.next`. Commit only your own paths.

---

## File map

| File | Owner task | Responsibility |
|---|---|---|
| `src/features/tools/types.ts` | T0 | add `'resume' \| 'invoice'` to `WorkspaceKey` |
| `src/features/tools/ToolWorkspace.tsx` | T0 | map the two keys to dynamic imports |
| `src/features/tools/registry/create.ts` | T0 | replace the Maker entry with `resume-builder` + `invoice-generator` |
| `src/lib/entitlements/features.ts`, `plans.ts` | T0 | keys `resume.ats`, `resume.ai-review`, `invoice.signature-cloud`, `invoice.stamp` (Pro + Enterprise) |
| `next.config.ts` | T0 | 301 `/(fr\|es\|de\|it\|ar)?/resume-invoice-report-maker` → `/resume-builder` |
| `src/features/create/CreateWorkspace.tsx` | T0 | drop the Maker branch (`MAKER_TABS`) |
| placeholder `src/features/resume/ResumeWorkspace.tsx`, `src/features/invoice/InvoiceWorkspace.tsx` | T0 | compile-only stubs, replaced by T1/T2 |
| `src/lib/resume/*`, `src/features/resume/*`, `src/app/api/ai/resume/route.ts`, `src/services/ai/resume.ts`, resume ATS design in `create-designs.ts` + samples | T1 | Resume tool |
| `src/lib/invoice/*`, `src/features/invoice/*`, `src/app/api/geo/route.ts`, `src/app/api/account/signature/route.ts`, `src/services/account/signature.ts`, `services/admin/schema.ts`, account export/delete, `lib/pdf/create.ts` + `create-render.ts` invoice part | T2 | Invoice tool |
| ToolDemo scenes, search synonyms, workspace heights, home Maker card, i18n (6 languages), e2e specs, related links | T3 | integration |

T1 and T2 never edit the same file. `create-designs.ts` belongs to T1 (resume entry only); `create.ts`/`create-render.ts` belong to T2.

---

### Task 0: Scaffolding (main session)

- [ ] Add the two `WorkspaceKey` members and the `WORKSPACES` entries:
```tsx
resume: dynamic(() => import('@/features/resume/ResumeWorkspace'), { loading, ssr: false }),
invoice: dynamic(() => import('@/features/invoice/InvoiceWorkspace'), { loading, ssr: false }),
```
- [ ] Stubs: `export default function ResumeWorkspace(_: WorkspaceProps) { return null; }` (same for invoice).
- [ ] Registry: two entries, `category: 'create'`, `processing: 'local'`, `status: 'live'`, `feature: 'create.templates'`, workspaces `resume` / `invoice`, SEO texts, howTo, benefits, faqs, related. Remove the Maker entry and every `related` reference to it.
- [ ] Entitlement keys added to `FEATURES` with a comment, and to the Pro and Enterprise lists in `plans.ts`.
- [ ] `next.config.ts` `redirects()`:
```ts
async redirects() {
  return [
    { source: '/resume-invoice-report-maker', destination: '/resume-builder', permanent: true },
    { source: '/:lang(fr|es|de|it|ar)/resume-invoice-report-maker', destination: '/:lang/resume-builder', permanent: true },
  ];
},
```
- [ ] CreateWorkspace: remove `MAKER_TABS` and the `maker` branch (tabs = `TABS`).
- [ ] Run `npx tsc --noEmit` and `npx vitest run src/features/tools --maxWorkers=2` → pass (registry test may require i18n entries: add en texts; other locales in T3).
- [ ] Commit `Scaffold: resume-builder and invoice-generator tools replace the Maker`.

### Task 1: Resume Builder (agent)

**Files:** create `src/lib/resume/{model,ats-score,keywords,extract}.ts` + `*.test.ts`, `src/features/resume/{ResumeWorkspace,ResumeForm,AtsPanel,AiReviewPanel}.tsx`, `src/services/ai/resume.ts`, `src/app/api/ai/resume/route.ts`; modify `src/lib/pdf/create-designs.ts` (one Pro design `resume-ats`), `src/features/create/samples/*.ts` (sample for it), `src/services/ai/provider.ts` (add `runJsonTask`), `src/i18n/messages/en/workspaces/resume.ts` (new).

**Interfaces:**
```ts
// lib/resume/model.ts
export interface ResumeEntry { title: string; org: string; location?: string; start?: string; end?: string; bullets: string[]; details?: string }
export interface Resume {
  name: string; headline: string; email: string; phone: string; location: string; links: string[];
  summary: string; experience: ResumeEntry[]; education: ResumeEntry[];
  skills: string[]; languages: string[]; certifications: string[];
}
export function emptyResume(): Resume;
export function toCreateFields(r: Resume, labels: ResumeHeadings): { title: string; subtitle: string; body: string };
export function fromCreateBody(title: string, subtitle: string, body: string): Resume; // samples → form
export function resumeToText(r: Resume): string; // ATS + AI input
// lib/resume/ats-score.ts
export type CheckId = 'readable' | 'columns' | 'contact' | 'sections' | 'bullets' | 'dates' | 'length' | 'keywords';
export interface AtsCheck { id: CheckId; status: 'pass' | 'warn' | 'fail'; points: number; max: number; detail: string; field?: keyof Resume }
export interface AtsInput { text: string; lines?: { x: number; y: number; page: number; text: string }[]; pages: number; hasTextLayer: boolean; jobAd?: string }
export function scoreResume(input: AtsInput): { score: number; checks: AtsCheck[]; matched: string[]; missing: string[] };
// lib/resume/extract.ts
export async function extractResume(file: File): Promise<AtsInput>; // PDF via pdf.js, DOCX via jszip word/document.xml
```
Body format the designs read (`create-render.ts` `parseBody`): `# Section`, `## Title, Org | start – end`, `- bullet`, plain lines; text above a `---` line goes to the side column in two-column designs.

Weights (sum 100): readable 20, columns 10, contact 10, sections 15, bullets 15, dates 10, length 10, keywords 10. Headings and action verbs in en/fr/es/de/it (Arabic headings recognised, verbs skipped).

- [ ] TDD `model.ts`: round trip `fromCreateBody(toCreateFields(sample))` equals sample for the `resume-classic` English sample.
- [ ] TDD `ats-score.ts` with fixtures in the test file: strong resume ≥ 80; `hasTextLayer:false` → readable fail and score ≤ 30; lines in two x-clusters → columns warn; no email → contact fail; job ad with "Kubernetes" missing from resume → in `missing`.
- [ ] `extract.ts` (no unit test for pdf.js; DOCX path tested with a jszip-built fixture).
- [ ] `resume-ats` design: Pro, single column, no image, no decor, Helvetica pairing, plain headings; English sample in each `samples/*.ts`; `create-templates.test.ts` still passes.
- [ ] `services/ai/resume.ts`: prompts + `parseReview(json)` / `parseImport(json)` strict validators (tests: good JSON, extra fields stripped, >12 points cut, bad JSON throws).
- [ ] `provider.ts` `runJsonTask({ system, user, maxTokens })` for Groq (`response_format: json_object`) and Anthropic.
- [ ] Route `/api/ai/resume`: same guard order as `src/app/api/ai/route.ts`, feature `resume.ai-review`, text ≤ 40,000 chars (trim to 12,000 for the prompt), jobAd ≤ 8,000; one retry on parse failure. Route test like the existing AI route tests (unauthenticated → 401/403, Free plan → 403, not configured → 503).
- [ ] UI: form (sections, add/remove/reorder entries), design gallery reuse from CreateWorkspace's components where exported (else a compact picker), preview + download via `createDocument`, draft in localStorage `pdfnova:resume-draft`; ATS panel (source: form or uploaded file, optional job ad, score ring, checks list, clicking a check focuses its field); AI panel (review cards by severity, Apply / Apply all / Undo; Import into builder). Pro gates: `proAccess()` pattern from CreateWorkspace (`/api/account/me` + `EntitlementService.can`), `UpgradeNotice` when not Pro; preview of score allowed? No — ATS score is Pro: show the panel with a blurred example and the notice.
- [ ] All UI strings in `i18n/messages/en/workspaces/resume.ts`.
- [ ] `npx tsc --noEmit`, `npm run lint`, `npx vitest run src/lib/resume src/services/ai src/lib/pdf/create-templates.test.ts --maxWorkers=2` → pass. Commit per step.

### Task 2: Invoice Generator (agent)

**Files:** create `src/lib/invoice/{totals,countries}.ts` + tests, `src/features/invoice/{InvoiceWorkspace,InvoiceForm,SignatureStampBlock}.tsx`, `src/app/api/geo/route.ts`, `src/app/api/account/signature/route.ts`, `src/services/account/signature.ts` + test, `src/i18n/messages/en/workspaces/invoice.ts`; modify `src/lib/pdf/create.ts` (invoice options), `src/lib/pdf/create-render.ts` (invoice renderer), `src/services/admin/schema.ts`, `src/services/account/export.ts`, account delete path, `src/i18n/messages/*/workspaces/create.ts` `pdf` labels (new PDF words, 6 languages).

**Interfaces:**
```ts
// lib/invoice/totals.ts — all money in integer cents
export interface InvoiceLine { description: string; quantity: number; price: number; taxRate: number }
export interface InvoiceTotals { lines: { net: number; tax: number }[]; subtotal: number; discount: number; shipping: number;
  taxes: { rate: number; base: number; tax: number }[]; taxTotal: number; total: number }
export function computeTotals(lines: InvoiceLine[], opts: { discountPct: number; shipping: number; shippingRate: number }): InvoiceTotals;
// lib/invoice/countries.ts
export interface CountryPreset { country: string; currency: string; taxName: string; standardRate: number; rates: number[]; locale: string }
export function presetFor(country: string | null, browserLocale?: string): CountryPreset;
```
`CreateDocumentOptions.invoice` gains: `items[].taxRate?`, `shipping?`, `seller?: { address?, email?, phone?, taxId? }`, `clientTaxId?`, `payment?`, `taxName?`, `exemptNote?`, `signature?: { png: Uint8Array; width: number; height: number }`, `stamp?: { bytes: Uint8Array; size: number }`. Old `taxRate` still works (applies to items without their own rate) so Create PDF keeps working.

- [ ] TDD totals: 2 × 10.00 @20 % + 1 × 5.50 @5.5 % → subtotal 2550, taxes [{20, 2000, 400}, {5.5, 550, 30}], total 2980; 10 % discount spreads pro rata before tax; shipping 500 @20 %; rounding per line then summed (half up).
- [ ] TDD countries: FR → EUR/TVA/20/fr-FR; DE → EUR/MwSt/19; GB → GBP/VAT/20; US → USD/Sales tax/0; MA → MAD/TVA/20; null + `fr-CA` → CAD; null + nothing → EUR/VAT/20. Rates per spec list (EU-27 standard rates as of 2026).
- [ ] `create-render.ts` invoice: VAT % column when any line has its own rate, tax breakdown rows per rate labelled with `taxName`, shipping row, seller details and tax ID under the business name, client tax ID, payment block, exempt note, signature + stamp block bottom-right (stamp drawn first, 30 % overlap). Use `computeTotals` (replace the inline totals at ~L687). Existing `create-templates.test.ts` passes; add tests: an invoice with two rates renders and its text contains both tax rows (extract with pdf.js like existing tests do, or assert on the totals passed to the renderer).
- [ ] Schema: `CREATE TABLE IF NOT EXISTS user_signature (user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE, png BLOB NOT NULL, width INTEGER NOT NULL, height INTEGER NOT NULL, updated_at INTEGER NOT NULL)`; service `get/put/remove` (PNG magic bytes check, ≤ 200 KB); include in export (base64) and delete.
- [ ] Route `/api/account/signature`: GET (session) → PNG or 404; PUT (same-origin, session, `EntitlementService.assert('invoice.signature-cloud')`, body ≤ 300 KB JSON `{ png: base64, width, height }`); DELETE. Tests: no session 401, Free 403, Pro PUT then GET returns same bytes, non-PNG 400.
- [ ] Route `/api/geo`: GET → `{ country }` from `countryOf(clientIp(request), dataDir)` when accounts are configured, else `{ country: null }`; `Cache-Control: private, max-age=3600`; rate limited like analytics.
- [ ] UI: form (seller block remembered in localStorage `pdfnova:invoice-seller`, client, dates, currency select, items with VAT % select from preset rates, discount, shipping, notes, payment, exempt toggle), live totals table, country chip "Set for {country} · change", signature (`features/editor/SignatureDialog.tsx`; Pro "Save to my account"; signed-in Pro loads it first), stamp upload (Pro, ≤ 2 MB, size slider), design picker (invoice designs), preview + download, number +1 after download. Pro gates as in CreateWorkspace.
- [ ] `npx tsc --noEmit`, `npm run lint`, `npx vitest run src/lib/invoice src/services/account src/lib/pdf --maxWorkers=2` → pass. Commit per step.

### Task 3: Integration (main session / agent after T1+T2)

- [ ] ToolDemo scenes for both slugs (reuse the Maker scene parts: form typing → resume with score ring; invoice with VAT rows and signature stroke), remove the Maker scene; ToolDemo test passes.
- [ ] search-synonyms (6 languages), workspace-heights (measure on the build), home `ArchitecturalHome.tsx` Maker card → "Resume & Invoice" card linking both tools, Popular card → Resume Builder.
- [ ] i18n: tool texts + workspace strings in fr/es/de/it/ar (`npm run i18n:extract -- --testTimeout=180000`, then translate new keys only; `npm run i18n:check -- --testTimeout=120000` → 0 missing).
- [ ] e2e: update `new-tools.spec.ts`, `site-shell.spec.ts`, `home-design.spec.ts`; add `resume-invoice.spec.ts` (both pages load; invoice Free download, totals text 29.80; ATS/AI show Pro notice for guests; 301 from old slug; 375 px no overflow).
- [ ] Full checks: typecheck, lint, unit (full), i18n:check, build, e2e subset. Browser check 1440/375, light/dark.
- [ ] Docs: HANDOFF top, `docs/history/owner-requests.md`, commit.
