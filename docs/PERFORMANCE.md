# Performance verification

Measured 2026-09-29 against the production build with Lighthouse 13.5.0, bundled Chromium Headless
153 and the default simulated mobile profile on localhost. The build used a temporary public-origin
fixture for SEO validation. It was not deployed. These are laboratory measurements, not field Core Web
Vitals or evidence of live search indexing.

| Route        | Performance | Accessibility | Best practices | SEO |   LCP | CLS | Total blocking time |
| ------------ | ----------: | ------------: | -------------: | --: | ----: | --: | ------------------: |
| `/`          |          95 |           100 |            100 | 100 | 2.9 s |   0 |               50 ms |
| `/tools`     |          96 |           100 |            100 | 100 | 2.8 s |   0 |               60 ms |
| `/merge-pdf` |          94 |           100 |            100 | 100 | 3.0 s |   0 |               50 ms |

The existing bundle-splitting check passed all 23 representative routes. Initial JavaScript totals were
617 KB raw on the homepage, 628 KB on the directory, and approximately 633 KB on tool routes. No marked
PDF, OCR, DOCX or qpdf engine code was found in initial scripts. These totals exclude later interaction
downloads and do not measure INP.

The next performance task is to reduce mobile LCP while preserving the Stitch layout. The homepage run
identified render-blocking requests (estimated 300 ms), approximately 28 KiB unused JavaScript and 14 KiB
legacy JavaScript. Trace the LCP element/font/CSS timing before changing loading behavior; avoid replacing
the current static rendering or worker architecture. Remeasure after a targeted change, with otherwise
equivalent conditions. Confirm real-user Core Web Vitals only after deployment and sufficient traffic.

`scripts/check-bundles.mjs` now fails on HTTP errors, empty responses and missing initial script tags,
so a broken server cannot silently pass as a zero-byte bundle. It is a regression check, not Lighthouse.

## 2026-09-30 session/editor continuation

The production bundle check still passes all 23 routes after adding document recovery. Initial raw
JavaScript is approximately 625 KB on `/`, 638 KB on `/tools` and 641 KB on `/pdf-editor`. PDF/OCR/fontkit
engines and Font Library assets remain outside the initial scripts. This is not a new Lighthouse run.

The 150-page browser fixture edits pages 1, 75 and 150, exports and reopens the result, checking each
replacement text. Assertions bound mounted thumbnail rows to 10 and document canvases to 12. Shared
thumbnail canvases unload when offscreen. A separate 150-page Header/Footer unit test reopens output
and checks reuse of image resources; output stays under 200 KB for that synthetic fixture. These tests
do not establish memory limits for 150-page scans or arbitrary image-heavy documents.

## 2026-11-21 PDF engine warm-up (live, tag `deploy-20261121-101939`)

Owner question: why Compress shows "Analysing…" for a while after a file is picked. Cause: pdf.js and the PDF
task worker (~1.1 MB) only started downloading after the pick. `src/lib/pdf/warm.ts` now starts them when the
visitor hovers, taps, focuses or drags a file onto an upload area that accepts PDFs. Measured on the production
build (Compress, time from the file to the size breakdown): picked at once 1.6-2.5 s (photo PDF) / 0.7-1.2 s
(text PDF) before; hover, then pick 1.5 s later: 0.54-0.74 s / 54-95 ms, with 0 KB of engine code loaded after the
file. `check:bundles` still passes on every page (no PDF engine in initial scripts). On the live site, hovering
"Choose a PDF" requested the engine worker 134 ms later; nothing engine-related loads with the page. Laboratory
timings on this PC, not field data; a first-ever visit still pays the download, only earlier.
