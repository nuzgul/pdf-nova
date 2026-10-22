# PDF NOVA — 30-second promotional video

Finished files are in `out/`:

| File | Purpose |
| --- | --- |
| `out/PDF_NOVA_Promo_30s_1920x1080.mp4` | Main edition, 16:9, 30 fps, H.264 CRF 18, no audio, fast-start |
| `out/PDF_NOVA_Promo_30s_1080x1920.mp4` | Vertical edition for Reels / TikTok / Shorts (recomposed, not cropped) |
| `out/PDF_NOVA_Promo_30s_1920x1080_<fr,es,de,it,ar>.mp4`, `…_1080x1920_<lang>.mp4` | The same cut with the captions in the other five site languages (the recorded interface stays English) |
| `out/PDF_NOVA_Promo_30s_contact_sheet.png` | One frame per second of the main edition |
| `out/PDF_NOVA_Promo_30s_vertical_contact_sheet.png` | One frame every two seconds of the vertical edition |

Everything on screen is the live site https://pdf-nova.com driven by a real browser; no interface was drawn or
simulated. The document is `demo-proposal.pdf`, a fictional "Northwind Studio" proposal (built by
`make-demo-pdf.cjs`), and the signature name "Alex Morgan" is fictional.

## Storyboard (seconds)

| Time | Shot | Caption |
| --- | --- | --- |
| 0–3 | Wordmark on the blended background, slow push-in | Your PDF. Your Workspace. |
| 3–7 | Edit PDF Text: click "Status: Draft", type "Approved" | Edit PDFs with precision |
| 7–11 | Edit Text tool: drag the "Proposal 2026-07" label next to the subtitle | Move anything, effortlessly |
| 11–15 | Highlight the first bullet | Highlight what matters |
| 15–18.6 | Add Text: draw a box, type, nudge it into place | Add text anywhere |
| 18.6–22.5 | Signature dialog (Type tab) → Use signature → drag onto the line → resize; Save & Download → "Your file is ready" | Sign documents with ease |
| 22.6–27 | Merge PDF (3 files merged) → PDF to Word (file ready) → Compress PDF (87% smaller) → tools directory | Everything in one place |
| 27–30 | Interface dissolves, wordmark, PDF-Nova.com, "Try it free", fade to background | |

AI tools are not demonstrated: on the live site they are Pro-only, so an anonymous browser cannot run them.
The tools directory shot shows the "AI & Document Intelligence" section instead.

## Pipeline

1. `node make-demo-pdf.cjs demo-proposal.pdf` — builds the demo document (pdf-lib + @napi-rs/canvas chart).
2. `node record-editor.cjs <cap>/editor` — opens https://pdf-nova.com/edit-pdf in headless Chromium (Playwright),
   uploads the demo PDF and performs the real interactions with slow, eased mouse moves. Frames come from the
   Chrome DevTools `Page.startScreencast` API (1600×900 PNG, only repaints are sent); `log.json` stores frame
   timestamps, every mouse position and scene marks.
3. `node record-tools.cjs <cap>` — the same for Merge, PDF to Word, Compress, the tools directory and the homepage
   (`<cap>/merge`, `convert`, `compress`, `tools`, `home`).
4. `python compose.py <cap> out/PDF_NOVA_Promo_30s_1920x1080.mp4` and `… --vertical` (add `--lang fr` etc. for a
   translated caption set; Arabic is shaped with `arabic-reshaper` + `python-bidi` and set in Noto Sans Arabic from
   `public/fonts/library`, long lines shrink to fit) — the compositor: background
   gradient in the site palette (alabaster → bone, vermilion ambient glow, faint 64 px drafting grid, vignette),
   floating browser workspace with a slim chrome bar, rounded corners and a soft shadow, cursor overlay from the
   mouse log, time remaps per scene, eased camera moves, captions (Inter, converted from
   `public/fonts/library/inter`), cross-dissolves, piped to ffmpeg (libx264, CRF 18, yuv420p, `+faststart`, `-an`).
   `--frames 45,96 --png-dir dir` renders single frames for inspection.
5. `python sheet.py <cap>/editor out.png edit_done move_done …` — contact sheet of captured frames at marks.

Run the scripts from this folder with the repository's `node_modules` available (a junction to
`C:\claude\pdf-nova\node_modules` works). The browsers set the analytics opt-out flag
(`pdfnova:analytics-excluded`), so the recordings did not count as visits.

## Website editions

`public/videos/pdf-nova-promo-{16x9,9x16}-<locale>.mp4` (1280×720 / 720×1280, CRF 24) and the matching
`…-poster.jpg` frames are produced from the masters by `encode-web.sh`; `src/features/home/PromoVideo.tsx` picks
the page's locale.

## Notes found while recording

- The live editor moves a *lifted* text object (one that was already edited) up by about one line when a drag
  starts (the object's `y` jumps 160 → 141 pt on mouse-down). Dragging an untouched line with the Edit Text tool
  does not jump, which is why the "move" scene drags the proposal label instead of the edited status line.
- Lifting a line creates a white cover over the original text spanning the full line width; starting a drag
  on that cover moves the cover, so the Add Text box is drawn starting just above it.
- Focusing the inline text editor scrolls the whole page by ~40 px; the recorder pins `scrollY` to 0.
