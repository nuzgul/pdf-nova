# Premium UI audit — PDF NOVA web (first pass, audit only)

Date: 2026-11-20. Skill: `premium-ui` 2.3.0 (steps 1-4). No application code was changed.
Scope: public home (`/`), one tool page, and the shared chrome they use (headers, navigation, buttons, cards, inputs,
footers). Admin, account and billing screens are out of scope.

**Tool page chosen: Edit PDF (`/edit-pdf`, "Edit PDF Text").** It is the most-used tool: 33 of 45 finished tool runs
(28 days) and 38 of 54 (7 days) in the site analytics quoted in `C:\claude\MARKETING AGENT\docs\GROWTH.md`. It is also
the page all marketing points to. Only its empty state (before a file is opened) was audited: no file was uploaded.

## Method

- **Source: the live site https://pdf-nova.com** (revision of `deploy-20261118-124829`), read-only: no sign-in, no
  form, no upload. Headless Chrome 375×812 (touch, mobile) and 1440×900, light and dark (`prefers-color-scheme`,
  no stored choice), `en-US`. The site's own `/api/analytics` beacon and every ad/YouTube/Turnstile host were
  blocked, so these visits are not in the owner's numbers and no ad impression was requested.
- Screenshots in `before/`: `<page>-<width>-<theme>-fold.png` (first screen) and `-full.jpg` (whole page).
- Measured in the page (all visible elements): font sizes, text under 12 px, text contrast against the nearest solid
  background, interactive targets under 24 / 44 px, radii, infinite animations, horizontal overflow, left edges.
  Contrast pairs were then recomputed from the token values in `src/styles/tokens.css` (table below); readings over
  gradients and images were discarded as unreliable. The capture script is kept outside the repo in the session
  notes folder (`premium-ui-capture.mjs`) so the same numbers can be taken after each batch.
- Code read: `tokens.css`, `globals.css`, `features/home/**` (incl. `home.css`), `SiteHeader`, `SiteFooter`,
  `AppShell`, `ToolFinder`, `Button`, `ToolHeader`, `AddFilesZone`, `QuickStartDropzone`, the tool route.

## Rules that bind this work (project wins over the skill)

- Fixed: the palette in `tokens.css` ("Editorial Obsidian & Vermilion": vermilion `#a3000a`/`#c9201d`, obsidian
  ink, alabaster paper, obsidian dark theme), Space Grotesk (display) + Hanken Grotesk (text), the type, radius and
  spacing tokens. **No brand colour or font change is proposed.** One token-level contrast defect is fixed by using a
  different existing role, not by changing a colour (see L1).
- Owner-approved and kept unless he says otherwise (AGENTS.md, `docs/history/owner-requests.md`, HANDOFF): the
  centred HomeHero with red geometric backgrounds; "stronger card borders/shadows" and "consistent subtle drop
  shadows to all relevant surfaces … reusable design tokens instead of custom shadows everywhere" (request §19,
  2026-10-16, incl. the layered `shadow-sm`); the animated "Explore all tools" button (2026-10-02); the "Try Premium"
  sheen (2026-10-19); the Browser Runtime gradient card; the promo video; the compact tool identity row on tool pages
  (2026-10-16); the uppercase editorial eyebrows of the Stitch homepage.
- Hard rules: no fake data, no copy changes without approval, every feature stays reachable, logical `ms-/me-`
  classes (Arabic is RTL), token classes only, Server Components by default.
- **Doc drift found:** `docs/DESIGN_SYSTEM.md` still describes the old Stitch "Paperly" system (primary `#3525cd`
  indigo, Inter). The code moved to the homepage's vermilion system (header comment of `tokens.css`). The tokens are
  treated as the truth; the doc should be updated (PLAN batch 0, doc only).

## Stitch: functional inventory (what must survive any batch)

