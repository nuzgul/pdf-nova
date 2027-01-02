# Home page redesign, round 2 (header, drop card, tool catalog) — 2026-11-21

> Live since 2026-11-21 (`f318d06`, tag `deploy-20261121-201538`). "Local only" below is the state when this was written.

Owner's master prompt (docs/history/owner-requests.md, 2026-11-21) with three screenshots of the live page: the
bordered search square, the catalog ("Catalogue d'instruments de précision") and the drop card. Branch
`claude/home-premium-redesign-4645`, worktree `.claude/worktrees/home-premium-redesign-4645`. **Not deployed, not
pushed: the owner compares first.** Before/after pictures: `before/` (live site, 2026-11-20) and `after/` (local
production build), side by side in `compare.html`.

## What was wrong (audit of the live page)

| Area              | Finding                                                                                                                                                                                         |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header            | Search was an icon in a 44 px bordered square: read as a stray button, not as search. "Tableau de bord" sat in the public header next to the Premium button. Header row narrower than the page. |
| Search            | A dialog only; ranking by `name.includes`; "sécurité" typed without the accent found nothing; no synonyms ("shrink", "alléger").                                                                |
| Theme switch      | Two icons swapped with no transition; the page snapped from one theme to the other.                                                                                                             |
| Drop card         | A Material "upload file" icon in a grey rounded square; nothing said "drop here"; no reaction to a dragged file except a ring.                                                                  |
| Catalog tabs      | Native horizontal scrollbar under the buttons; counts inside the labels ("Convertir (20)"); cramped two-line buttons.                                                                           |
| Category headings | "■ CATÉGORIE 01 : …" in capitals plus "7 INSTRUMENTS // SÉRIE 1A": the count twice on screen with the tab, and an invented "series" label.                                                      |
| Tool cards        | About 300 px tall for a title and two lines; "DANS VOTRE NAVIGATEUR" and "Découvrir →" repeated on every card; only the small link was clickable.                                               |
| Flagship card     | A dark burgundy block unrelated to the white cards around it, with a boxed one-line "detail" and no picture of the product.                                                                     |
| Motion            | None in the catalog: tabs cut, cards appear.                                                                                                                                                    |

## Direction: "drafting table"

The page already owns a look (ivory paper, fine compass geometry, vermilion). The redesign keeps it and removes
the industrial-catalogue noise: rounder, quieter containers; one accent per category inside the red family; the
deep red reserved for one place, the stage of the flagship card; motion that follows the visitor's action.

- Colour: neutral text, vermilion for the active thing (selected tab, focus, primary buttons). Category accents
  `--cat-*` (edit vermilion, convert wine, organize rust, security maroon, sign terracotta, intelligence plum;
  lighter values in the dark theme) only on icon tiles, the category number and the hover light.
- Shape: cards 14 px, flagship 18 px, chips and fields full-round; the owner-approved card border and
  `--shadow-card` are kept.
- Type: existing fonts and tokens; category headings in sentence case at 18 px instead of 13 px capitals.
- Motion: `--ease-emphasized`, transform/opacity only, 200–480 ms, nothing loops unprompted.

Library patterns used (`premium-ui`): UI-NAV-002 sliding tab indicator, UI-ICON-001 icon morph (theme switch,
upload arrow → tick), UI-COMP-004 "show the product" (flagship preview; no quote: there is no verifiable one),
UI-WEB-002 motion and theme follow the visitor's settings, UI-COLOR-001 neutral text and one accent.

**The reference Reel could not be watched.** https://www.facebook.com/share/r/19pyJ52ESZ/ opens a login wall in
Chrome (not signed in to Facebook); only its caption was readable: a "Glassy Dashboard" by Code XR, blue and white
glassmorphism, glow, smooth hover animations (5.7 s clip). What was taken from that description, in PDF NOVA's own
colours: a soft translucent field in the header, a small frosted tool strip on the flagship stage, the light that
follows the mouse inside a card, and coordinated ease-out motion. Nothing was copied from frames nobody saw here.

## What changed

