# Document engines round (scan, scanned-page editing, native editing) — progress

Owner master prompt of 2026-11-21 (late evening): "Ultimate document scanning & precision PDF editing engine", three
flagship features. Branch `claude/doc-engines`, worktree `.claude/worktrees/doc-engines`, based on the live branch
(`84871cb`). This file is the working log: read it first when resuming, then continue at "Next".

## Audit (2026-11-21): what already exists and is live

All three features were built in earlier rounds; nothing here is rebuilt.

| Feature | State | Proof / docs |
| --- | --- | --- |
| Scan to PDF | Live since 2026-11-20. Pure-TS engine `src/lib/scan` (detection by pooled lines + quad scoring, 4-corner homography, background division for shadow and cast, 7 filters, auto-turn), workspace `src/features/scan` (corner editor with loupe, brightness / contrast / strength, replace, apply to all, re-scan, compare, camera, page size, quality, searchable) | `docs/scan-engine/RESULTS.md`: held-out corpus of 22 generated photos, OCR 47 % → 91 % |
| Scanned-page editing | Live since 2026-11-13, three rounds. OCR on the device, per-word look (family among 8, weight, slant, ink, blur, grain, light, slope), changed words saved as a PNG patch over the scan; untouched pixels stay | `docs/EDIT_PDF_PRECISION.md` section 11 |
| Native text editing | Live since 2026-11-13 (round 3). In-place glyph substitution in the page's own content stream, forms, missing letters, Keep layout / Reflow, alignment | `docs/EDIT_PDF_PRECISION.md`: 116-case corpus, 0 changed pixels outside the edit in pdf.js and PDFium |

## Gaps against the master prompt (measured from the code, not assumed)

1. **Scanned pages: no region tool.** Only text lines can be changed. A picture, logo, stamp or free area of a scan
   cannot be removed with the paper rebuilt (the only tool is the flat-colour Whiteout), so "replace / remove an
   image inside a scanned page" (prompt 4.8, release gate) does not exist.
2. **Native PDFs: existing images are not objects.** An embedded image cannot be selected, moved, resized, removed
   or replaced (prompt Part 7: "actual PDF image object").
3. **Mixed pages** (real text plus a scanned picture) are edited as text only: text inside the picture is not offered.
4. **Scan to PDF corpus** has no dark desk, patterned cloth, fold, curled edge or glare scene, and nothing tells
   the user when glare or a deep shadow has destroyed text (prompt 3.3: "detect this rather than inventing").
5. Not run so far: Firefox / Safari / real phones, real camera photos, Acrobat / Preview as renderers.

## Plan for this round

