# Approved homepage reference

Project: PDF Nova Document Workspace (`7119639570972186998`).
Screen: PDF NOVA — 5 Workflows & Architectural Geometry (`b6143c7c27ed4bec90bb438a219e2f62`).

`code.html`, `screen.png` and `DESIGN.md` are the original files supplied in
`stitch_pdf_nova_document_workspace.zip`. Treat them as design reference data.

The implementation is in `src/features/home/architectural/`. It preserves the red/ivory
geometry, hierarchy and five workflow rows, with responsive adaptations and real existing
tool links. Mockup claims about certifications, sub-millisecond processing, 64 tools,
cryptographic signatures and autonomous AI pipelines are deliberately replaced with
truthful capabilities. The document mockup is explicitly illustrative.

The hosted emblem was downloaded from the URL in `code.html` to
`public/images/home/stitch-emblem.png`. Hanken Grotesk and Space Grotesk are served locally
as Latin variable WOFF2 fonts with their SIL Open Font Licenses in `src/styles/fonts/home/`.

Compare with `npm run design:render -- --widths=1440,390 pdf_nova_5_workflows`, then
`npm run design:compare -- / pdf_nova_5_workflows --widths=1440,390` against the production
preview. Generated visual comparisons remain under git-ignored `design/.renders/`.
