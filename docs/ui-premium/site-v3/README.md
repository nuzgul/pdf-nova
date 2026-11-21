# Whole-site restyle in the admin dashboard's structure (2026-11-21) — LOCAL ONLY

> Live since 2026-11-21 (`f318d06`, tag `deploy-20261121-201538`). "Local only" below is the state when this was written.

Branch `claude/home-premium-redesign-4645`, on top of the home redesign (`docs/ui-premium/home-v2/README.md`).
**Not pushed, not deployed** (owner: "dont deply anything yet after u finish"). Pictures side by side:
`compare.html` in this folder. Owner's request in full: `docs/history/owner-requests.md` (2026-11-21, last entry).

## What was asked, and what was done

| Request                                                                                                                                                                                  | Result                                                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The animated add-file icon on the whole site, not only the home                                                                                                                          | `AddFilesZone` (the drop zone of every tool, 32 workspace files, both its large and its side-panel form) and the dashboard's upload tile now draw `UploadGlyph`; it reacts to hover and to a dragged file. The document-header icons of open files are unchanged. |
| A number of tools on every category, like a notification                                                                                                                                 | Home catalog tabs carry a count badge (`.nh-tab-count`): the number of cards the tab shows, from the registry. The tab's accessible name stays the plain label; the count is its `title`.                                                                         |
| Keep only the top search bar, in the lower bar's style/placeholder                                                                                                                       | The directory's own search input is gone. The top bar field is filled (no outline), uses the directory's icon and placeholder ("Rechercher parmi 49 outils, p. ex. …") on all workspace pages, and on `/tools` it filters the cards as you type.                  |
| "Why does it say only 39 tools", new animated icon, style the bar                                                                                                                        | See "The 39" below. The tile now says "49 outils · 39 disponibles maintenant · 10 bientôt disponibles" with a ring that sweeps to 39/49. The plan filter and the grid/list switch are pills with a count on each choice.                                          |
| Admin dashboard style: boxes that stand out, same background effect with the shapes kept, admin cards, the admin's left menu, the admin's blurred fixed top menu the page scrolls behind | Tinted canvas with two washes, the drafting grid and the compass kept; white cards with a border and a deeper soft shadow, rounder corners; a dark floating icon rail with tooltips; a floating frosted top bar (fixed, the page scrolls behind it).              |
| The redesign must reach the whole website                                                                                                                                                | The treatments live in shared places (`src/styles/shell.css`, tokens, `AppShell`, `SiteHeader`, `AddFilesZone`), so every workspace page, tool page and marketing page picks them up. 23 pages were rendered and checked (list under Verification).               |

## The 39

The registry has 49 tools: 39 are `live` and run in the browser; 10 are `needs-backend` (5 AI tools: Ask PDF, Ask
multiple PDFs, Summarize, Translate, Study guide; 5 conversions: Word, Excel, PowerPoint and HTML to PDF, PDF to
PDF/A). `isToolAvailable()` counts a `needs-backend` tool only when its provider is configured in the deployment
and the visitor's plan allows it. With no provider configured (this local build) that gives 39; the number was
correct, but the tile showed it without the total, next to a filter that said 49. The tile now shows both, and
names the rest as coming soon — the same word the cards already carry ("Bientôt"). The count is computed, never
typed: when a provider is configured the ring fills further by itself. Nothing was marked available that is not.

## Direction

Admin structure, brand colours. The admin's lavender, navy and lime stay in the admin (`features/admin/admin.css`
says so, and the home page and logo are vermilion); what moved to the public site is the structure the owner
pointed at:

- canvas `--color-canvas` #f3ece5 (was #fbf9f6 paper), so a white card has something to stand out from; two fixed
  washes (rose top end, sand bottom start); the 64 px grid and the compass stay;
- cards: `--card-border`, `--shadow-card` (1 px contact + a 30 px soft drop, warm-tinted), `rounded-2xl` 16 px and
  `rounded-3xl` / `.surface-card` 22 px;
- rail: 76 px, dark warm obsidian, 44 px round links, current page = white disc + vermilion dot;
- top bar: translucent white (72 %), 22 px blur, pill from 1024 px, flush bar below;
- motion: ring sweep and icon pop on the directory tile, page blocks rise in on the directory, count badges
  scale with their tab; all stilled by reduced motion.

Switching the washes to the admin's lavender is two variables (`--wash-1`, `--wash-2`, `--color-canvas`).
Owner, asked red or lavender (2026-11-21): "Do what u recommande" → the red brand stays on the public pages.