Stitch screens are a functional reference (`design/stitch/pdf_nova_5_workflows_architectural_geometry`,
`pdf_now_modern_responsive_web_homepage`, `pdf_now_desktop_pdf_editor_workspace`). Inventory of the live screens:

- **Home:** marketing header (logo→home, 6 nav links, tool search ⌘K, language, theme, Dashboard, Try Premium →
  /pricing, account menu, phone drawer with nav + popular tools + account + language); hero (brand line, H1, intro,
  drop card: Choose a PDF / drop files, tool suggestions after a pick, "Explore all 49 tools", 3 trust items); tool
  marquee (49 links); 3 trust items; promo video (theme- and locale-matched, poster under reduced motion); catalog
  with 7 filters and availability per card ("In your browser" / not available), flagship Edit PDF card → editor;
  "A Lighter Way" comparison (→ /tools, → /privacy); 4 metrics (live local-tool count); pricing snapshot (Free / Pro,
  CTA band); ad slot (Free visitors, server-decided); footer (about, privacy, contact + support mail, 4 link columns,
  blog/about/contact/legal, credit).
- **Edit PDF (empty state):** workspace top bar (sidebar toggle, logo, tool search, "Local tools" status, language,
  theme, account, phone drawer); collapsed sidebar (quick open, workspace nav, core tools, account nav); tool identity
  (H1); drop zone (Choose a PDF, drop, Open from Google Drive / Dropbox / OneDrive); click-to-load tutorial video with
  privacy note; breadcrumb, intro, 2 chips; How to use (3 steps); Why use (3 points); processing-on-device note;
  4 related tools with info popovers; 6 guides; FAQ (2); site footer (about, help/blog/about/contact, mails, 2 chips,
  3 link columns, legal, language, status, credit).

## What is already good and stays

- A real brand system, applied in both themes: vermilion on alabaster, obsidian dark theme (`#131215`, text
  `#e9e4e1`, not pure black/white); main text contrast 8.87:1 light, 10.67:1 dark; primary button white on
  `#c9201d` 5.66:1 in both themes. Dark mode is not "harsh": surfaces step lighter, red stays the accent.
- Theme set before first paint (no flash), follows the system until the visitor chooses; global
  `prefers-reduced-motion` reset; every custom animation has a reduced-motion path.
- No horizontal overflow at 375 px on either page (`scrollWidth − clientWidth = 0`).
- Visible 2 px vermilion `:focus-visible` ring everywhere; skip link to `#main`; landmarks and labelled navs; a Shift+Tab
  sample of 15 controls on home never left focus under the fixed header.
