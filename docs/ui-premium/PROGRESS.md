# Premium UI — progress

Branch `claude/premium-ui-audit-536f44` (fast-forwarded onto `claude/inspiring-galileo-9g9wm8` @ `1fc6a35`).
Committed on 2026-11-20 (`aff40d9`, `578ac0a`, `1ff5b34`, `bab815e`), fast-forwarded into the live branch and
**LIVE since 2026-11-20** (tag `deploy-20261120-122558`, rollback image `pdf-nova-app:before-premium-ui-20261120-122558`).

## State (2026-11-20)

All seven batches of `PLAN.md` are implemented as a preview, with these limits:

| Batch | Status | What changed |
| --- | --- | --- |
| 1 Defects + a11y | done, rendered, measured | footer wordmark ratio; no text under 11 px; muted text `on-surface-variant`; stacked links ≥ 24 px; filter row 660 px; `DESIGN_SYSTEM.md` updated |
| 2 Edit PDF reads first | done, rendered | H1 22 px (`headline-md`, 44 px chip); intro sentence in `ToolHeader` (`.tool-intro`, hidden once a document is open); one leading edge (video, FAQ); benefits without card boxes; poster `dark:brightness-75` |
| 3 One button system | done, rendered | `Button` pressed state, md 44 px, sm 44 px on touch; both "Choose a PDF" use `buttonClasses({ size: 'lg' })` + same icon; Explore uses the tonal variant; home input moved inside its label (focus ring bug H14); drop-zone inner radius; drive buttons 44 px on touch |
| 4 Moving content | done, rendered | pause toggle on the tool strip and the promo video (`home.pauseMotion`, 6 locales — **wording to approve**); status dot static; Explore orbit 1 run + 2 nudges, replays on hover/focus; Try Premium sheen one 4.5 s pass |
| 5 Depth tokens | done, rendered | `--shadow-card` / `--shadow-raised` (= owner's layered shadow) / `--shadow-overlay`; tool tiles, Inspector, catalog cards, how-to/guides/FAQ on `card`; hero drop card `raised`; chips and drive buttons: border, no shadow; tool search: `border-outline` (≥ 3:1), 44 px; off-scale radii 5/7 px → tokens |
| 6 Calmer hero | done, rendered | one 32 px gap between hero groups, 20 px inside the copy; halo of the page colour behind the copy; one points row (the drop card's row is off on home via `trust={false}` — **content choice to approve**); eyebrow pill only from `sm`; `text-balance` H1 |
| 7 Footer + headers | done, rendered | same wordmark height in both headers (28 / 24 px); **one `SiteFooter` on every page**, home included (rendered outside `.nova-home` so home-only element styles do not leak in); 4 columns = union of the old home and site footer links (Editing & composing, Convert & organize, Sign & protect, Workspace; titles moved from `home.footer.columns` to `nav.footer.columns`, tool links labelled by the translated tool name); home-only footer markup, CSS and strings (`home.footer`, `home.brandTagline`) removed |

Measured on the same local server, before → after (`measure-before-local.json` vs `measure-after-all.json` in the
session scratchpad): text under 11 px home 31-35 → 0, Edit PDF 1 → 0; targets under 24 px home 41 → 10, Edit PDF
31 → 7; infinite animations home 6 → 1 (the strip, now pausable); tool H1 14 → 22 px; horizontal overflow 0.

## Known trade-offs / open points

- At 1440 px the left-aligned tutorial video leaves empty space on its right (cost of the one-edge rule).
- Batch 2 re-adds one intro sentence above the tool, which the owner removed on 2026-10-16 (empty state only).
- The "↗" bullet in the home comparison list is 2.71:1 in dark (decorative, not changed).
- `npx prettier` hung in this session; `node node_modules/prettier/bin/prettier.cjs` works.

## When the owner says "proceed"

1. Owner said "do whatever u think is best" (2026-11-20). Decided: keep the tool intro sentence (says what the tool
   does before upload, hidden once a document is open), keep "Pause animation" wording, keep one points row in the
   hero, merge the footers with the union of links. Arabic RTL checked in renders (home + Edit PDF, 375/1440): mirrored correctly.
2. Last regression run (2026-11-20, all 7 batches): typecheck, lint, unit 1683 passed / 10 skipped, build OK,
   e2e 38 passed (specs below, desktop + mobile), `i18n:check` 0 missing (passes with `--testTimeout=120000`;
   the default 5 s timeout fails on this PC). Re-run after any change:
   `npm run typecheck && npm run lint && npm run i18n:check && npm test -- --maxWorkers=2`, `npm run build`, then
   `PORT=3132 PLAYWRIGHT_CHROMIUM_EXECUTABLE="C:\Program Files\Google\Chrome\Application\chrome.exe" npx playwright test tests/e2e/home-design.spec.ts tests/e2e/home-marquee.spec.ts tests/e2e/responsive.mobile.spec.ts tests/e2e/theme.spec.ts tests/e2e/seo.spec.ts tests/e2e/i18n.spec.ts tests/e2e/editor-layout.spec.ts tests/e2e/document-session.spec.ts --workers=2`.
3. Done: committed, outcomes recorded with `library.py record`, HANDOFF updated. Next: merge into
   `claude/inspiring-galileo-9g9wm8` and deploy only on the owner's OK.

## Pass 2, High rows 01-04 (2026-11-20, branch `claude/premium-ui-high-fixes-536f44`, NOT merged, NOT deployed)

Source: `C:\claude\RANDOM\premium-ui-tests\pdfnova-web-audit\AUDIT.md` rows 01-04 (owner: "Fix the 4 High", relayed by
the starting session). Each row was reproduced on the original code with a real PDF on a local dev server before
the fix, then re-checked with the same script (`verify-high.mjs` + `dirty.mjs`, session scratchpad).

| Row | Before (measured) | Fix (shared code) | After (measured) |
| --- | --- | --- | --- |
| 01 result far from the control | 375 px, tap "Compress & Download" in the file row: page stays at 0, result 2196 px down (viewport 812) | `Feedback.tsx` `useReveal`: a progress / error / result block that appears while the control lost focus is scrolled into view (instant under reduced motion) | page scrolls to 1691, result at 505 px, visible |
| 02 focus lost after Run | keyboard Run: focus `<body>` after success and after an error | same hook moves focus to the result title / error text (`data-reveal-focus`, `tabIndex -1`); `aria-live` / `role=alert` kept; Compress "not smaller" uses `<Reveal>` | focus on "62% smaller" / on the error text / on "This PDF is already well optimised" |
| 03 editor handles 9 px | handles 9×9, rotate 11×11 (fine and coarse) | `PageStage.tsx` transparent hit areas (`data-handle` on them), 44 px `(pointer: coarse)` / 24 px fine, clamped to the gap between handles; rotate handle 40 px out on touch; drawing unchanged; `hooks/useMediaQuery.ts` | 24×24 at 1440, 44×44 at 375 (270×130 px rectangle) |
| 04 overlays ignore Back, drawer no scroll lock | drawer: `overflow: visible`, wheel scrolls the page; Back leaves the page (drawer, finder, quick-open) | `hooks/useDialogHistory.ts` (push one entry on open, Back closes, Esc/✕ remove it, links replace it, route change closes); `MobileNavDrawer`, `ToolFinder`, `QuickOpenButton`; `html:has(dialog[data-scroll-lock]:modal) { overflow: hidden }`; `DocumentSessionGuard`: a Back between two entries of the same URL is not "leaving the page" | drawer `overflow: hidden`, wheel does not move the page; Back closes drawer / finder / quick-open and stays; Esc + focus return unchanged; drawer link then Back returns to the start page; dirty editor + finder + Back: finder closes, no unsaved-changes question, a second Back is still protected |

Reduced motion: the reveal scroll uses `behavior: 'auto'` with `prefers-reduced-motion: reduce`, `'smooth'` without
(recorded from `scrollIntoView` calls). No copy, analytics or business logic changed; no new strings.
Pending: real phone for rows 03 (finger on the handles) and 04 (Android Back gesture, backdrop swipe); Safari/Firefox;
screen-reader announcement after the focus move. Small objects: hit areas shrink to the gap between handles (a
60 px tall box gets 30 px areas on touch) so neighbouring handles never overlap; the mid-edge handles stay.

### Follow-up checks on `1c43ee6` (requested by the starting session)
- **Flake vs the guard change:** `tests/e2e/document-session.spec.ts --repeat-each=10 --workers=2` (desktop, same
  machine, same settings as the full run): fix `1c43ee6` **0 failed / 110**, base `30b916f` **0 failed / 110**. The one
  failure of the full run (the "refresh" test) did not come back in 220 runs on either commit. (Wall time 8.8 min on
  the fix, run first on a cold server, vs 6.9 min on the base; not a failure metric.)
- **New tests** (fail on the base `30b916f`, pass on the fix): `tests/e2e/overlay-back.spec.ts` — drawer Back at
  390 px + scroll lock; finder Back stays on `/tools`; edited document + finder + Back closes the finder without the
  unsaved-changes dialog, the object stays, the next Back shows the dialog. `tests/e2e/compress.spec.ts` — keyboard
  Run moves focus to the result title (fixture moved into a `photoPdf` helper shared with the existing test).
  On the base: 4 failed (focus `BODY`; `overflow: visible`; URL left `/tools`; overlay still visible); on the fix: 5 passed.
- **Guard unit test:** not added. The same-URL branch lives in a closure that patches `history.pushState` inside a React
  effect, and vitest runs in `node`; isolating it means refactoring the guard or adding a DOM test setup. The e2e test
  above covers it end to end.
- Regression after the tests: typecheck, lint, i18n:check, knip (2 older exports), unit 1683 passed / 10 skipped,
  build, e2e 66 passed (12 earlier specs + overlay-back), 0 failed.

### Live (2026-11-20, tag `deploy-20261120-215155`, revision `467317c`)
Merged onto the live head (home Scan to PDF change included on the owner's "Yes, deploy", layout checked first);
regression on the merged code green (e2e 83 passed). Rollback image `pdf-nova-app:before-high-fixes-20261120-215155`.
Live check on pdf-nova.com (read-only, analytics/ads blocked): drawer at 375 px locks the page and Back closes it on
the same URL; finder and quick-open at 1440 px close on Back on the same URL; Esc still closes; /scan-to-pdf 200.
Pending: real phone (rows 03, 04), Safari/Firefox, screen reader; Compress e2e 5 s "Analysing…" wait (pre-existing flake).

### Compress e2e flake fixed (2026-11-21, test-only)
Measured on the production build (fresh browser per pick): the size breakdown ("1 image across 1 page") took 6.2 s on
the first pick after the server started and 1.5-2.1 s after; under load 14.5 s first, then 1.5-4.5 s. Playwright's
default 5 s expect timeout therefore failed the cold first analysis (1/5 on the live code, 2/10 on the merge).
`tests/e2e/compress.spec.ts` now waits up to 30 s for that text (`ANALYSIS_TIMEOUT`, reason in the file); nothing
else changed. Result: both Compress tests 20/20 passed (`--repeat-each=10 --workers=2`, PC at ~94 % CPU from other
work), lint clean. Product note, not fixed: a first-time visitor can see "Analysing…" for ~6 s while the PDF worker loads.

### PDF engine warm-up (2026-11-21, branch `claude/pdf-engine-warmup`) — LIVE `6e9ed83`, tag `deploy-20261121-101939`
Owner: "Yes, do it". `src/lib/pdf/warm.ts` starts pdf.js and the PDF task worker (~1.1 MB, dynamic imports only)
when a visitor hovers, taps, focuses or drags a file onto an upload area (`AddFilesZone` where PDFs are accepted,
`QuickStartDropzone`); `client.ts` exports `startPdfWorker()`. Measured on the production build: pick at once
1.6-2.5 s (photo) / 0.7-1.2 s (text) to the size breakdown; hover then pick 1.5 s later 0.54-0.74 s / 54-95 ms, and
0 KB loaded after the file. `check:bundles`: all pages ok (no PDF engine in initial bundles). New e2e test in
`compress.spec.ts` (hover starts the engine; the old live code loads nothing on hover). Regression: typecheck,
lint, i18n:check, knip (2 older exports), unit 1744 passed / 20 skipped, build, e2e 84 passed.
**Deployed 2026-11-21 10:19 UTC** after merging two docs-only live commits (no code change, no re-run). Live check
(headless Chrome, analytics/ads/YouTube blocked): /api/health revision 6e9ed83; /compress-pdf requests no worker
with the page, hovering "Choose a PDF" requests the engine worker 134 ms later; /, /edit-pdf, /scan-to-pdf 200.
Rollback image `pdf-nova-app:before-pdf-warmup-20261121-101939`.

## "Make it expensive" pass (2026-11-21) — LIVE `d863258`, tag `deploy-20261122-103930`

Owner: `/premium-ui and expensive-mode-reference`. The 20 checks of the skill's expensive mode on home, /tools,
/compress-pdf, /merge-pdf, /edit-pdf, /pricing (1440 mouse, 375 touch, light and dark). Full table with the
measurements, the owner list and pending checks: `docs/ui-premium/AUDIT-expensive-2026-11-21.md`. Captures:
`docs/ui-premium/expensive/before|after/` (static pairs identical except moving content: no restyle).
- Overlays (`globals.css` `.motion-pop/.motion-sheet/.motion-menu`): drawer slides from its edge and back, dialogs
  and the tile popover grow from 96 % and shrink back, header menus grow from their corner (AccountMenu and
  LanguageSwitcher now always rendered with `data-state`); exits 173-229 ms instead of 1 frame (Chromium; other
  browsers enter animated and close at once). Closing overlays ignore clicks.
- `useSortable` (Merge, Organize, Image to PDF): the row follows the pointer from the grab point, neighbours slide
  (FLIP, `flushSync`), release settles into the slot, a settling row can be grabbed again; window listeners because
  a reorder can drop pointer capture. Keyboard reorder slides too.
- Pressed states on tool tiles, strip chips, home "Launch Editor" and catalog links (2-23 ms after pointerdown).
- One focus ring (2 px vermilion, offset 2) everywhere: colour/width/offset preset before focus (no 150 ms morph),
  input halos removed, home offset 4 → 2; admin rail ring colour preset.
- Type sizes and line heights px → rem (tokens, home.css, admin.css, 33 components): follows the browser text size, 0 px change at
  the default. `transition-all` → `transition` (26 class lists). FAQ/sidebar `<details>` grow open (280 ms).
- Phone home Back landed 417 px off (promo video took the 16:9 poster height first): video box keeps its shape,
  phones get the 9:16 poster. Tool strip pauses off screen; /tools pulsing dot static. `body` overscroll
  `none` → `contain` (edges bounce, still no pull-to-refresh). 44 px touch hit areas (`.hit-44`) on header icons,
  logo and tile "i" buttons, drawing unchanged.
Tests: new `tests/e2e/expensive-feel.spec.ts` (10 tests, 30/30 over 3 repeats); `seo.spec.ts` FAQ test now waits
for each answer to finish opening (JS-off pages: Playwright's stability wait never completes while something moves).
Merged with the redesign (live `2f76e33`) as `cd2b350`; the pass was re-applied to its new parts (header search
panel now always rendered with `data-state`, catalog card press, finder `motion-pop`) and re-measured live vs local
(audit, last section). e2e note: run the suite with Playwright's own server (default port 3100); reusing a plain
`npm start` lacks the test-only AUTH settings, so account tests fail or skip.
**Deployed 2026-11-22** (`d863258`, tag `deploy-20261122-103930`, rollback image
`pdf-nova-app:before-expensive-mode-20261122-103930`). Live measurements: press 7-14 ms (6 targets), overlays still
drawn 177-261 ms after Esc (7 overlays, were 1 frame), merge row 0 px from the pointer, reduced motion 0 loops.

### Follow-ups (2026-11-22) — LIVE `cc2271d`, tag `deploy-20261122-121246`
Back scroll memory (`ScrollMemory.tsx`), no overshooting curves outside admin, phone bar soft edge. Live: Back 8/8
exact, curves `cubic-bezier(0.16, 1, 0.3, 1)`, bar line transparent at top / soft edge after scroll.