## Decisions worth knowing

- **Icon rail without visible names** (as the admin). Names are kept for screen readers and shown in a tooltip
  on hover and on keyboard focus. Phones and tablets keep the drawer with named links. If names are wanted on
  desktop, the rail can be widened; the links and their order are unchanged (`config/navigation.ts`).
- **The "Core tools" group is always shown** in the rail (it was a collapsed list in the old sidebar).
- **The top bar keeps its 64 px zone** (8 px + 52 px pill), so no page had to change its `top-16` offsets.
- **Tool pages still hide the rail by default** and the toggle still shows it (AGENTS.md: session-persistent
  toggle, document space first). It now takes 100 px from the document instead of 256 px.
- **Desktop search = the field; the finder dialog = narrow screens.** Ctrl+K and "/" focus the field on wide
  screens. On `/tools` the field filters the grid and opens no list.
- **Directory text filter is better than before**: it folds accents and uses the index's synonyms ("esign" finds
  Sign PDF), like the home search.
- **Filled search field, no outline** is the owner's choice of style; its boundary is below 3:1 against the bar,
  the icon and the placeholder identify it, the border appears on focus and under "more contrast".
- **The home page keeps its own paper background** (no tint, no washes): its promo video is rendered on that
  exact colour and would show as a rectangle on a tinted page. It shares the top bar, search field and glyph.
- **A drop zone inside a white panel is a tinted area, not a second card** (one rule in `shell.css`).
- **Prose pages** (about, contact, privacy, terms, blog article) sit on a paper card.

## Defects found while checking, and fixed

- `backdrop-filter` written with its `-webkit-` twin was reduced to the prefixed form by the build: no blur in
  Chrome. Written unprefixed only now (noted in `shell.css` and DESIGN_SYSTEM.md).
- Removing the home header's width override left `.nh-container,` attached to the next rule: on phones the home
  content was pushed off screen. Found in the phone render, fixed, measured again.
- The plan filter wrapped into a two-row blob at 390 px: one row that scrolls sideways, tighter on phones.
- A card in a card in a dashed frame on tool pages: see the tinted-area rule above.
- My earlier test asserted "no count inside a tab": reversed by the owner's request, test updated.

## Verification (2026-11-21, on the final build)

| Check                                                | Result                                                                                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run typecheck`, `npm run lint`, `npm run build` | pass                                                                                                                                                                                                                     |
| `npm run i18n:check`                                 | pass, no missing key                                                                                                                                                                                                     |
| `npm run knip`                                       | the same 2 older unused exports as before (`trueSpaces`, `taggedSource`), nothing from this work                                                                                                                         |
| `npm test -- --maxWorkers=2`                         | 1757 passed, 20 skipped, 0 failed                                                                                                                                                                                        |
| Full e2e (`PORT=3112`, 2 workers, desktop + mobile)  | 252 passed, 26 skipped, 2 failed: `content.spec.ts:74` and `support.spec.ts:201` (sign-up step timed out). Both passed when run alone on a fresh port (`PORT=3113`); neither page was changed beyond the shared header.  |
| New `tests/e2e/site-shell.spec.ts` (4 tests)         | pass: top-bar search filters the directory, stat counts match the cards, plan filter counts, rail names / tooltip / toggle, bar is fixed and blurred, glyph in 4 tools with drag state, tab counts equal the cards shown |
| `npm run check:bundles -- http://localhost:3210`     | ok on every tool page (12 chunks, 665 KB raw)                                                                                                                                                                            |
| Layout shift and weight, live → local (`/fr/tools`)  | CLS 0 → 0 (1440 and 390); CSS 119 → 136 KB, JS 536 → 547 KB, HTML 433 → 436 KB uncompressed; DOM 1322 → 1408                                                                                                             |
| Same, `/fr/merge-pdf`                                | CLS 0.0007 → 0.0006; CSS 119 → 136 KB, JS 630 → 641 KB, HTML 215 → 207 KB                                                                                                                                                |
| Computed styles on the built page                    | top bar `position: fixed`, `backdrop-filter: blur(22px) saturate(1.7)`; canvas `rgb(243 236 229)`, card white with `rgba(64 22 16 / 0.1)` border; rail links 44 × 44 px                                                  |

