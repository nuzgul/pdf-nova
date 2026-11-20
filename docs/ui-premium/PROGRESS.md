# Premium UI — progress

Branch `claude/premium-ui-audit-536f44` (fast-forwarded onto `claude/inspiring-galileo-9g9wm8` @ `1fc6a35`).
**Nothing is committed**: the owner asked to see the new version before any commit. Everything below is in the
working tree of this worktree only. Local preview: `npm run dev -- -p 3131` (launch config `pdf-nova-ui-preview` in
`.claude/launch.json`, a local-only addition: revert it before committing).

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
| 7 Footer + headers | partial | same wordmark height in both headers (28 / 24 px); home footer on the site footer's surface. **Not done:** merging the two footer components — needs the owner to choose the link columns (SEO internal links) |

Measured on the same local server, before → after (`measure-before-local.json` vs `measure-after-all.json` in the
session scratchpad): text under 11 px home 31-35 → 0, Edit PDF 1 → 0; targets under 24 px home 41 → 10, Edit PDF
31 → 7; infinite animations home 6 → 1 (the strip, now pausable); tool H1 14 → 22 px; horizontal overflow 0.

## Known trade-offs / open points

- At 1440 px the left-aligned tutorial video leaves empty space on its right (cost of the one-edge rule).
- Batch 2 re-adds one intro sentence above the tool, which the owner removed on 2026-10-16 (empty state only).
- The "↗" bullet in the home comparison list is 2.71:1 in dark (decorative, not changed).
- `npx prettier` hung in this session; `node node_modules/prettier/bin/prettier.cjs` works.

## When the owner says "proceed"

1. Show the before/after sheets; get OK per batch (approve or drop 2, 4 wording, 6 content choice, 7 columns).
2. Last regression run (2026-11-20, all 7 batches): typecheck, lint, unit 1683 passed / 10 skipped, build OK,
   e2e 38 passed (specs below, desktop + mobile), `i18n:check` 0 missing (passes with `--testTimeout=120000`;
   the default 5 s timeout fails on this PC). Re-run after any change:
   `npm run typecheck && npm run lint && npm run i18n:check && npm test -- --maxWorkers=2`, `npm run build`, then
   `PORT=3132 PLAYWRIGHT_CHROMIUM_EXECUTABLE="C:\Program Files\Google\Chrome\Application\chrome.exe" npx playwright test tests/e2e/home-design.spec.ts tests/e2e/home-marquee.spec.ts tests/e2e/responsive.mobile.spec.ts tests/e2e/theme.spec.ts tests/e2e/seo.spec.ts tests/e2e/i18n.spec.ts tests/e2e/editor-layout.spec.ts tests/e2e/document-session.spec.ts --workers=2`.
3. Commit per batch (revert `.claude/launch.json` first), record outcomes with the skill's `library.py record`,
   update `docs/HANDOFF.md`; deploy only on the owner's OK.
