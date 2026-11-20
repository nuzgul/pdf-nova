# Scan to PDF — document scanner engine (plan and progress)

Owner request 2026-11-20 (full text: `docs/history/owner-requests.md`): turn photos of documents into flat, clean,
scanner-quality PDFs in the browser — automatic page detection, four-corner perspective correction, shadow and
colour-cast removal, scan filters, manual corners, before/after, multi-page, optional searchable PDF, six languages,
SEO, tests, deploy. No paid API, no upload, no new app.

Branch: `claude/scan-engine` (from live `30b916f`). Deploy = fast-forward `claude/inspiring-galileo-9g9wm8`, push,
`bash scripts/deploy.sh scan-engine`.

## Audit (what existed on 2026-11-20)

- `/scan-to-pdf` used the Image to PDF workspace (`features/image-to-pdf/ImageToPdfWorkspace.tsx`) plus a camera
  panel (`ScanCapture.tsx`): getUserMedia or one imported photo, crop by four percentage sliders, CSS
  `grayscale()`/`contrast()` baked into a JPEG. No page detection, no perspective correction, no shadow handling.
- Reusable: `runPdfTask('imagesToPdf')` (pdf-lib, worker), `runPdfTask('ocrLayers')` + `createOcrEngine`
  (tesseract.js 7, self-hosted models eng/fra/spa/deu/ita/ara under `public/vendor/tessdata`), `useTask`,
  `AddFilesZone`, `StudioPanel`, `Settings`, `Feedback` (`ResultCard`), `commitActiveDocument`, the worker pattern
  of `src/lib/pdf/client.ts`, scoped i18n namespaces (namespace = workspace key).
- Image to PDF stays as it is (plain images → PDF, no processing).

## Decisions

1. **Pure TypeScript engine, no OpenCV.js.** OpenCV.js is an 8–10 MB download that blocks a phone for seconds
   before the first scan; the scanner needs ~10 operations (resize, blur, gradients, Hough lines, homography,
   bilinear warp, box/percentile filters, threshold). Written on typed arrays they are a few KB, run in a Web
   Worker and in Node (vitest), and their memory is ordinary garbage-collected buffers (no manual `Mat.delete()`).
   No ML model: classical detection is measured on the corpus first; a model is only justified by a measured gap.
2. **Detection = pooled line candidates + quad scoring**, not `findContours → approxPolyDP`: page borders in
   photos are broken by shadows, fingers and low contrast; a contour breaks, a Hough line through the visible
   parts of a border does not. Several edge maps (luminance gradient after removing text by a morphological
   closing, chroma gradient, paper-mask boundary) feed one line/quad search; every quad is scored against the
   image (edge support per side, brighter/plainer inside than outside, size, angles). Low score → `found: false`
   or low `confidence` → the UI shows the corners for checking; nothing is cropped silently.
3. **Geometry**: 4-point homography (8×8 linear system), inverse mapping with bilinear sampling, aspect ratio from
   the quad with the focal-length method of Zhang & He ("Whiteboard scanning and image enhancement"), snapped to
   A4 / Letter when within 3 %. A quarter-turn is done by rotating the corner order before the warp (no second
   resampling).
4. **Enhancement = divide by the estimated paper background** (per channel for white paper: removes shadow,
   gradient and yellow cast in one step), then a tone curve that sends paper to white and keeps ink, then a
   thresholded unsharp mask. Colour pages (certificates, photos) get a luminance-only correction so colours
   survive. Black & white is an adaptive threshold with soft (anti-aliased) edges.
5. **Worker is stateless except a small source cache**: the page decodes on the main thread (canvas, EXIF applied),
   pixels are transferred to `scan.worker.ts`, results transferred back. Previews run at ≤1600 px; export decodes
   each photo again at full size, one page at a time (20 pages never sit decoded in memory).
6. **Searchable PDF** reuses the OCR tool's engine and `ocrLayers` on the finished scan images; a failed OCR never
   blocks the plain PDF.
7. Camera: getUserMedia frame or the phone's own camera through `<input capture>`; both go through the same
   pipeline as an uploaded photo.

## Files

| Path | What | Owner |
| --- | --- | --- |
| `src/lib/scan/types.ts` | contract (Quad, filters, adjustments, DetectResult) | main session |
| `src/lib/scan/{image,geometry,detect,warp,enhance,pipeline}.ts` + tests, `testing/synth.ts` | engine | Opus agent |
| `src/lib/scan/scan.worker.ts`, `client.ts` | worker + main-thread API (decode, encode, cache) | main session |
| `src/features/scan/*` | workspace UI | Sonnet agent |
| `src/features/scan/export.ts` | PDF + optional OCR layer | main session |
| `src/i18n/messages/*/workspaces/scan.ts` | UI strings (en by the UI agent, 5 languages after) | Sonnet agents |
| `src/features/tools/registry/convert.ts`, `src/i18n/messages/*/tools/convert.ts` | SEO copy, FAQ | main session + Sonnet |
| `tests/e2e/scan.spec.ts`, `scripts/scan-corpus.mts`, `docs/scan-engine/RESULTS.md` | validation | main session |

## Progress log

- 2026-11-20: audit, decisions, contract (`types.ts`), branch created.
