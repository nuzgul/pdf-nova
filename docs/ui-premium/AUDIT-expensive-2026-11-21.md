# "Make it expensive" audit — PDF NOVA web (2026-11-21)

Skill: `premium-ui` expensive mode (`references/expensive-mode.md`). Branch `claude/expensive-mode-pass`, cut from the
live branch at `b011e0e`. Screens: home, /tools, /compress-pdf, /merge-pdf, /edit-pdf, /pricing at 1440 (mouse) and
375 (touch), light and dark. Captures: `docs/ui-premium/expensive/before/` and `after/` (same local production build
each round, same data). Measurements: a Playwright script running the skill's `audit_probe.js` plus per-frame
sampling (requestAnimationFrame) of the pressed element, the opening/closing overlay, the dragged row and
`scrollY` on Back. The press baseline was taken on https://pdf-nova.com (same code, read-only, analytics blocked).

**Expect no visible restyle.** Every failed check was in groups A and B (behaviour) or invisible in a still frame
(C1, C5). The captures in `before/` and `after/` are now the redesign: `before/` = live commit `2f76e33` built
locally, `after/` = this branch, same machine and data (the live site itself differs by configuration: cloud-drive
buttons and payments are set up there, not locally). Pixels changed: home 1440 0.35-0.70 % (the moving tool strip),
every other screen 0.00-0.13 % (idle icon animation frames). On the old design the same comparison gave 0.00 %.

| Check | Result | Where, and what was measured | Pattern |
| --- | --- | --- | --- |
| A1 pressed on touch-down | fixed (mouse) · pending phone | Before: catalog "Explore" links, flagship "Launch Editor", tool-strip chips, tool tiles had **no** pressed state (no change within 450 ms). Buttons already sank 1 px in 4-15 ms. After: all six 2-23 ms from `pointerdown` to the first changed frame. `globals.css` `.tool-card:has(.tool-card-link:active)` scale .98, `.tool-chip:active` .97; `home.css` `.nh-button:active` 1 px, text links .65 opacity. Touch: Chrome's CDP touch emulation never applies `:active`, so the phone timing (platform tap timeout ≈ 100 ms) needs a real phone. | UI-MOTION-001 |
| A2 confirms on the control | pass | Pass-2 rows 01/02 (PROGRESS.md): result/progress revealed beside the control that ran it, focus moved to it; success only after the real output. Not changed. | UI-FEEDBACK-007, -024 |
| A3 44 px targets | partly fixed | Theme, account, language, menu buttons (drawn 32/40 px), the logo link (24 px tall) and the tool-tile "i" buttons (32 px) get a 44 px touch hit area (`.hit-44` ::before, `(pointer: coarse)` only), drawing unchanged; checked by hit-testing 21 px from each centre (all 4 sides land on the control, 5/5 controls). The probe measures boxes, so its count (home phone 145) is unchanged; the rest are footer/inline text links at the 24 px floor chosen in pass 1 → for the owner. | UI-BUTTON-003 |
| A4 one focus style | fixed | Before (Tab ×45 on 3 pages): 7 looks: offset 4 px on home only; search/password/form inputs a 40 % halo or nothing; on controls with a colour transition the ring grew out of the text colour (first frame `3px rgb(92,64,60) offset 0`, 150 ms). After: 2 px vermilion, offset 2, on every stop from the first frame (tool tiles draw it on their outline layer). `globals.css` base rule; 5 input class lists; `home.css` offset. | UI-WEB-009 |
| A5 haptics | pass | None on ordinary taps. The web has haptics only through `navigator.vibrate` (Android Chrome); a buzz when a job finishes is on the owner list. | UI-FEEDBACK-029 |
| B1 grow in, leave the same way | fixed | Before: drawer and dialogs faded in 160 ms in place, menus and the tile popover popped in (1 frame); **all six closed in one frame**. After: drawer slides from its edge (x 375 → 56, 280 ms) and back (still drawn 227-229 ms after Esc, 13 frames); finder and popover grow from 96 % (200 ms) and shrink back (173-179 ms); account and language menus grow from their top-end corner (160 ms) and shrink back (179-191 ms incl. the click); backdrops fade with them. `globals.css` `.motion-pop/.motion-sheet/.motion-menu`; exit needs `overlay` (Chromium), elsewhere they close at once. | UI-MOTION-007 |
| B2 drag follows 1:1 | fixed | Merge list, pointer moved in 8 px steps: before the row stayed put then jumped 52 px; after row offset = pointer offset at every step (0 px error). `useSortable.ts` (Merge, Organize, Image to PDF). | UI-MOTION-024 |
| B3 release lands | fixed | Released row settles from where it was let go into its slot (200 ms ease-out); neighbours slide to their new places (FLIP) instead of jumping. | UI-MOTION-025, -011 |
| B4 grab or reverse mid-flight | fixed (code) | Overlays are CSS transitions, so a close during the opening reverses from the current frame; a settling row can be picked up again from where it is drawn. Not covered by a test. | UI-MOTION-017 |
| B5 edges resist | fixed · pending phone | `body { overscroll-behavior-y: none }` stopped the page dead at both ends; now `contain` (still no pull-to-refresh, edge stretch/bounce back). Not observable headless. | UI-MOTION-026 |
| B6 no overshoot, durations by role | pass | Public site: no overshooting curve; press 100 ms, menus 120/160, dialogs 140/200, drawer 200/280, reorder 200, accordion 280. Admin rolling digits overshoot (`cubic-bezier(.25,1.25,.4,1)`, owner-approved reel restyle) → owner list. | UI-MOTION-023 |
| B7 expanding content pushes | fixed | FAQ answers and sidebar groups (`<details>`) opened in one frame; now grow over 280 ms (`::details-content` + `interpolate-size`, Chromium 131+; others open at once). e2e: > 3 distinct heights while opening. | UI-MOTION-015 |
| B8 transform/opacity, bounded loops | mostly fixed | `transition-all`: 3-84 elements per page → 0 (26 class lists, now the standard property list). /tools pulsing dot → static. Tool strip now pauses off screen (it ran below the fold on phones). Left: the workspace sidebar collapse animates `padding-inline-start` (280 ms of reflow); the accordion animates height by design (B7). | UI-PERF-008, -009 |
| B9 reduced motion | pass | Reduced motion: 0 running loops, `scroll-behavior: auto`; the global rule makes every new transition instant. | UI-WEB-002 |
| C1 type per size, follows system size | fixed | Tracking/leading per size already right (−0.02em display … +0.02em labels). All sizes were px, so a larger browser text size changed nothing; now rem, line heights too (tokens, `home.css`, `admin.css`, 33 components): body 14 → 17.5 px at a 20 px browser size; 0 px change at the default. | UI-TYPE-008, -003, -011 |
| C2 bars as layers | pass · owner | Header 90-93 % opaque with a real 24 px blur, content scrolls under it. Its 1 px hairline is the hard divider the check names → owner list (soft edge on scroll). | UI-SHADOW-003 |
| C3 depth by dimming | pass | Blocking dialogs dim 25-50 %; menus and popovers that do not block do not. The page behind is not pushed back (not added: it would be a new effect). | UI-COMP-028 |
| C4 fixed bar legible | pass | Only fixed bars on these screens are the headers (above). | UI-COLOR-013 |
| C5 Back restores the place | fixed | Phone home: left at y 3056, came back at 3473 (417 px off, card out of view). Cause: the promo video showed the 16:9 poster until the vertical video's metadata arrived (also a first-load shift). Now the video box has its shape up front and phones get the 9:16 poster: 3056 → 3056. Desktop and /tools were already exact. | UI-NAV-015 |
| C6 Back/Esc close, focus returns | pass | All six overlays close on Esc with focus back on the trigger; Back closes them (pass 2). | UI-WEB-004 |

