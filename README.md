# PDF NOVA — web

The web version of PDF NOVA: fast, private PDF tools. Core tools run **entirely in the browser**. Files are processed
on the user's device (pdf-lib, pdf.js, tesseract.js OCR and qpdf in Web Workers/WASM) and never uploaded. Optional
server tools (Office → PDF via LibreOffice/Gotenberg/CloudConvert, AI with page citations) run through a small API
layer when their providers are configured.

- **Stack:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, pdf-lib, pdf.js, fflate,
  tesseract.js, docx, qpdf (WASM), `@anthropic-ai/sdk` (server only)
- **Design:** Existing Stitch workspaces plus the approved PDF NOVA architectural homepage (screen `b6143c7c27ed4bec90bb438a219e2f62`). References are in `design/stitch/`.
- **Status:** 33 local tools are implemented with documented limitations, 11 need a provider and access, 1 is planned. See [docs/TOOL_STATUS.md](docs/TOOL_STATUS.md).

## Quick start

```bash
nvm use                 # Node 22 (see .nvmrc)
npm install
cp .env.example .env.local   # optional — every variable is optional for local tools
npm run dev             # http://localhost:3000
```

35 of the 45 tools run in the browser with no setup. The other 10 need a provider; on an unavailable
tool page, `npm run dev` lists exactly what to set. For **Word, Excel and PowerPoint → PDF** on your
own machine (Windows, macOS or Linux): install [LibreOffice](https://www.libreoffice.org), put
`LIBREOFFICE_PATH=auto` in `.env.local` and restart `npm run dev`. HTML → PDF and PDF/A need Gotenberg
(`deploy/compose.gotenberg.yml`); the AI tools need `ANTHROPIC_API_KEY` and, until accounts exist,
`ANONYMOUS_PLAN=pro`. On Windows PowerShell use `npm.cmd` if script execution is blocked.

## Live server

Use one Linux server with Docker. It runs the site, the converter for Word/Excel/PowerPoint/HTML → PDF
and PDF/A, and HTTPS:

```bash
cp deploy/production.env.example .env   # set your domain
docker compose up -d --build
```

Step-by-step guide: [docs/DEPLOY.md](docs/DEPLOY.md). Serverless hosts such as Vercel cannot run the
converter.

## Scripts

Before a public deployment, set `NEXT_PUBLIC_SITE_URL` to the real HTTP(S) origin and rebuild.
Missing/local origins produce `noindex` pages and an empty sitemap. Set `NEXT_PUBLIC_ALLOW_INDEXING=false`
for public preview environments. See [docs/SEO.md](docs/SEO.md).

| Command                                    | What it does                                                                                                                           |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run dev` / `build` / `start`          | Next.js dev server / production build / serve the build (icons regenerate first)                                                       |
| `npm run lint` · `typecheck` · `format`    | ESLint · `tsc --noEmit` · Prettier (with Tailwind class sorting)                                                                       |
| `npm test`                                 | Vitest unit tests (`src/**/*.test.ts`)                                                                                                 |
| `npm run test:e2e`                         | Playwright against a production build on :3100 (`npm run build` first). Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` to use a system Chromium. |
| `npm run check:bundles`                    | With `npm start` running, verifies each route loads only its own workspace (no pdf-lib/pdf.js up front)                                |
| `npm run design:render` · `design:compare` | Render Stitch references, compare a route side by side                                                                                 |
| `npm run icons`                            | Regenerate inline SVG icon paths                                                                                                       |

## Project layout

```
src/app          routes (site pages, one dynamic [tool] route, app pages, /api)
src/features     tool registry + one folder per tool workspace, cloud workspaces, dashboard/files/settings
src/lib          PDF engine, files, entitlements, SEO, preferences, env
src/services     server-only providers: conversion, processing, AI, temp storage, API helpers
src/components   icons, layout, UI primitives
src/styles       design tokens + self-hosted font
tests/e2e        Playwright specs     design/stitch   Stitch export (reference only)
```

## Performance

- Every public page is statically generated. Each tool page ships only its own workspace chunk; pdf-lib, pdf.js
  and fflate load on first use. About 600 KB raw / 185 KB gzip of JS per page, mostly the framework.
- Self-hosted variable Inter with fallback metrics (no CLS), inline SVG icons (no icon font), lazy page thumbnails.
- Heavy work runs in a Web Worker, which keeps INP low while processing.

## Documentation

| Doc                                                  | Contents                                                                            |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| [docs/HANDOFF.md](docs/HANDOFF.md)                   | **Start here:** progress, remaining Stitch screens, decisions to confirm, next task |
| [docs/DEPLOY.md](docs/DEPLOY.md)                     | Putting the site on a live server (Docker Compose: app, Gotenberg, Caddy HTTPS)     |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)         | How the app is structured, rendering, PDF engine, API layer, security               |
| [docs/SEO.md](docs/SEO.md)                           | Metadata, JSON-LD, indexing policy, sitemap, adding tool pages                      |
| [docs/TOOL_STATUS.md](docs/TOOL_STATUS.md)           | All 45 tools: status, tests and known limitations                                   |
| [docs/BACKEND_REQUIRED.md](docs/BACKEND_REQUIRED.md) | Providers, env vars, worker contract, retention, hosting limits                     |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)       | Tokens, icons, components, Stitch comparison workflow                               |

## Ground rules

- No fake features. A tool is `live` only when it works end-to-end and has an e2e test. Everything else shows an
  honest "not available yet" state.
- Never commit secrets. Provider keys are server-only (`src/lib/env.ts`). Never log file names, document text or
  passwords.
