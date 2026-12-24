# Session summary: continue PDF NOVA work locally

Compact summary of the cloud session (2026-09-28 → 2026-10-03), written for a new Claude Code session on
the owner's own PC. Read this file, then `docs/HANDOFF.md`, then continue the **current task** below.

## Where things are

- Repository `nuzgul/pdf-nova` (private). All work is on branch **`claude/inspiring-galileo-9g9wm8`**;
  `main` holds only the first commit. Draft PR: nuzgul/pdf-nova#1. Nothing is merged or deployed yet.
- Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind v4, pdf.js, pdf-lib, qpdf WASM,
  tesseract.js. Read `CLAUDE.md` and `AGENTS.md` for project rules (no fake features, secrets server-only,
  never log file names or document contents, EntitlementService decides Free/Pro).
- **45 tools**: 35 run in the browser. The other 10 need a provider:
  - Word, Excel, PowerPoint and HTML → PDF, and PDF/A: Gotenberg.
  - The AI tools: an Anthropic API key.
- Verified on 2026-10-02:
  - Typecheck, lint and build pass; 216 unit tests pass.
  - Through the Docker stack (`compose.yml`: app + Gotenberg + Caddy), the full browser suite gives
    118 passed / 3 skipped (Pro plan) and 117 / 4 (Free plan).
  - PDF/A output passes veraPDF 2b.
- Deployment kit already in the repo: `Dockerfile`, `compose.yml`, `deploy/` and `docs/DEPLOY.md`.
  It assumes the app owns a whole domain; Caddy takes ports 80/443. **That is not usable as-is on the
  owner's server** (see below).
- Latest small feature: the homepage "Explore all 45 tools" button is animated (`.explore-cta` in
  `globals.css`).

## How the owner likes to work

- Explain in **simple English**, step by step. They are not a server specialist. They use Windows and WinSCP.
- Don't send repeated "nothing changed" status messages. They asked to stop the hourly PR checks; those
  checks and the PR watch are turned off.
- Ask before changing anything on the server. They have **many other websites on the same VPS**: nothing
  may interfere with them.

## Open decisions (ask the owner)

1. **PDF → PDF/A: Free or Pro?** It is Pro in `src/lib/entitlements/plans.ts`. With no accounts yet
   (`ANONYMOUS_PLAN=free`), visitors see "not available yet". Recommendation: move `convert.pdfa` to Free.
   It runs on their own server, so each conversion costs nothing extra. Don't set `ANONYMOUS_PLAN=pro`:
   that also opens the paid AI tools to everyone.
2. **Install folder.** The owner asked for `/var/www/html/pdf-nova`. The recommendation is
   **`/var/www/pdf-nova`**, outside the web root, so a misconfigured proxy can never serve the source or
   `.env`. The site address is the same either way.

## Current task: deploy to the owner's OVH VPS at https://mwt-services.fr/pdf-nova

Known facts:

- VPS host `vps-f0163614.vps.ovh.net`. `mwt-services.fr` resolves to the same server
  (2001:41d0:404:200::5771). The owner connects with WinSCP (saved login).
- The owner mentioned a database name `pdf-nova`. **Not needed**: the app has no accounts or database yet.
- Unknown until checked on the server: OS, Apache or Nginx, Docker installed, free RAM/disk, free ports,
  and the existing vhost config for `mwt-services.fr`.

Constraints:

- **Do not use ports 80/443.** Use no Caddy. The existing web server of `mwt-services.fr` gets **one** new
  proxy rule for `/pdf-nova`. Back up the vhost file first, test the config (`nginx -t` /
  `apache2ctl configtest`), then reload. Never restart.
- The app listens on **127.0.0.1 only**, on a port that `ss -ltn` shows free (e.g. 3107). Gotenberg stays on
  an internal Docker network with no published port and no internet.
- Gotenberg uses up to 2 GB RAM. Its image is 2.5 GB. The build needs about 2 GB RAM: add swap if the
  VPS is small.

### Step A: make the app work under `/pdf-nova` (code; do this first and test it)

Add a build-time `NEXT_PUBLIC_BASE_PATH` (e.g. `/pdf-nova`; empty = domain root, the current behaviour).
Design, checked against `node_modules/next/dist/docs/.../basePath.md` and `generate-metadata.md`:

- New `src/config/base-path.ts`:
  - `normalizeBasePath()` validates the format `/pdf-nova`: no trailing slash, characters `[A-Za-z0-9._~-/]`.
  - `BASE_PATH` reads `process.env.NEXT_PUBLIC_BASE_PATH` directly, so Next inlines it into clients and workers.
  - `withBasePath(path)` returns `BASE_PATH + path`.
  - `stripBasePath(pathname)` removes the prefix.
- `next.config.ts`: `basePath` from `normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH)`, via a relative
  import of the helper.
- Next adds the prefix **automatically** for `next/link`, the router and `redirect()`.
  `usePathname()` already excludes the base path.
- These files build URLs by hand and **must use `withBasePath`**:
  - `src/features/cloud/api-client.ts`: in `send()`, prefix inputs that start with `/`. This covers every
    `/api/convert`, `/api/process`, `/api/ai` and `/api/ai/translate` call.
  - `src/features/tools/tool-index-client.ts`: `fetch('/tools-index.json')`.
  - `src/lib/pdf/render.ts`: `'/vendor/pdfjs/'` (wasm, cmaps, standard fonts).
  - `src/lib/ocr/ocr.worker.ts`: `abs()` for `/vendor/tesseract/...` and `/vendor/tessdata`.
  - `src/lib/qpdf/qpdf.worker.ts`: `/vendor/qpdf/qpdf.wasm`.
  - `src/features/editor/font-library.ts`: `/fonts/library/...`.
  - `src/features/editor/SignatureDialog.tsx`: `/fonts/signature/*.woff2`.
  - `src/features/home/architectural/ArchitecturalHome.tsx`: the `next/image` `src`. Per the Next docs,
    image `src` needs the base path.
  - `src/app/manifest.ts`: `start_url`, `scope` and icon `src`.
  - `src/app/robots.ts`: disallow `withBasePath('/api/')`.
  - `src/components/DocumentSessionGuard.tsx`: `router.push(url.pathname …)` must use
    `stripBasePath(url.pathname)`, or the prefix is doubled.