## For the owner

1. Header: replace the 1 px hairline with a soft edge that appears only once content is under the bar (C2).
2. Admin: the rolling digits overshoot (bounce) on purpose from the reel restyle; keep, or make them land without it (B6).
3. Optional: a short vibration on Android when a job finishes (A5).
4. Footer and inline text links stay at the 24 px minimum chosen in pass 1, not 44 px (A3).
5. Redesign: bouncing curves on the plan filter and pricing (B6), the sidebar animating layout (B8).
6. Redesign home: Back sometimes lands ~400 px off (desktop and phone, also live) — worth its own fix (C5).

## Pending checks (real devices)

- Phone: pressed state timing on touch, page-edge bounce (B5), drawer slide under a finger, hit areas of the header icons.
- Safari and Firefox: overlays enter animated and close at once by design (no `overlay`); accordions open at once.
- Workspace sidebar collapse: move the content shift to a transform (B8), a separate change.

## Re-measured on the redesign (live `2f76e33`, merged into this branch as `cd2b350`)

While this pass ran, another session deployed the site redesign (rounds 2-4: icon rail, floating top bar, header
tool search, new catalog and pricing). The pass was merged onto it and re-applied to the new parts; then the same
script ran against https://pdf-nova.com (redesign, without this pass) and the local merged build.

| Check | Live redesign | With this pass |
| --- | --- | --- |
| A1 press (desktop, pointerdown → first frame) | tool tiles and strip chips: no pressed state; others 2-59 ms | all six 2-12 ms (catalog cards now sink to 98 %) |
| A4 focus rings (Tab ×45, 3 pages) | 12 / 11 / 15 different looks (offsets 1-4 px, text-colour rings mid-transition) | vermilion 2 px offset 2 everywhere, plus white on the dark rail and on the selected red tab (contrast, kept) and the header search field, which shows focus on its frame (kept) |
| B1 overlays (still drawn after Esc) | drawer 29-81 ms, menus 44 ms, finder 65 ms, header search panel 40 ms, tile popover 41 ms: all 1 frame | drawer 222-252 ms (13 frames), menus 179-190 ms, finder 178 ms, tile popover 187 ms, header search panel grows in and shrinks back (this pass; e2e) |
| B2 drag | row error vs pointer −24…+22 px | 0 px at every step |
| B8 | `transition-all` 2-60 elements per page, pulsing dot | 0; dot static; strip paused off screen |
| C5 Back (home) | desktop 1938 → 1938 or 1498 (varies by run), phone 2644 → 2248 | same: an intermittent Back offset of the redesign's home, not from the promo video (fixed); **open** |

New in the redesign and not changed here (another session's approved work, so for the owner): the workspace
rail/sidebar animates 3 layout properties (B8); bouncing curves on ordinary moves (B6): the plan-filter pill
(`shell.css` `cubic-bezier(.3,1.28,.5,1)`), two more in `shell.css` and two in `pricing.css` (`1.5` overshoot).
Header search panel: now always rendered with `data-state` like the menus (`ToolSearchField.tsx`).

## Follow-ups done (2026-11-22, live `cc2271d`)

Owner: "proceed with ur recommandation and deploy". C5 Back offset fixed (ScrollMemory; live 8/8 exact). B6 redesign
bounces removed (admin digits kept). C2 phone bar: soft edge on scroll instead of the hard line. Left as decided
in pass 1: footer links at 24 px; no vibration API.
