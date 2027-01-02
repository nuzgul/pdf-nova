# Premium motion pass v4 (2026-12-13) — NOT DEPLOYED, waiting for the owner's OK

Owner: "feels outdated … add tricks and tweaks, smooth animation and transitions, make it look expensive and premium;
give me a version to see first before deploy". Branch `claude/premium-motion-v4` (from live `2e126c7`).

What changed (one file, `src/styles/motion.css`, plus 3 small hooks):
- Page-to-page transitions: content fades out (130 ms) and the next page rises in (320 ms); the top bar stays still.
  React `<ViewTransition default="vt-page">` around the pages in `src/app/[lang]/layout.tsx`.
- Scroll reveal: home catalog cards, section intros, pricing cards/band and tool-directory tiles rise into place as
  they enter the screen (CSS scroll timeline, no JS; translate + opacity only, so hover/press transforms still work).
- Thin vermilion scroll-progress line at the top; the desktop floating header's shadow deepens as you scroll.
- Hero: the two soft glows drift (2 passes, then rest); "In one place." gets one light sweep on load.
- (Dropped: global smooth scrolling. It made the app's own scrolls animate, so Back no longer landed on the saved
  scroll position — `expensive-feel.spec.ts` Back tests.)
- Reduced motion turns all of it off; browsers without support show everything instantly.

Evidence: `before-after.png` / `compare.html` (stills: almost identical by design, this is motion),
`before-clip.webm` vs `after-clip.webm` (same scroll + 2 navigations, local dev server).
Checks: typecheck, lint, unit 2074 passed / 27 skipped, production build OK. E2E desktop: 283 passed / 12 failed on the
first run; after dropping smooth scrolling every failure passes on re-run except `admin-row-actions.spec.ts:61`
(stale test: the admin's own row now has a "Make Pro" button; fails the same way without this pass).