- SEO URLs:
  - Keep `NEXT_PUBLIC_SITE_URL` as the origin (`https://mwt-services.fr`).
  - In `src/config/site.ts`, set `siteConfig.url = origin + BASE_PATH`. `metadataBase` may contain a path,
    and Next treats `/x` relative to it.
  - `absoluteUrl('/')` must give `https://mwt-services.fr/pdf-nova`, with no trailing slash.
  - Sitemap, JSON-LD, canonical and OG URLs then follow automatically. Check icon and OG-image links in
    the built HTML.
- Search engines read `robots.txt` only at the domain root, which belongs to the main site. Ask the owner
  to add `Sitemap: https://mwt-services.fr/pdf-nova/sitemap.xml` to `https://mwt-services.fr/robots.txt`,
  or to submit the sitemap in Google Search Console.
- Tests:
  - The existing Playwright specs use `page.goto('/x')`, so they keep testing the root build. Run them
    unchanged with an empty base path.
  - Add a spec that runs only when `BASE_PATH` is set. It should:
    - load every page under `/pdf-nova` and fail on any 4xx/5xx request;
    - click a few internal links;
    - run OCR (tesseract assets), Protect PDF (qpdf wasm), the editor with a library font, a typed
      signature and PDF→JPG (pdf.js wasm);
    - check canonical, sitemap and manifest URLs.
  - Unit-test `base-path.ts` and `absoluteUrl`.
- Docker: add `${NEXT_PUBLIC_BASE_PATH:-}` to `BUILD_SETTINGS` in `compose.yml`. Without it a change is
  hidden by the build cache; see `docs/DEPLOY.md`.

### Step B: deployment files for a shared server

- A compose file without Caddy, e.g. `deploy/compose.shared.yml` or a profile:
  - app and Gotenberg, same hardening as `compose.yml`;
  - app published as `127.0.0.1:${APP_PORT}:3000`;
  - the same `.env` build secret and `BUILD_SETTINGS`.
- Proxy snippets. Keep the `/pdf-nova` prefix when proxying, because the app expects it:
  - Nginx: `location = /pdf-nova` and `location /pdf-nova/` with
    `proxy_pass http://127.0.0.1:3107;` (no URI part), plus `client_max_body_size 110m;`,
    `Host`/`X-Forwarded-*` headers and `proxy_read_timeout 120s`.
  - Apache: `ProxyPass /pdf-nova http://127.0.0.1:3107/pdf-nova` and `ProxyPassReverse`,
    `ProxyPreserveHost On`, `RequestHeader set X-Forwarded-Proto https`, `LimitRequestBody 115343360`.
    Needs `mod_proxy` and `mod_proxy_http`.
- `.env` on the server:
  - `NEXT_PUBLIC_SITE_URL=https://mwt-services.fr`, `NEXT_PUBLIC_BASE_PATH=/pdf-nova`;
  - `NEXT_PUBLIC_ALLOW_INDEXING=true`, `GOTENBERG_URL=http://gotenberg:3000`, `ANONYMOUS_PLAN=free`;
  - `APP_PORT=3107` (or whatever port is free).
- Write `docs/DEPLOY_SUBPATH.md` with these steps and a rollback: remove the proxy rule, reload, then
  `docker compose down`.

### Step C: on the server (ask before every command)

1. Read-only check, then show the owner the result:
   ```bash
   sudo bash -c '. /etc/os-release; echo "$PRETTY_NAME"; nproc; free -h; df -h / /var
   for s in apache2 nginx httpd caddy; do systemctl is-active --quiet $s && echo "$s running"; done
   (apache2ctl -S 2>/dev/null; nginx -T 2>/dev/null | grep -E "^\s*(server_name|listen)" | sort -u) | head -60
   ss -ltn | awk "NR>1{print \$4}" | sort -u; docker --version; docker compose version
   grep -rlE "mwt-services\.fr" /etc/apache2/sites-enabled /etc/nginx/sites-enabled /etc/nginx/conf.d 2>/dev/null'
   ```
2. Install Docker Engine and the Compose plugin only if they're missing, and only with the owner's OK.
3. The repo is private: create a read-only **deploy key** on the server (`ssh-keygen -t ed25519`). The owner
   adds it in GitHub → repo Settings → Deploy keys.
4. Clone the branch into the chosen folder, create `.env`, run `docker compose -f <shared compose file> up -d --build`.
5. Add the proxy rule to the `mwt-services.fr` vhost: back up first, test, reload.
6. Verify:
   - `https://mwt-services.fr/pdf-nova` and `/pdf-nova/api/health` respond, with `"conversion": true`.
   - Word → PDF works in the browser.
   - The other sites still load.
7. Give the owner the `robots.txt` line.

## Connecting to the server from the owner's PC

The owner was shown how to create an SSH key on Windows:

1. Run `ssh-keygen -t ed25519`.
2. Paste the `.pub` line into the server's `~/.ssh/authorized_keys` with WinSCP. Permissions: 700 on
   `.ssh`, 600 on the file.
3. Test with `ssh root@vps-f0163614.vps.ovh.net`.

Alternative: the Claude desktop app's **SSH connection** environment runs Claude directly on the VPS.
WinSCP's saved password can't be used by Claude.
