# Premium UI plan — PDF NOVA web (proposal, nothing implemented)

Read `AUDIT.md` first (findings H*, T*, C*, the direction and the pattern ids). This plan turns them into small
batches, ordered by user impact. **Nothing here is approved yet.** Each batch: its own branch cut from the live branch
(`claude/inspiring-galileo-9g9wm8`), `npm run format`, `npm run typecheck && npm run lint && npm test`, `npm run build`,
the e2e specs listed, the "after" capture at 375/1440 light/dark next to `before/`, a line in
`docs/ui-premium/PROGRESS.md`, and the skill's outcome record (`library.py record`). No deploy without the owner's OK.

Legend: **OK needed** = changes something the owner explicitly approved, the content order, or link sets.

## Batch 1 — Defects and accessibility on home + Edit PDF (proposed first batch)

Why first: visible breakage and accessibility failures, no approved styling changes, no new copy, small diff.

| Fix                                                                                                                                                                                                                                                                                                                                                                    | Finding        | Pattern                 |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------- |
| Footer wordmark keeps its ratio on phones (delete the 28×28 rule, size by height)                                                                                                                                                                                                                                                                                      | H1             | — (defect)              |
| Text floor: nothing under 11 px; running text and links in `home.css` at 12 px; 11 px only for label/eyebrow tokens (changing the `label-sm` token itself is left for later). Replaces 8/9/10 px in `home.css` (catalog meta, card footers, filter counts, footer headings/links/legal, brand tagline, mobile overrides) and the 10 px category line in `ToolIdentity` | H2, T1 (label) | UI-TYPE-002 (size part) |
| Muted text uses `on-surface-variant` (8.87:1 light / 10.67:1 dark) instead of `outline` (4.28:1)                                                                                                                                                                                                                                                                       | H3             | UI-COLOR-009            |
| Stacked text links ≥ 24 px tall (padding, not bigger type): footer lists (home and site footer), breadcrumb, card "Explore", "Explore all tools", legal links                                                                                                                                                                                                          | H8, T6         | UI-BUTTON-003           |
| Update `docs/DESIGN_SYSTEM.md` to the vermilion tokens and fonts actually in use                                                                                                                                                                                                                                                                                       | doc drift      | —                       |

- Tokens: none changed. Components/files: `src/features/home/architectural/home.css`,
  `src/features/tools/components/ToolHeader.tsx`, `src/components/layout/SiteFooter.tsx`,
  `src/features/tools/components/ToolSeoContent.tsx` (breadcrumb), `docs/DESIGN_SYSTEM.md`.
- Verify: capture script — text under 11 px = 0, `outline`-coloured text = 0, targets under 24 px only `sr-only`/inline;
  footer logo ≈ 149×28 at 375; overflow still 0; side-by-side screenshots; e2e `home-design`, `home-marquee`,
  `responsive.mobile`, `theme`, `seo` (desktop + mobile); `/ar` and `/ar/edit-pdf` at 375 (RTL).
- Risk: slightly taller catalog cards and footer on phones (more text height). No layout change on desktop beyond
  a few px.

## Batch 2 — Edit PDF page reads first (most-used page) — OK needed

| Fix                                                                                                                                                                                                                | Finding | Pattern                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- | -------------------------- |
| H1 becomes the largest heading (`headline-md` 22 px on the empty state; section H2s `headline-sm` 18 px, FAQ included). The compact identity row stays; once a document is open the existing CSS hides it as today | T1      | UI-TYPE-002                |
| The existing intro sentence and chips move up, between the identity row and the drop zone (no new copy); breadcrumb stays with them                                                                                | T1      | — (order)                  |
| One content column with one leading edge for everything below the workspace (video, how-to, why, processing note, related, guides, FAQ); the second column of "Why use" is the only other edge                     | T2      | UI-LAYOUT-001              |
| Video poster in dark: framed on a dark surface and dimmed (`brightness(.85)`), or a dark poster variant if the owner prefers to make one                                                                           | T3      | — (dark rule)              |
| Below the workspace, group by surface instead of 16 identical cards: How to use + Why use + processing note as one section; related tools and guides as lighter level-1 cards                                      | T4      | UI-SHADOW-008 (card level) |

- Files: `src/features/tools/components/ToolHeader.tsx`, `src/app/[lang]/(workspace)/[tool]/page.tsx` (order only),
  `ToolSeoContent.tsx`, `ToolVideo.tsx`, `globals.css` (`.tool-header` rule kept).
- Applies to every tool page (shared components), not only Edit PDF — check 3 more tools (merge, compress, ocr).
- Verify: H1 font size ≥ every H2; left edges measured = 1 (+ second column); `seo` spec (H1, breadcrumb JSON-LD,
  FAQ JSON-LD unchanged); editor e2e `editor-layout`, `document-session` (header hidden with a document open);
  CLS < 0.1 (intro moves above a reserved-height workspace).

## Batch 3 — One button system — OK needed only for the header CTA size

| Fix                                                                                                                                                 | Finding | Pattern       |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------- |
| `Button`: pressed state (120 ms, 1 px sink), `md` 44 px, `lg` 48 px main CTA; hover kept                                                            | H9, C3  | UI-BUTTON-004 |
| "Choose a PDF" on home and tool pages uses `buttonClasses({ size: 'lg' })` on its `<label>` (same icon on both) instead of two hand-rolled copies   | T7, H9  | UI-BUTTON-004 |
| Small visible controls keep their look with a 44 px hit area under `(pointer: coarse)`: header Try Premium, cloud "Open from" buttons, icon buttons | H8, T6  | UI-BUTTON-003 |
| Drop zone: inner radius = outer − padding; dashed border at ≥ 3:1 (`outline`)                                                                       | T8      | UI-SHADOW-004 |