- Task first on the tool page: the drop zone is the first block; honest local-processing wording ("Files stay on this
  device", "Covered … kept underneath" elsewhere); the tutorial video loads only on click.
- Drop zones already react to a dragged file (`AddFilesZone` border + tint, `QuickStartDropzone` ring).
- Two families only (Space Grotesk for display/labels, Hanken Grotesk for text), self-hosted via `next/font`.
- Honest content: no fake stats, real tool count, availability per tool card.

## Findings — Home (`/`)

Severity: **P0** visible defect or accessibility failure · **P1** hierarchy or consistency problem a visitor feels ·
**P2** polish.

| #   | Sev | Trait                     | Finding (measured)                                                                                                                                                                                                                                                                                                                                                                                  | Seen in                                                                 |
| --- | --- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| H1  | P0  | misaligned                | **Footer wordmark squashed to 28×28 px at ≤800 px** (should be ~149×28). Cause: `home.css:689-692` `.nh-brand img { width: 28px; height: 28px }`, left from an older square logo.                                                                                                                                                                                                                   | `home-375-light-full.jpg`, `home-375-dark-full.jpg` (footer)            |
| H2  | P0  | low-contrast              | **Unreadable microtext:** 82-84 visible text elements under 12 px; 8 px ×7-8, 9 px ×2-6, 10 px ×21-22, 11 px ×47-53 (home.css + `text-[10px]`). Worst: card footer "In your browser" 8 px on phones, group meta "7 instruments // suite 1A" 9 px, footer headings 10 px, footer links 11 px, filter counts 10 px, brand tagline 8 px.                                                               | `home-375-light-full.jpg` (catalog, footer); `home-1440-light-full.jpg` |
| H3  | P0  | low-contrast              | **Muted text below 4.5:1 in light:** `.nh-group-title > span`, `.nh-card-bottom > span` and footer legal links use `--color-outline` `#906f6b` as text: 4.28:1 on `#fbf9f6` (and these are 8-10 px). Dark passes (5.63:1).                                                                                                                                                                          | `home-1440-light-full.jpg` (catalog meta, footer bottom)                |
| H4  | P0  | — (a11y)                  | **Moving content with no pause control (WCAG 2.2.2):** tool marquee loops forever (160 s, pauses only on hover/focus, so not on touch); promo video autoplays and loops (stops only under reduced motion); "Explore all tools" border orbit + arrow nudge infinite; hero eyebrow dot `animate-pulse` infinite; Try Premium sheen infinite. 6 infinite animations at 1440, 4 at 375, plus the video. | `home-1440-light-fold.png` (all visible together)                       |
| H5  | P1  | weak-hierarchy, cluttered | Hero stacks five labels/claims before and around the action: eyebrow pill + "PDF NOVA" line + H1 + intro, then **two trust rows of 3 claims each** (inside the card and under the marquee) and **two equal-weight CTAs** (solid "Choose a PDF" + animated outlined "Explore all 49 tools").                                                                                                         | `home-1440-light-fold.png`                                              |
| H6  | P1  | cluttered                 | Geometry lines run **through the H1 and the intro text** (compass circle crosses "PDFs." at 1440 and the last line "job." at 375). Decoration competes with the most important text.                                                                                                                                                                                                                | `home-1440-light-fold.png`, `home-375-light-fold.png`                   |
| H7  | P1  | inconsistent-spacing      | Hero vertical gaps 24 / 20 / 40 / 32 / 32 / 40 px (pill→H1→intro→card→marquee→trust→video): 4 values with no rule.                                                                                                                                                                                                                                                                                  | `home-1440-light-fold.png`                                              |
| H8  | P1  | low-contrast (targets)    | 149 of 162 targets under 44 px; 41 under 24 px at 1440 (35 at 375): footer links 16-20 px tall, card "Explore" links 17 px, "Read our privacy policy" 14 px, "Explore all 49 tools in the directory" 17 px. Under 24 px fails WCAG 2.5.8 when the links are stacked in lists.                                                                                                                       | `home-375-light-full.jpg` (catalog, footer)                             |
| H9  | P1  | flat-buttons, no-feedback | Buttons: `Button` has no pressed state; "Choose a PDF" is hand-rolled (not `buttonClasses`) in `QuickStartDropzone.tsx:129`; header "Try Premium" is `min-h-8` (32 px); hero CTAs ~44 px; pricing CTAs 40 px. Same role, three sizes.                                                                                                                                                               | `home-1440-light-full.jpg`                                              |
| H10 | P1  | no-depth                  | Elevation has no logic: 7 shadow tokens plus 17 `box-shadow` literals in `globals.css`/`home.css`; the owner's 5-layer `shadow-sm` sits on cards, chips (×49 in the marquee), the search button and pricing alike, so nothing reads as "raised". Contradicts the owner's own request for reusable shadow tokens.                                                                                    | `home-1440-light-fold.png` (marquee chips, search)                      |
| H11 | P2  | misaligned                | Radii off-scale in `home.css`: 5 px, 7 px next to the token steps 4/6/8/12/16 (7 distinct values on one page).                                                                                                                                                                                                                                                                                      | code + `home-1440-light-full.jpg`                                       |
| H12 | P2  | inconsistent-spacing      | At 375: eyebrow pill wraps to two lines; trust separators (•) dangle at line ends; "place." orphan in the H1.                                                                                                                                                                                                                                                                                       | `home-375-light-fold.png`                                               |
| H13 | P2  | low-contrast              | Dark: "In one place." uses `text-primary-container` `#c9201d` on `#131215` = 3.30:1 — passes for its 36-54 px size only; it is the one place where the dark theme does not switch red text to its dark role (`#ff9e92`, 9.38:1). Brand call, not a defect.                                                                                                                                          | `home-1440-dark-full.jpg`                                               |
| H14 | P0  | no-feedback               | **"Choose a PDF" in the home hero never shows a keyboard focus ring:** its file input is a sibling of the label, so the label's `has-[:focus-visible]` ring never matches (found while building Batch 3; WCAG 2.4.7).                                                                                                                                                                               | `QuickStartDropzone.tsx` (code), keyboard                               |

## Findings — Edit PDF (`/edit-pdf`, empty state)

| #   | Sev | Trait                      | Finding (measured)                                                                                                                                                                                                                                                                     | Seen in                                                        |
| --- | --- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| T1  | P1  | weak-hierarchy             | **The H1 is the smallest heading on the page:** "Edit PDF Text" 14 px (`text-title-sm`), category line 10 px; section H2s are 16-22 px ("Video tutorial" 18, FAQ 22). Nothing above the fold says what the tool does: the intro sentence sits under a ~400 px video (y≈1050 at 1440).  | `edit-pdf-1440-light-fold.png`, `edit-pdf-1440-light-full.jpg` |
| T2  | P1  | misaligned                 | **Six different leading edges** for the section headings at 1440: 24, 48, 108, 336, 352 px (+614 for the second column); video centred at 736 px, FAQ centred at 680 px, breadcrumb/intro left at full width.                                                                          | `edit-pdf-1440-light-full.jpg`                                 |
| T3  | P1  | harsh-dark-mode            | The tutorial poster (`public/videos/edit-pdf-tutorial.webp`, light artwork) is a ~736×400 bright block in dark mode, the brightest thing on the screen.                                                                                                                                | `edit-pdf-1440-dark-fold.png`                                  |
| T4  | P1  | generic-cards, no-depth    | Every block below the workspace is the same white card with the same Google-style shadow `rgba(60,64,67,.3/.15)` (How to use, Why use ×3, Related ×4, Guides ×6, FAQ ×2 = 16 cards): no grouping by surface, everything at one elevation.                                              | `edit-pdf-1440-light-full.jpg`                                 |
| T5  | P1  | plain-inputs, low-contrast | Tool search (top bar) is a button styled as a field with **no border**; its edge is only the 5-layer shadow: fill `#fff` on `#fbf9f6` (1.04:1) in light, `#1b1a1e` on `#131215` in dark where the black shadow is invisible. 40 px tall; placeholder truncated to "Search to…" at 375. | `edit-pdf-375-light-fold.png`, `edit-pdf-1440-dark-fold.png`   |
| T6  | P1  | low-contrast (targets)     | 45 of 55 targets under 44 px; 31-32 under 24 px: breadcrumb links 14 px tall, footer links 18 px (related-tool titles measure 18 px but their `::after` covers the whole card, so they pass); cloud buttons `min-h-8` (32 px) with 11 px labels.                                       | `edit-pdf-375-light-full.jpg`                                  |
| T7  | P2  | flat-buttons               | "Choose a PDF" here has no icon, on home it has one; both are hand-rolled copies of the primary style (`AddFilesZone.tsx:84`, `QuickStartDropzone.tsx:129`) instead of `buttonClasses`.                                                                                                | `edit-pdf-1440-light-fold.png` vs `home-1440-light-fold.png`   |
| T8  | P2  | no-depth                   | Drop zone: dashed inner box radius 12 px inside a 12 px card with 12 px padding (inner should be 0-4 px: concentric corners); 320 px tall and mostly empty at 1440; dashed border `outline-variant/60` ≈ 1.5:1.                                                                        | `edit-pdf-1440-light-fold.png`                                 |

## Findings — Shared chrome

| #   | Sev | Trait              | Finding                                                                                                                                                                                                                                                                                      | Seen in                                                               |
| --- | --- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| C1  | P1  | inconsistent       | **Two different footers:** home has its own `nh-footer` (4 columns Editing/Convert/Sign/Workspace, 10-11 px text) while every other page uses `SiteFooter` (3 columns Workspace/Productivity/Security & Legal, 12-13 px, chips, language, status). Same brand, two link sets and type sizes. | `home-1440-light-full.jpg` vs `edit-pdf-1440-light-full.jpg` (bottom) |
| C2  | P2  | generic-nav        | Two headers are legitimate (marketing vs workspace) but differ in details: logo 30 vs 26 px, search as a raised 40×40 white tile (home) vs a wide shadowed field (workspace), theme toggle hidden on phones only in the workspace.                                                           | `home-375-light-fold.png`, `edit-pdf-375-light-fold.png`              |
| C3  | P1  | flat-buttons       | `Button` (7 variants) is used by 22 files while 54 files hand-roll primary fills (`bg-primary(-container) text-on-primary`); no `:active` state in the component; sizes 32/40/48 px.                                                                                                         | code                                                                  |
| C4  | P2  | generic-typography | 56 arbitrary `text-[10px]`/`text-[11px]` sizes outside the type scale; type tokens are fixed `px`, so a visitor's browser text-size setting is ignored (zoom still works).                                                                                                                   | code                                                                  |

## Contrast table (computed from token values)

| Pair                                                | Light           | Dark        | Verdict                                  |
| --------------------------------------------------- | --------------- | ----------- | ---------------------------------------- |
| on-surface text on surface                          | —               | —           | 15+:1, pass                              |
| on-surface-variant (muted text) on surface          | 8.87            | 10.67       | pass                                     |
| **outline used as text** on surface / lowest        | **4.28 / 4.49** | 5.63 / 5.22 | **fails in light** (H3)                  |
| white on primary-container fill (buttons)           | 5.66            | 5.66        | pass                                     |
| primary text on surface                             | 7.80            | 9.38        | pass                                     |
| primary-container as text on surface                | 5.39            | **3.30**    | dark: large text only (H13)              |
| accent on tint (identity chip, Pro badge)           | 7.24            | 9.57        | pass                                     |
| hairline border on surface                          | 1.26            | 1.40        | decorative only                          |
| default border (`surface-container-high`) on lowest | 1.22            | 1.24        | too weak where it bounds a control       |
| outline-variant border on surface                   | 1.62            | 1.92        | too weak for a control boundary (T5, T8) |

## Selector runs

Each screen group was run once, then once more with the vocabulary the script asked for (as SKILL.md allows).

```
# Home / landing, run 1 (unknown values reported)
python select_patterns.py --platform web --framework nextjs --app tool --screen home,landing --component header,nav,button,card,hero,footer,chip --traits weak-hierarchy,cluttered,generic-cards,no-depth,inconsistent-spacing,low-contrast,flat-buttons,misaligned --goal "clear hero hierarchy and one primary action on the landing page, calmer decoration and motion, consistent cards and buttons, readable small text, consistent shared header and footer" --has search,upload,dark-theme,video,pricing,i18n,rtl --tone editorial --density low --dark --a11y strict
# Home / landing, run 2
python select_patterns.py --platform web --framework nextjs --app tool --screen home,landing --component top-bar,button,card,chip,surface,text,background --traits weak-hierarchy,cluttered,generic-cards,no-depth,inconsistent-spacing,low-contrast,flat-buttons,misaligned --goal "<same>" --has search,upload,theme,video --tone editorial --density low --dark --a11y strict --all
#   -> UI-COMP-004, UI-BUTTON-002, UI-LAYOUT-001, UI-TYPE-010, UI-BUTTON-004, UI-SHADOW-004, UI-COLOR-009, UI-NAV-010
# Tool page, run 1 (unknown screens tool,upload reported)
python select_patterns.py --platform web --framework nextjs --app tool --screen tool,upload,empty-state,editor --component top-bar,search-field,button,card,accordion,chip,side-menu,input --traits weak-hierarchy,generic-cards,no-depth,misaligned,plain-inputs,harsh-dark-mode,inconsistent-spacing --goal "the tool name and what it does are the first thing read, one clear upload action, quieter repeated cards below, consistent search field and buttons with the home page, dark mode without bright blocks" --has upload,download,search,theme,video --tone utility --density high --dark --a11y strict --all
# Tool page, run 2
python select_patterns.py --platform web --framework nextjs --app tool --screen editor,empty-state,detail <rest identical to run 1, without --all>
#   -> UI-COMP-030, UI-SHADOW-005, UI-SHADOW-004, UI-DARK-006, UI-TYPE-004, UI-COLOR-001, UI-INPUT-011, UI-LAYOUT-002
# Look-ups for what the audit needed and the brief did not offer
python select_patterns.py --find "<pause autoplay | marquee | target size | minimum text size | elevation scale | footer | drop zone | page title tool>"
```

## Selector feedback (first real-product run — for the library)

Offered but wrong or weak for this product:

- **UI-NAV-010** "Search as a full-screen task sheet" (home run 2, #8): its own `avoid` says "a single keyword search,
  where an inline field is faster" — PDF NOVA's tool search is exactly that. The `avoid` text should exclude it when
  `--has search` is the only search feature.
- **UI-COMP-010** "Trial and cancel" (home run 1, #8): no free trial exists; only `pricing` in `--has` triggered it.
  Should require `--has trial` (or `payment`).
- **UI-TYPE-010** "Hero type and gap table" ranked _strongly recommended_ although its own `avoid` excludes "a product
  that already has its own type scale". The selector cannot know that; a flag such as `--has type-scale` (or
  defaulting to "existing project") would let it demote this. Only its equal-gap idea (24/32/40) is used here.
- **UI-LAYOUT-001** "One left edge": `avoid` "deliberately centred hero layouts" — the owner mandated a centred hero.
  Correct pattern for the tool page, wrong for the home hero; the brief gives no hint which.
- **UI-SHADOW-005** "Hairline borders instead of shadows" (#2 for the tool page) conflicts with an explicit owner
  request for soft shadows on all surfaces. Not the selector's fault, but a `--keep shadows` style constraint would help.
- **UI-TYPE-004** "Tabular numbers" (tool run 2): no numeric columns on these screens; it came from `--screen detail`.
- **UI-TYPE-002**'s rule bans all-caps; an editorial brand built on uppercase eyebrows (tone `editorial`) is a
  legitimate exception the recipe should name ("brand-mandated tokens" is only in the verify line).
- **UI-COMP-030** "Empty state by cause" is about lists/search with four empty causes; a tool's first-run upload state
  has one cause. Fine as a reminder, over-ranked at #1.

Obvious patterns it failed to offer:

- **UI-FEEDBACK-018 "File drop"** — the primary function of both screens; `--has upload` was given and accepted, yet it
  was not offered in either run. `upload` should map to it.
- **UI-BUTTON-003 "Hit area larger than the visible control"** — not offered despite `--a11y strict` and 30-41 targets
  under 24 px. Strict accessibility should always surface it.
- **UI-SHADOW-008 "Shadow tokens, 2-3 levels"** — the `no-depth` trait (too many ad-hoc shadows) only produced
  concentric corners and hairlines; shadow tokens are the direct fix.
- **UI-TYPE-002 "Hierarchy by size and weight"** — not offered for `weak-hierarchy` in either run.
- **No pattern for pausing moving content** (WCAG 2.2.2: marquee, autoplay loop video, perpetual decorative
  animation). `--find "pause autoplay"` only returns a play/pause icon morph; `marquee` returns nothing. Library gap.
- **No `footer` or `header` component** in the vocabulary (`top-bar` only); `--screen tool`/`upload` unknown — a web
  tool site's two most common screen types.

## Direction (one, for the whole product)

1. **Colour roles:** unchanged tokens. Body text `on-surface`; all muted text `on-surface-variant` (never `outline`);
   red text uses `primary` (switches per theme); `primary-container` only for fills and display-size text.
2. **Type:** Space Grotesk + Hanken Grotesk and the `tokens.css` scale. Floor: 12 px for any readable text, 11 px
   only for the uppercase eyebrow tokens (`section-header`, `label-sm`). No arbitrary `text-[8-10px]`. The page H1 is
   always the largest heading on its page (tool H1 ≥ `headline-sm`).
3. **Surfaces and elevation:** keep the owner's soft-shadow look, expressed as **3 shadow tokens** (card, raised,
   overlay), obsidian-tinted, y-only. Repeated small controls (chips, search field) use a 3:1 border instead of a
   shadow. Dark: elevation by lighter surface plus border.
4. **Radius:** token steps only (4/6/8/12/16 + full for chips); inner radius = outer − padding.
5. **Spacing:** 4 px base; the hero uses one gap (32 px) between its parts; section rhythm unchanged.
6. **Navigation:** IA unchanged. Two headers (marketing, workspace) sharing logo size, 44 px controls and one search
   treatment; one footer component with one link set (owner chooses the columns).
7. **Buttons:** one `Button` for every primary action: 48 px main CTA, 44 px elsewhere (visual 32-40 px allowed with a
   44 px hit area on coarse pointers), pressed state (120 ms, 1 px sink), focus ring unchanged.
8. **Motion:** subtle (tool product). Motion explains a change; anything that moves on its own longer than 5 s gets a
   visible pause control or stops by itself; reduced-motion path kept.
9. **Responsive:** 375 first; 0 px overflow kept; no orphan or wrapped pill at 375.

Patterns chosen (8): **UI-COLOR-009, UI-TYPE-002 (size/weight part), UI-BUTTON-004, UI-BUTTON-003, UI-SHADOW-008,
UI-LAYOUT-001 (tool page only), UI-INPUT-011, UI-SHADOW-004 (polish).** Owner option, not in the direction:
UI-BUTTON-002 (single primary in the hero) because it changes the owner-requested animated Explore button.
Dropped: UI-COMP-004 (the real product shot already exists as the promo video; there is no real quote to show),
UI-TYPE-010 (own type scale), UI-SHADOW-005 (conflicts with the approved shadows), UI-DARK-006 (glow adds decoration
the direction is removing), UI-COMP-030, UI-TYPE-004, UI-COLOR-001 (already true), UI-NAV-010, UI-COMP-010.

Stitch styling overridden (each needs the owner's OK where marked in PLAN.md): the uniform `shadow-sm` on chips and
search (→ border), the uniform card shadow below the tool workspace (→ grouped surfaces), the Stitch microtext sizes
(8-10 px → 11-12 px).

## Not checked yet (pending)

- Full keyboard pass on both pages (only a 15-step Shift+Tab sample), screen reader, 200 % browser text size.
- Arabic RTL (`/ar`, `/ar/edit-pdf`) at both widths; other locales' longer strings in the hero pill and buttons.
- Reduced-motion render (code shows the paths; not rendered), real phone (S24 FE) and Safari/Firefox.
- The tool page with a document open (editor chrome) and the hover/drag states.
- Ad slot rendering (blocked during capture on purpose).
