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

## Log

- 2026-11-21 22:10 UTC: audit done, worktree created, this file written. Nothing changed in the code yet.

## Next

Start A, B and D engines (new files only, independent), then integrate them in the editor one after the other.