- **Header** (`SiteHeader.tsx`, `ToolSearchField.tsx`, `app/tool-finder-shared.tsx`, `styles/chrome.css`): a real
  search field with a results list (icon, name with the match marked, one line of description, category),
  suggestions before typing, empty state, clear button, `/` and Ctrl/⌘+K, arrows / Enter / Escape, click outside.
  Phones: a round search button opens the finder dialog (same index, ranking and rows). Where long navigation
  labels leave under 150 px (German at 1280 px), the field folds into a round button that opens over the header.
  The header row now uses the page's column, so its edges line up with the content.
- **Search engine** (`features/tools/tool-search.ts`, `search-synonyms.ts`, `tools-index` route): every typed
  word must match; a word that starts a word of the name ranks first, then inside the name, then description and
  synonyms; accents, case, ß and Arabic vowel marks are folded on both sides; 49 tools × 6 languages of search-only
  synonyms. The directory's list view uses the same folding.
- **Theme switch** (`ThemeToggle.tsx`): one drawing morphs sun ↔ moon (the disc grows, a second disc bites the
  crescent, rays turn away, two stars arrive); the page changes as a circle opening from the switch.
- **Dashboard**: out of the public header; in the account menu (signed in and guest: the workspace home works
  without an account), still in the menu drawer and the footer. Route and page untouched.
- **Drop card** (`QuickStartDropzone.tsx`, `UploadGlyph.tsx`): a drawn PDF page with a folded corner, a second
  sheet and an upload badge; a dashed inner frame; one light sweep and two small lifts of the arrow on load, then
  still; hover lifts the page; a dragged file lifts it further and keeps the arrow moving until the drop; an
  accepted file turns the arrow into a tick. Chooser, drag and drop, validation, limits and hand-off are unchanged.
  There is no upload, so no progress bar was invented.
- **Catalog** (`ArchitecturalHome.tsx`, `CatalogFilter.tsx`, `catalog.css`):
  - tabs: a rounded rail, one pill sliding to the selected tab, no counts in labels, hidden scrollbar, arrows that
    appear only where there is more to see, soft edge fades, arrow keys / Home / End, the selected tab centred;
  - behaviour: one rule, as before: a tab filters; "Popular" shows the curated set;
  - headings: number, title, a rule, and the count once: as "View all N" (opens the category) in the Popular view,
    as "N tools" when the category is open; N comes from the registry;
  - cards: about half as tall, the whole card is the link, icon tile in the category accent, arrow that moves,
    a tag only on tools that are not available yet; one-column phones get row cards;
  - flagship: a light card like its neighbours with the deep-red stage on one side showing a schematic of the
    editor (a page, a selected text box with its handles, the tool strip); on hover the box is dragged and a line
    is highlighted. It spans three columns and two rows, with the two other edit tools stacked beside it;
  - entrance: cards rise in with a short stagger when the catalog scrolls into view and when the tab changes.
- **Six languages**: new strings in `messages/*/home.ts` and `messages/*/client/ui.ts`; removed `catalog.eyebrow`,
  `groupHeading`, `groupMeta`, `explore`. Arabic checked in renders (mirrored tabs, cards, flagship, search).

## Decisions worth knowing

- The search field's own border is soft (owner: "no heavy outlines"); the magnifier and placeholder (8.9:1) carry
  the identification, and `prefers-contrast: more` restores a full-strength border.
- "In your browser" is no longer printed on every card (the old code printed it on every available tool, whatever
  its processing mode, and the Office and AI tools are `cloud` in the registry); the flagship keeps it, where it
  is true.
- Tabs changed role from a group of toggle buttons to `tablist` / `tab` / `tabpanel`.

## Who did what

Audit, direction, components, CSS, tests and review in the main session (Fable); search synonyms and the es / de /
it / ar strings by two Sonnet agents; independent quality audit by an Opus agent (`premium-quality-auditor`).

## Independent audit (Opus, on the rendered page) and what was done with it

Verdict "pass with fixes". Fixed: the focus ring on the selected tab was red on the red pill (now white, inside
the pill); "View all" put focus on a tab hidden under the fixed header (`scroll-margin-top`); the search field's
edge measured 1.6:1 (border now `outline` 82 %, 3:1); the flagship picture reacted to hover but was not
clickable (the stretched link now covers it); the flagship link's name did not start with its visible words;
"View all" was 32 px tall on touch screens (44 px); "esc" was hard-coded (`finder.hintEscape`); the phone flagship
was 542 px tall at 360 px (457 px now: shorter stage, no points list on phones) and the desktop one left ~100 px empty above its button (the two points moved
up). Checked and found correct by the audit: no horizontal scroll from 360 to 1920 px, tab keyboard handling in
both directions, combobox ARIA, counts equal to the cards shown, text contrast ≥ 4.5:1 in both themes, nothing
left hidden or moving with reduced motion, theme choice surviving a reload.

