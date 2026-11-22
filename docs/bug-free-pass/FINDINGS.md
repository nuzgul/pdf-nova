# Bug-free pass — findings ledger (2026-11-21/22)

Owner request: "review the app code and analyse its functions and tell me what should be fixed and optimised, plus
I want this app bug free" (`/be-ambitious`). Branch `claude/bug-free-pass` (from `claude/expensive-mode-pass`
`9264763`). Not deployed.

Method: baseline of every check, 14 days of production logs (read-only, owner OK), six parallel read-only reviews
(security/API, PDF core, editor, conversion/OCR, tool workspaces, pages/SEO/i18n), then fixes with a test that
fails before and passes after. Reviewer repro scripts: session scratchpad `review/<area>/` (temporary).

## Baseline (before fixes)

typecheck, lint, `npm audit --omit=dev` (0 high/critical), build: pass. Unit: 1758 passed, 2 failed (scan detection
time bound under load), 20 skipped. i18n:check timed out at 5 s under load (0 missing when run alone).

## Production evidence (Apache + container logs, 7–21 Nov, ~101k requests)

- No app exceptions since the last container start; Gotenberg: no errors.
- 5xx only in deploy windows: ~60 requests across 11 deploys (500/502 while the container restarts). Fix needs a
  server change (owner): e.g. an Apache `ErrorDocument 502/503` "updating, retry in 5 s" page, or start the new
  container before stopping the old one.
- 51 analytics beacons refused (403, same-origin check), mostly one Linux Chrome client; each logged a fake
  `origin_rejected` security event.
- Guests changing language/theme get a 401 from `PATCH /api/account/me` (by design, noisy).
- 30 × 400 on `/api/billing/webhook` are curl (deploy smoke check), expected.

## Findings and status

Severity: C critical, H high, M medium, L low. Status: DONE (commit), WIP (agent working), OPEN, SKIP (reason).

| ID                     | Sev | What                                                                                                                                                                                                                                               | Status               |
| ---------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| PDF-1                  | C   | Redaction output still contains redacted pages' content (links to removed pages, shared resources)                                                                                                                                                 | WIP                  |
| SEC-1                  | H   | Self-delete leaves a renewing Stripe subscription with no owner                                                                                                                                                                                    | DONE `714593f`       |
| ED-1                   | H   | Saved-but-not-downloaded edit deleted when another tool opens (no prompt)                                                                                                                                                                          | WIP                  |
| PDF-2                  | H   | Redact search boxes the wrong word in right-to-left text                                                                                                                                                                                           | WIP                  |
| PDF-3                  | H   | Text removal with CJK CMaps removes wrong glyphs and claims success                                                                                                                                                                                | WIP                  |
| PDF-4                  | H   | Split/Extract/Organize/Merge carry excluded pages' content                                                                                                                                                                                         | WIP                  |
| CV-1                   | H   | PDF→Word keeps XML-illegal control chars (Word refuses the file)                                                                                                                                                                                   | WIP                  |
| CV-2                   | H   | Arabic/Hebrew lines come out in reversed word order (text, Word, PPTX, translate)                                                                                                                                                                  | WIP                  |
| CV-3                   | H   | Text extraction wrong on rotated pages                                                                                                                                                                                                             | WIP                  |
| ED-2..5, 7..10, 12, 13 | M/L | Editor: typing lost on cancelled drag, cross-tab session, storage-full warning, shortcuts hijack buttons/lists/dialogs, multi-touch, empty box styling, black cover, mobile selection, stale closure, draft TTL                                    | WIP                  |
| ED-6 / PDF-7           | M   | Page boxes not normalized / CropBox not intersected with MediaBox (wrong positions)                                                                                                                                                                | WIP                  |
| PDF-5, 6, 8..13        | M/L | Metadata XMP left, Info strings corrupt, Compress breaks soft masks + EXIF rotation, content dropped >32 MB, repair memory, forms O(n²), Close Document leaves draft                                                                               | WIP                  |
| CV-4..8, 10            | M/L | Long digit strings rounded, provider output not validated + timeout mapping, markup escape, OCR engine restart, OCR doc leak, "1.250" parse                                                                                                        | WIP                  |
| TL-1..12               | M/L | Arabic digits in ranges, header/footer range error, Split drive upload ×N, duplicate part names, Split cancel, Merge remove, output name truncation, crop negatives, watermark URL leak, form preview leak, drive pop-up close, searchable-pdf e2e | WIP                  |
| SEC-2..6               | M/L | Support form memory cap, disabled Super Admin protections, draft changes public date, Stripe idempotency key, portal 502, env rule                                                                                                                 | WIP                  |
| SEC-4                  | L   | Last Super Admin could self-delete                                                                                                                                                                                                                 | DONE `714593f`       |
| PG-1..5                | M/L | Drawer stays open on same-page link, search index dead after a network blip, no localized error page, language menu focus, "Legal" label                                                                                                           | WIP                  |
| Tests                  | —   | account.spec 2FA flake, analytics.spec duplicate row, i18n timeout, scan timing bound                                                                                                                                                              | DONE `714593f`       |
| CV-9                   | L   | DOCX page size from first page only                                                                                                                                                                                                                | SKIP (design change) |
| ED-11, ED-14           | L   | Scan patch per drag frame, draft clones image bytes                                                                                                                                                                                                | OPEN (perf, later)   |
| PG-6..8                | L   | JSON-LD English string, finder history entry, footer year                                                                                                                                                                                          | OPEN (cosmetic)      |
