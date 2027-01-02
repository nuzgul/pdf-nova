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

| ID                                 | Sev | What                                                                                                                                                                                                                                               | Status               |
| ---------------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| PDF-1                              | C   | Redaction output still contains redacted pages' content (links to removed pages, shared resources)                                                                                                                                                 | DONE `ed47bba`       |
| SEC-1                              | H   | Self-delete leaves a renewing Stripe subscription with no owner                                                                                                                                                                                    | DONE `714593f`       |
| ED-1                               | H   | Saved-but-not-downloaded edit deleted when another tool opens (no prompt)                                                                                                                                                                          | DONE `27a94a1`       |
| PDF-2                              | H   | Redact search boxes the wrong word in right-to-left text                                                                                                                                                                                           | DONE `ed47bba`       |
| PDF-3                              | H   | Text removal with CJK CMaps removes wrong glyphs and claims success                                                                                                                                                                                | DONE `ed47bba`       |
| PDF-4                              | H   | Split/Extract/Organize/Merge carry excluded pages' content                                                                                                                                                                                         | DONE `ed47bba`       |
| CV-1                               | H   | PDF→Word keeps XML-illegal control chars (Word refuses the file)                                                                                                                                                                                   | DONE `45899ef`       |
| CV-2                               | H   | Arabic/Hebrew lines come out in reversed word order (text, Word, PPTX, translate)                                                                                                                                                                  | DONE `45899ef`       |
| CV-3                               | H   | Text extraction wrong on rotated pages                                                                                                                                                                                                             | DONE `45899ef`       |
| ED-2..5, 7..10, 12, 13             | M/L | Editor: typing lost on cancelled drag, cross-tab session, storage-full warning, shortcuts hijack buttons/lists/dialogs, multi-touch, empty box styling, black cover, mobile selection, stale closure, draft TTL                                    | DONE `27a94a1`       |
| ED-6 / PDF-7                       | M   | Page boxes not normalized / CropBox not intersected with MediaBox (wrong positions)                                                                                                                                                                | DONE `27a94a1`       |
| PDF-5, 6, 8..13                    | M/L | Metadata XMP left, Info strings corrupt, Compress breaks soft masks + EXIF rotation, content dropped >32 MB, repair memory, forms O(n²), Close Document leaves draft                                                                               | DONE `ed47bba`       |
| CV-4..8, 10                        | M/L | Long digit strings rounded, provider output not validated + timeout mapping, markup escape, OCR engine restart, OCR doc leak, "1.250" parse                                                                                                        | DONE `45899ef`       |
| TL-1..12                           | M/L | Arabic digits in ranges, header/footer range error, Split drive upload ×N, duplicate part names, Split cancel, Merge remove, output name truncation, crop negatives, watermark URL leak, form preview leak, drive pop-up close, searchable-pdf e2e | DONE `7b0a1b9`       |
| SEC-2..6                           | M/L | Support form memory cap, disabled Super Admin protections, draft changes public date, Stripe idempotency key, portal 502, env rule                                                                                                                 | DONE `2409428`       |
| SEC-4                              | L   | Last Super Admin could self-delete                                                                                                                                                                                                                 | DONE `714593f`       |
| PG-1..5                            | M/L | Drawer stays open on same-page link, search index dead after a network blip, no localized error page, language menu focus, "Legal" label                                                                                                           | DONE `2409428`       |
| Tests                              | —   | account.spec 2FA flake, analytics.spec duplicate row, i18n timeout, scan timing bound                                                                                                                                                              | DONE `714593f`       |
| CV-9                               | L   | DOCX page size from first page only                                                                                                                                                                                                                | DONE `999588b` |
| ED-11, ED-14                       | L   | Scan patch per drag frame, draft clones image bytes                                                                                                                                                                                                | DONE `50bf8e1`, `821c08d` |
| Guest 401 on language/theme change | L   | browser cannot tell a signed-in visitor (httpOnly cookie)                                                                                                                                                                                          | DONE `a21374f` (guests get 204) |
| PG-6..8                            | L   | JSON-LD English string, finder history entry, footer year                                                                                                                                                                                          | DONE `a21374f` (PG-6, PG-7); PG-8 not a defect (ISR year lags at most 5 min at New Year) |

## Found by the e2e run and fixed

- Font list: Escape also deselected the text object and arrows could nudge it when a row re-rendered — `23da34a`.
- Admin stat values overflowed a 375 px phone by 18 px (hidden behind the old analytics.spec row failure) — `830d0b8`.

## Verification (2026-11-22, this PC)

- typecheck, lint, i18n:check, knip (2 older exports), build: pass.
- Unit: 1834 passed, 20 skipped, 0 failed (baseline 1758 passed, 2 failed).
- e2e full run (2 workers): 269 passed, 26 skipped, 7 failed; all 7 traced (2 tests updated for intended changes,
  2 real bugs fixed above, 3 load timeouts that pass alone). Re-runs of the touched specs pass. Auth-heavy specs
  (account, admin-audit) can still time out at sign-in/2FA steps on a busy machine; they pass alone.
- Not verified: real phones, Safari/Firefox, Office rendering of right-to-left DOCX, Gotenberg/CloudConvert output
  (providers not available here), deploy-window 5xx (server change, owner).


## Round 2 (owner: "fix everything", 2026-11-22) — LIVE `f3cd573` (deploy-20261122-184255)

- Deploy restarts: Apache now serves `deploy/updating/index.html` for its own 502/503 (vhost backup
  `/root/pdf-nova.com-le-ssl.conf.bak-updating-20261122-171706`). Watched during this deploy: the restart lasted
  about 4 s (19:50:28 to 19:50:32) and showed the updating page, then 200. The app's own error responses are untouched.
- Found while testing ED-14 and fixed: after a reload, saved work showed as unsaved (separate copies of shared
  objects) — `821c08d`.
- Checks: typecheck, lint, i18n, knip (2 older exports), build; unit 1949 passed / 0 failed; e2e of the touched
  areas pass (load timeouts pass alone). Live browser run against https://pdf-nova.com: 16/16 (redact, split,
  extract, merge, PDF to Word, searchable PDF, editor fixes).