Left as it is, on purpose: the theme button does not expose which theme is on (`aria-pressed`): same as before the
redesign, and it needs new wording in six languages. The marquee's ~48 off-screen links before the catalog in tab
order are older than this work.

## Verification (2026-11-21, on the final code)

- `npm run typecheck`, `npm run lint`, `npm run build`: pass. `npm run i18n:check`: 0 missing. `npm run knip`:
  the same 2 older exports.
- Unit: 1753 passed, 20 skipped; 4–5 tests in `groq`, `pdf-to-csv`, `public-routes` timed out at 30 s while the
  audit agent, the dev server and tsc ran beside them, and pass when run alone (7 files, 32 tests). New:
  `tool-search.test.ts` (11), `search-synonyms.test.ts` (2).
- E2E on the production build (`PORT=3101`): home-design (5 tests, 3 new), home-marquee, theme, i18n, seo,
  preferences, document-session, workspace: 60 passed; account 16 passed (2 unrelated tests passed on retry);
  mobile `responsive.mobile` 3 passed (1 editor test passed on retry). The full e2e suite was not run.
- `npm run check:bundles` against the build: ok on every tool page.
- Home page, live vs local build (Chromium, `/fr`): layout shift 0.0146 → 0.0055 at 1440 px, 0 → 0 at 390 px,
  0 on scrolling to the catalog; JavaScript 618 → 598 KB and 560 → 576 KB uncompressed (the live page also loads
  its analytics); CSS 125 → 151 KB uncompressed; HTML 342 → 367 KB; 1572 → 1708 elements. No Lighthouse run.
- Sizes, live → local build (`/fr`, Popular view): a standard card 236 → 178 px at 1440 px and 215 → 93 px
  (114 px at 360) on a phone; the whole catalog section 2425 → 1808 px at 390 px and 2519 → 1914 px at 360 px;
  on desktop it is 1079 → 1134 px (the tabs have their own row and the flagship row is 362 px, was 312). The
  flagship card on a phone is taller than before, 328 → 434 px at 390 px and 357 → 457 px at 360 px: it now
  carries the picture. Touch contexts: tabs, arrows, "View all", theme switch and search button 44 px.
- After merging live `422d75e` (Back closes the finder, compress test): build, then e2e home-design, home-marquee,
  overlay-back, theme, i18n, seo, preferences, document-session, workspace: 61 passed; `account.spec` failed 3
  tests on a temporary auth database reused by four runs, and passed 17 of 17 alone on a fresh one (`PORT=3102`).
- Final build (one CSS rule after the run above: "View all" 44 px on touch): `home-design` 5 of 5 passed alone
  with one worker. Run together with theme, overlay-back and home-marquee while the PC was saturated by other
  work (96 % CPU, 1.1 GB free), the same build gave 9 passed, 2 passed on retry and 2 timeouts in `home-design`
  (waiting 5 s for the editor page; 60 s for the request of every home link): load, not assertions. Also,
  `npx next start` hung several times that day (stuck `npx` processes of another tool): start the build with
  `node node_modules/next/dist/bin/next start -p <port>` and run Playwright with the same `PORT`.
- Renders checked by eye at 360, 390, 820, 1024, 1280 and 1440 px, light and dark, French, German, Arabic.
- Real speed (not reduced motion): cards hidden until the catalog arrives, then all at opacity 1; the pill
  travels over ~420 ms (sampled per frame); the theme change runs as a view transition and cleans up; a double
  click on the switch ends on a definite theme.

## Not verified

Firefox and Safari (the sun/moon mask animation and the view transition have fallbacks, untested there); real
phones and real screen readers; the Facebook Reel (login wall, see above); a Lighthouse run.

## See it

`npm run build`, then `npx next start -p 3210` in this worktree: http://localhost:3210/fr next to
https://pdf-nova.com/fr. Pictures: `compare.html` in this folder.
