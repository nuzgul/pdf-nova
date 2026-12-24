# PDF NOVA — persistent development instructions

## Continue the existing product

- The product name is PDF NOVA. Preserve historical transcripts and internal storage keys; do not change routes to rename the brand.
- Every tool opens empty and asks for a file (owner rule, 2026-10-16): the active document session only restores a document in the tool that opened it (reload recovery, `getActiveDocumentFor`); moving to another tool needs an explicit hand-off. Preserve original/committed revisions, protect dirty work (Save & Continue downloads it), and clear local document data on Close Document.
- Local Compare PDF and PDF Form Builder are Free, as explicitly requested. Keep EntitlementService as the source of plan decisions.
- Target self-hosted LibreOffice/Gotenberg for server conversion; AI configuration is deferred by request. See `docs/SELF_HOSTED_CONVERSION.md`. Do not advertise a provider as working until its real output is verified.

- Start by reading only the newest entries at the top of `docs/HANDOFF.md` (newest first; the first ~80 lines).
  Open the other docs only when the task touches them, and search them (grep) rather than reading them whole:
  `docs/TOOL_STATUS.md` (per-tool status), `docs/ARCHITECTURE.md`, `docs/BACKEND_REQUIRED.md`, `docs/SEO.md`,
  `docs/conversation.md` (product history), `README.md`. The repository is the source of truth for implemented
  behavior. Preserve existing features, routes, and completed designs.
- Do not rebuild the project, redesign completed work, or rewrite architecture unnecessarily.
- Before editing, run `git status`, `git branch -a`, and `git log --all --oneline --decorate -30`.
  Inspect the newest development branch before selecting a base; do not assume `main` contains
  the latest work. At this takeover, Claude's latest work was `origin/claude/inspiring-galileo-9g9wm8`
  at `5ed55e5`, while `main` held only the initial commit. Recheck this in future sessions.
- Preserve uncommitted user files. Report the branch, current state, baseline build/check results,
  completed work, limitations and recommended next task before implementation.

## Priority order

1. SEO: truthful content, canonical URLs, crawlability, metadata and structured data.
2. Performance and Core Web Vitals.
3. Exact Stitch design fidelity.
4. Make every PDF tool genuinely functional.
5. Security.
6. Responsive desktop and mobile UX.

Stitch exports in `design/stitch/` are the visual references. Keep their layouts and tokens;
merge missing behavior rather than replacing completed work. Never claim exact fidelity without
a side-by-side comparison. Do not import invented statistics, certifications or fake results from mockups.

The homepage now follows the user-supplied “5 Workflows & Architectural Geometry” screen
`b6143c7c27ed4bec90bb438a219e2f62` in Stitch project `7119639570972186998`.
Its red/ivory tokens are scoped to `.nova-home`; preserve the existing tool-workspace theme.
Keep workflow steps linked to actual tools and distinguish guided steps from automated processing.
The user's homepage refinement puts Precision Instruments Catalog before Engineered Document Workflows,
restores the original marketing-menu links and pricing comparison, and retains the red geometric theme
and “A Lighter Way to Work with PDFs” section. Preserve the requested stronger card borders/shadows.
Latest clarification: use the previous centered HomeHero and SiteHeader for the top of the page,
with red styling and geometric backgrounds. Requested Stitch homepage ID is
`4a89965d9028432d9558412989fe93ea`; direct access is unavailable, so exact matching to that screen
must be verified when its export is supplied. Do not replace the preserved lower sections.

## Implementation rules

- Prefer reliable browser/local PDF processing. Use the existing server/provider abstractions
  where browser processing is insufficient. Never fake successful processing or PDF output.
- Keep Server Components, the tool registry, lazy per-tool workspaces and worker architecture.
  Avoid heavy PDF libraries in shared layouts or initial bundles.
- `live` requires real end-to-end output verification. Document partial, UI-only, planned,
  provider-dependent and unverified behavior honestly. Provider configuration alone does not
  prove a tool works or is usable by current visitors.
- Keep unknown tool slugs as 404s; unavailable tools and private app pages stay `noindex`.
  Structured data and visible copy must describe actual available behavior. Keep canonical origin,
  robots and sitemap policies consistent. Set the real public origin before enabling indexing.
- Use `EntitlementService` for plan decisions. Do not bypass entitlements to make a test pass.
- Provider credentials must remain server-only (`src/lib/env.ts`). Never commit secrets or `.env`
  files; `.env.example` contains placeholders only. Never log document contents, filenames,
  passwords or request bodies. Keep cloud upload/privacy disclosures accurate.
- Preserve the distinctions between whiteout and redaction, simple signatures and certificate
  signatures, and local document reconstruction and high-fidelity provider conversion.

## Editor and workspace interaction rules

- Keep Edit & Markup first in the tool directory. Preserve the Stitch workspace while prioritizing
  document space, a compact contextual inspector and the session-persistent sidebar toggle.
- Tool selection must expose settings immediately. Use the shared object model for tool defaults and
  selected-object properties; maintain identical typography and opacity in the preview and export.
- Objects must be draggable directly without switching modes. Keep transforms in visual PDF points,
  keep images proportional, and cover creation, styling, transformation, deletion and cancellation in history.
- Validate editor work using real PDF export, reopening, extracted coordinates/annotations and rendered
  pixels. A responding button or an SVG overlay alone does not prove correctness.
- Existing-text replacement removes the original glyphs from the page's own content stream on save (owner-approved
  S26, `src/lib/pdf/remove-text.ts`): only page-level shows are rewritten, into a NEW stream (shared streams stay
  untouched), and every rewrite is re-checked. Text in form XObjects, clipping text or unreadable fonts falls back
  to the cover, labelled "Covered, original kept underneath". Never claim removal the export did not do.
  Preserve detected styles, disclose font fallbacks, and keep whiteout distinct from the permanent redaction
  workspace.
- Preserve lazy loading, worker exports, animation-frame pointer updates, bounded ink data and reduced-motion
  behavior. Do not re-render the base PDF on every pointer movement.

## Verification and handoff

- Install from the lockfile with `npm ci` (Node >=22; `.nvmrc` recommends 22).
- Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` as appropriate.
  The typecheck command generates Next.js route types before running TypeScript.
- Run production browser tests with `npm run test:e2e` after building. Provider integration tests
  require the actual service. State skips and unverified providers, not just passing counts.
- Limit test workers on resource-constrained machines (`npm test -- --maxWorkers=2`,
  `npm run test:e2e -- --workers=2`). Avoid competing builds/tests if timeouts occur.
  `PLAYWRIGHT_CHROMIUM_EXECUTABLE` can select an installed Chromium/Edge browser.
- Check lazy-loading with `npm run check:bundles -- http://localhost:3000` against a production server
  after changing workspace imports or routing. Bundle checks are not Core Web Vitals measurements.
- Format changed files with Prettier; avoid unrelated whole-repository formatting.
- Update handoff/status docs with evidence, remaining gaps and the next prioritized task. Do not
  mark untested functionality complete or present an old Lighthouse score as a new measurement.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
