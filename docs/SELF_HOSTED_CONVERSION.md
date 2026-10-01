# Self-hosted conversion

The user selected self-hosted LibreOffice/Gotenberg and deferred AI configuration on 2026-09-30.
Use the existing conversion provider; no client-side credentials are needed.

## Gotenberg

On a host with Docker Compose:

```sh
docker compose -f deploy/compose.gotenberg.yml up -d
curl http://127.0.0.1:3001/health
```

Set `GOTENBERG_URL=http://127.0.0.1:3001` in the server's private environment, then rebuild/restart
PDF NOVA. For separate app containers, join the internal network and use `http://gotenberg:3000`.
Do not expose the converter directly to the internet. The Compose file binds localhost, uses an
internal network, and denies remote document resources. HTML must be self-contained; remote images,
stylesheets and scripts will not load. Keep supplied fonts installed in the converter for fidelity.

The pinned 8.37.0 release and settings were checked against the official
[configuration](https://gotenberg.dev/docs/configuration),
[outbound filtering](https://gotenberg.dev/docs/outbound-url-filtering), and
[release notes](https://github.com/gotenberg/gotenberg/releases/tag/v8.37.0).
This Compose file has not been run here: Docker/WSL are unavailable on this workstation.

Office/HTML to PDF and PDF/A are supported by the existing provider. PDF to Excel/PowerPoint and
high-fidelity PDF to Word need a different engine; Gotenberg does not provide those conversions.
Existing EntitlementService gates still apply to paid conversions. Do not enable a universal Pro
plan in production merely to make provider routes accessible.

## Local LibreOffice alternative

Install LibreOffice and set `LIBREOFFICE_PATH` to its executable, or to `auto` to use the first
standard install found (`src/services/conversion/soffice.ts`: `/usr/bin/soffice` and other Linux
paths, `/Applications/LibreOffice.app/Contents/MacOS/soffice`,
`C:\Program Files\LibreOffice\program\soffice.exe`). Restart the server (rebuild for production).

Each conversion runs in its own temporary directory with a fresh profile (macros disabled, untrusted
linked resources blocked), a minimal environment without application secrets, a 90 s timeout and a
concurrency limit; the directory is deleted afterwards. A timeout or cancel stops the whole process
group (POSIX) or process tree (`taskkill /T /F` on Windows). Production isolation must also deny
outbound traffic and access to application secrets.

Verified on Linux (2026-10-01): DOCX/XLSX/PPTX → PDF integration tests (text and pages re-read),
timeout cleanup, and blocked linked images; Word/Excel/PowerPoint → PDF through the UI on `next dev`
with `LIBREOFFICE_PATH=auto`. The Windows-specific paths (environment, `taskkill`, `soffice.exe`
discovery) are unit-tested but have **not** been run on Windows here.

**HTML → PDF stays off LibreOffice.** With the hardened profile, a test HTML file still made LibreOffice
fetch a linked stylesheet from a local HTTP server (blind SSRF) and embed images from the server's own
file system into the PDF. Use Gotenberg (sandboxed Chromium with network denied) for HTML and PDF/A.

Run provider integration tests only against an actual installed service. Existing LibreOffice tests
create DOCX, XLSX and PPTX fixtures and reopen outputs, plus timeout and linked-resource checks.
AI remains unconfigured by request. Never put provider keys in public environment variables.