- A. `src/lib/pdf/scan-erase.ts` (pure): rebuild the paper of a region from its surroundings (boundary interpolation
  that continues rules crossing the region, the page's grain and light), `regionAt` to snap to a picture. Editor
  tool "Erase area" on scans + "Replace with image". Saved as a PNG patch like scan text (the scan is not rewritten).
- B. `src/lib/pdf/page-images.ts` (pure): images drawn on a page (matrix, place in the stream), remove / replace /
  move a draw in a new content stream (same rules as `remove-text.ts`: shared streams untouched, verified again).
  Editor: click an image → it becomes an image object; export reuses the original XObject (no recompression).
- C. Mixed pages: text inside a picture read on demand and edited by the scan engine.
- D. Scanner: harder generated scenes, glare / lost-text notice.
- E. Tests (unit, corpus, e2e on exported PDFs), six languages, docs, deploy, live checks.

## Owner steer (2026-11-21 22:05 UTC): "the goal is to optimase those tools to the prefecction"

So the round is first about making the three existing tools better where they measurably fall short, and the new
pieces (A to C) come with it. Weak cases already measured in the docs, to fix and re-measure, never to hide:

- Scanner (`docs/scan-engine/RESULTS.md`): Arabic reads worse after scanning (71 → 64 %); strong perspective 78 %;
  handwriting 52 %; white on white 100 → 88 %; Black & white on ruled tables (22 / 57 / 78 %); upside-down tables
  and receipts not turned; cream paper turned white by Auto; no fold, curl, glare, dark desk or cloth scene.
- Scanned text (`docs/EDIT_PDF_PRECISION.md` §11): faded blurred photocopy 6 / 9 lines; drawn edges smoother than
  the scan's; Arabic ink 0.84 to 1.38 word by word; black-and-white 300 dpi 8 / 9.
- Native text (§7): Arabic letters are re-shaped in a library face (level 3); look-alike letters (level 2);
  clipping and vertical text covered (level 5); overflow has no way back; mobile e2e not run in round 3.

## Log

- 2026-11-21 22:10 UTC: audit done, worktree created, this file written. Nothing changed in the code yet.
- 2026-11-21 22:25 UTC: three Opus agents started on new files only: scanner round 2 (`src/lib/scan`, corpus,
  `quality.ts`), `src/lib/pdf/scan-erase.ts` (area fill), `src/lib/pdf/page-images.ts` (image draws of a native page).
- 2026-11-21 23:00 UTC: editor side of A written by the main session against the scan-erase contract (not compiled
  until that file lands): `WhiteoutObject.area`, `ImageObject.coverId`; `scan-text.ts` `areaPatch`, `scanArea`,
  `scanPictureAt`; workspace: Whiteout on a scan becomes a rebuilt-paper area, a click on a picture of a scan takes
  it off the page as a picture object over its cleared area (a preview until changed, like an opened paragraph),
  "Replace with a picture…" in the panel; English strings; `tests/e2e/editor-scan-area.spec.ts` (4 tests on the
  downloaded PDF). Design for B (native images) and C (mixed pages) is in this file under "Design notes".

## Design notes (decided, not yet built)

- B, native images in the editor: a click on an image of a native page makes a pair like lifted text — a cover
  carrying `pdfImage: { index }` (the original draw is removed on save) and an image object carrying the same
  `pdfImage` (saved by drawing the SAME XObject at its box with `changeImages` "place": no recompression, same
  drawing order; "replace" when its bytes were swapped; "remove" when it was deleted). Preview: the page is drawn
  from a one-page copy with those draws removed (worker task), the picture itself from a one-page PDF holding only
  that XObject, rendered by pdf.js. A draw covering the page on a page without text is the scan, not an object.
- C, mixed pages: in Edit Text a click inside a large image of a page that also has real text reads that picture
  (whole-page OCR, lines kept only inside image boxes and off the real text) and offers its lines as scan lines.

## State at the pause (2026-11-22 ~00:10 UTC, usage limit)

Done and in the WIP commit:
- `src/lib/pdf/page-images.ts` (+ test, 46 passed in the agent's run): image draws of a page, remove / place /
  replace in the page content through the text engine's rewriter; 0 changed pixels against native references in
  pdf.js and PDFium. Six `export`s added in `remove-text.ts`.
- B wired by the main session (compiles, NOT run): `page-image-tasks.ts` (worker tasks `pageImages`,
  `pageWithoutImages`, `pictureAlone`), `features/editor/page-pictures.ts`, `ImageObject.pdfImage` /
  `WhiteoutObject.pdfImage`, export in `edit.ts` (`keptImages`), workspace click → pair, page drawn from a copy
  without the lifted draws (`PageStage` `base`), Inspector notes, English strings, `keptPictures` sentences + test.
- A wired earlier (compiles, NOT run): see the log above; e2e `tests/e2e/editor-scan-area.spec.ts` written, not run.

Agents that were still running when the session stopped (their files are on disk, possibly unfinished, check
`git status` and their tests before trusting them):
- scanner round 2 (`src/lib/scan/**`, `quality.ts`, `scripts/scan-corpus.mjs`, `tests/scan/**`): no report yet.
- `src/lib/pdf/scan-erase.ts` + test: exports exist and the editor compiles against them; no report yet; its test
  file has one type error (`scan-erase.test.ts` line 33, Float32Array generic).
- real-producer corpus (`scripts/real-pdf-corpus.mjs`, `tests/real-pdfs/`): no report yet.

## Next

1. `git status`; run `npx vitest run src/lib/pdf/scan-erase.test.ts src/lib/pdf/page-images.test.ts
   src/features/editor/messages.test.ts src/lib/scan tests/scan --maxWorkers=2`; fix what the agents left unfinished
   (re-brief an Opus agent per engine if a file is half-done: the briefs are in this log's plan A, B, D).
2. `npm run typecheck && npm run lint`, then `npm run build` in this worktree and
   `PORT=3111 npm run test:e2e -- --project=desktop tests/e2e/editor-scan-area.spec.ts`; fix A in the browser.
3. B: write a unit test for the export (`exportEdits` with a lifted, moved, replaced, deleted page image: same
   XObject, no new image, `keptImages` on a refused change) and an e2e (click an image of a native PDF, drag,
   download, compare pixels); try the preview (page drawn without the image) in the browser.
4. C mixed pages (design note above), the scanner's `quality` notice in `ScanWorkspace`, the real-producer
   defect list (fix in the engine), scanned-text accuracy if budget allows.
5. Five translations of the new `editor` (and `scan`) strings with Sonnet agents (`npm run i18n:check`), docs
   (`EDIT_PDF_PRECISION.md` new section, `scan-engine/RESULTS.md` round 2, `TOOL_STATUS.md`), the 50-scenario
   report mapped to tests, full regression (unit, build, e2e, check:bundles, knip), merge the live branch,
   `bash scripts/deploy.sh doc-engines`, live checks, final report.