Rendered and looked at (production build, reduced motion, console errors collected, horizontal overflow measured
= 0 on all 23): `/fr/tools` (1440, scrolled, dark, 820, 390, with "ocr" typed), `/ar/tools`, `/de/tools` (1280),
`/fr/merge-pdf`, `/fr/compress-pdf` (1440, dark, 390), `/fr/edit-pdf`, `/fr/dashboard` (and the rail tooltip),
`/fr/pricing`, `/fr/files`, `/fr/settings`, `/fr/support`, `/fr/about`, `/fr/contact`, `/fr/sign-in`, `/fr`
(top, catalog, 390), `/fr/split-pdf` with a file dragged over it.

## Not verified

- Firefox, Safari, real phones, screen readers, Lighthouse.
- Signed-in pages with real data (account, admin is untouched), the Arabic and German tool pages beyond the
  directory, every one of the 49 tool pages (the drop zone is one shared component; 4 tools are in the test).
- The tooltip of the rail on a touch laptop.

## Round 4 (2026-11-21, same branch, still local only)

Owner's seven points after looking at the local build (full text: `docs/history/owner-requests.md`). Pictures:
`docs/ui-premium/round-4/`.

| Request                                                              | Result                                                                                                                                                                                                                                                                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A second card like the editor's, reversed, for Scan to PDF, animated | `.nh-flagship-scan` in the Convert group: picture first, words after, on the same red stage. The picture is a phone photo of a page at an angle and the clean page made of it; in view (and on hover) the corners are found, the page lifts out of the photo and a light bar wipes the yellow light off it (about 3 s).         |
| "Choose a PDF or image" in the editors                               | Real, not a label: `pdf-editor` and `edit-pdf` accept JPG, PNG and WebP. A picture becomes a one-page PDF of its own shape with A4's long side (`lib/files/image-as-pdf.ts`, existing `imagesToPdf` worker task) and opens like any PDF; every way in is covered (picker, drop, hand-off) because it is done in `useWorkFiles`. |
| Pricing cards and call to action look generic                        | `features/home/PricingSnapshot.tsx` + `pricing.css`: each plan is a card with a header band (name, the price as the one loud element) over its list; the Pro band and the call to action use the stage (deep red to obsidian, dot grid, the compass on the call to action) instead of flat red.                                 |
| Console error (script tag)                                           | `components/InlineScript.tsx`, from Next's own guide: the theme script is typed as plain text when React creates the tag on the client, which React treats as data and does not warn about. Same script, same timing on a page load.                                                                                            |
| Sidebar always shown; expands with titles; shows itself on Tools     | See "Rail" in DESIGN_SYSTEM.md. Tool pages no longer hide it. On `/tools` it opens over the page for about two seconds and closes, then the toggle pulses; the page itself does not move (measured: the heading's x is unchanged).                                                                                              |
| Tutorial video centred and bigger                                    | `ToolVideo`: centred, up to 1024 px (was 768 px, left-aligned), larger play button.                                                                                                                                                                                                                                             |
| "Why 10 coming soon? AI uses Groq"                                   | Nothing is broken. The live site has the Groq key and the converter and reports **49 Available** (`/api/health`: `conversion: true, ai: true`; 0 "Soon" badges on `/tools`). This PC has no `.env` file, so the local preview has no provider and says so. After a deploy the tile reads "49 tools · 49 available now".         |
| Plan filter with a premium feel                                      | `components/ui/SegmentedPills.tsx`: one fill slides to the chosen segment with a slight spring, the pressed segment sinks first, the count badges change colour and scale.                                                                                                                                                      |

Decisions worth knowing:

- **Sidebar toggle now means expand / collapse** (labels changed in the six languages); AGENTS.md's
  "session-persistent sidebar toggle" still holds, and a tool page still starts narrow so the document keeps the
  width (the rail takes 100 px there, 272 px if expanded on that page).
- **The demonstration on `/tools` repeats on each visit until the toggle is used once in the session**, then stops.
- **An image opened in the editor is a scanned page**: its text is pixels. The editor's existing scanned-page
  tools apply; nothing new is claimed about recognising text.
- **Free plan price** is shown as `$0` with "/ month", built from `PLANS.free.monthlyPrice` like the Pro price.
- **The old wide "scanner" card of the Popular view is gone** (replaced by the flagship); the four Convert cards
  sit in one row above it (two by two on a tablet).

Checks for this round are in the top entry of `docs/HANDOFF.md`.

## See it

`npm run build`, then `node node_modules/next/dist/bin/next start -p 3210` in this worktree (launch config
`pdf-nova-start-3210`), and open http://localhost:3210/fr/tools next to https://pdf-nova.com/fr/tools.
