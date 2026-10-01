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

Install LibreOffice on the conversion server and set `LIBREOFFICE_PATH` to its headless executable.
Use a Linux conversion host, for example `/usr/bin/soffice`. The current direct-process provider assumes
POSIX process groups for timeout cleanup; native Windows `soffice.com` is not a supported deployment
until process-tree cancellation and its isolated environment are adapted and integration-tested.
The provider uses temporary profiles with macros disabled and deletes each conversion directory.
Production process isolation must also deny outbound traffic and access to application secrets.

The official LibreOffice 26.8 MSI was downloaded and its hash verified by winget into the user's
local PDFNOVA installer cache. Administrative extraction did not initialize a usable runtime here;
no system installation, working backend, or successful Office conversion is claimed.

Run provider integration tests only against an actual installed service. Existing LibreOffice tests
create DOCX, XLSX and PPTX fixtures and reopen outputs, plus timeout and linked-resource checks.
AI remains unconfigured by request. Never put provider keys in public environment variables.