- Files: `src/components/ui/Button.tsx`, `src/features/workspace/AddFilesZone.tsx`,
  `src/features/tools/components/QuickStartDropzone.tsx`, `src/components/layout/SiteHeader.tsx`, the cloud-drive
  picker buttons (`src/features/cloud-drives/`), `globals.css` (`.premium-cta` hit area).
- Not in this batch: the other ~50 screens that hand-roll primary fills (later, screen group by group).
- Verify: measured heights; press state at 25 % speed and with reduced motion; keyboard Enter/Space on the label
  opens the file dialog; e2e that pick files (`document-session`, `home-marquee`, editor open specs).

## Batch 4 — Moving content can be paused (WCAG 2.2.2) — OK needed (owner-requested animations)

| Fix                                                                                            | Finding |
| ---------------------------------------------------------------------------------------------- | ------- |
| Tool marquee: visible pause/play button (`aria-pressed`), still pauses on hover/focus          | H4      |
| Promo video: pause/play button on the video (still poster-only under reduced motion)           | H4      |
| "Explore all tools" orbit + nudge: one 3.2 s run on load, then rests; replays on hover/focus   | H4      |
| Hero eyebrow dot: static (no `animate-pulse`); Try Premium sheen: one pass on load, hover kept | H4      |

- No library pattern exists (see Selector feedback); designed from `fundamentals.md` (motion explains a change).
- Files: `src/features/home/ToolMarquee.tsx`, `PromoVideo.tsx`, `HomeHero.tsx`, `globals.css` (`.explore-cta`,
  `.premium-cta`, `.tool-marquee`), `src/i18n/messages/*/home` (2 new labels "Pause"/"Play" ×6 locales — wording
  for the owner to approve).
- Verify: after 5 s `document.getAnimations()` shows no running infinite animation except the paused-able marquee;
  buttons reachable by keyboard and announced; `home-marquee` e2e updated; reduced-motion render.

## Batch 5 — Depth as tokens, inputs with a real edge — OK needed (approved shadows)

| Fix                                                                                                                                                                                                                                                      | Finding | Pattern       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- | ------------- |
| 3 shadow tokens in `tokens.css`: `card` (contact + lift, obsidian 8 %, y-only), `raised` (the owner's layered shadow, for the hero drop card and pricing), `overlay` (dialogs, popovers). The 17 literals and the Google-style card shadow map onto them | H10, T4 | UI-SHADOW-008 |
| Chips (49 marquee chips, cloud buttons) and the tool search use a 1 px `outline` border (≥ 3:1 both themes) instead of a shadow; search field gets hover/focus/active states and 44 px height                                                            | H10, T5 | UI-INPUT-011  |
| Off-scale radii (5, 7 px) move to token steps                                                                                                                                                                                                            | H11     | UI-SHADOW-004 |

- Files: `src/styles/tokens.css` (new tokens only; colours unchanged), `src/app/globals.css`,
  `src/features/home/architectural/home.css`, `src/components/layout/app/ToolFinder.tsx`, `.tool-chip`, `.tool-card`.
- Verify: `grep box-shadow` → only tokens; border contrast computed in light/dark; render both themes; dark shows
  elevation by surface + border.

## Batch 6 — Calmer home hero — OK needed (owner-approved hero)

| Fix                                                                                                        | Finding | Pattern                     |
| ---------------------------------------------------------------------------------------------------------- | ------- | --------------------------- |
| One gap (32 px) between hero parts                                                                         | H7      | UI-TYPE-010 (gap rule only) |
| Geometry fades under the text column (radial mask), stays visible around it                                | H6      | —                           |
| One trust row instead of two (the 6 claims merged into the 3-4 strongest; owner picks — content change)    | H5      | —                           |
| Option for the owner: "Explore all tools" as a text link next to the single solid "Choose a PDF"           | H5      | UI-BUTTON-002               |
| 375: eyebrow without the pill on phones (one line), `text-wrap: balance` on the H1, no dangling separators | H12     | —                           |

- Files: `src/features/home/HomeHero.tsx`, `src/features/home/architectural/home.css`,
  `QuickStartDropzone.tsx` (trust row), messages only if the owner changes the claims.
- Verify: hero gaps measured all 32 px; no line crosses the H1/intro in the 4 screenshots; `home-design` e2e.

## Batch 7 — One footer, aligned headers — OK needed (link sets)

| Fix                                                                                                                            | Finding |
| ------------------------------------------------------------------------------------------------------------------------------ | ------- |
| One footer component for every page (the owner picks the link columns; every link that exists today stays reachable somewhere) | C1      |
| Same logo height in both headers, one search trigger treatment, theme toggle reachable on phones in both                       | C2      |

- Files: `src/components/layout/SiteFooter.tsx`, `src/features/home/architectural/ArchitecturalHome.tsx`,
  `home.css` (footer rules removed), `SiteHeader.tsx`, `AppShell.tsx`, footer messages.
- Verify: link inventory before/after (no link lost); `seo` spec (internal links); `responsive.mobile`; RTL.

## Later (outside this first pass)

- Migrate the remaining hand-rolled primary buttons (54 files) and arbitrary `text-[10px]/[11px]` (56 uses) screen
  group by screen group; type tokens in `rem` so the browser text-size setting is honoured (C4).
- Editor chrome with a document open, pricing, account and admin are not audited yet.
- Pending checks from `AUDIT.md` (keyboard, RTL, 200 % text, reduced motion, real phone, Safari/Firefox).
