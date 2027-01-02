# Deploying PDF NOVA to a live server

One Linux server runs the whole site with Docker Compose (`compose.yml` in the repository root):

| Service     | What it does                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------ |
| `app`       | The Next.js site, built into a small Node 22 image (`Dockerfile`).                               |
| `gotenberg` | [Gotenberg 8.37](https://gotenberg.dev): Word, Excel, PowerPoint and HTML → PDF, PDF → PDF/A.    |
| `caddy`     | [Caddy 2.10](https://caddyserver.com): HTTPS with automatic certificates, compression, proxying. |

With this stack, all 35 browser tools work, and so do **Word, Excel, PowerPoint and HTML → PDF** for
every visitor. **PDF → PDF/A** is a Pro feature. It stays unavailable while visitors are on the Free
plan; see [Plans](#plans).

Vercel, Netlify and other serverless hosts can run the site but not the converter: Gotenberg is a
long-running 2.5 GB container, and serverless functions cap uploads (about 4.5 MB on Vercel). Use a
VPS or any machine that runs Docker.

## What you need

- A Linux server (for example Ubuntu 24.04 or Debian 12) with **2 vCPU and 4 GB RAM** or more.
  Gotenberg may use up to 2 GB and the build needs memory too. Add swap on smaller machines.
- About 10 GB of free disk space.
- [Docker Engine](https://docs.docker.com/engine/install/) 24 or newer with the Compose plugin
  v2.20 or newer (`docker compose version`).
- A domain name. Create a DNS **A** record (and **AAAA** for IPv6) pointing at the server's IP address.
- Ports **80** and **443** open in the server's firewall. Caddy needs both to get the certificate.

## Install

```sh
git clone https://github.com/nuzgul/pdf-nova.git
cd pdf-nova
cp deploy/production.env.example .env
nano .env                       # set SITE_DOMAIN and NEXT_PUBLIC_SITE_URL to your domain
docker compose up -d --build    # the first build takes a few minutes
```

Check that it is running:

```sh
docker compose ps                               # app and gotenberg show "healthy"
curl https://YOUR-DOMAIN/api/health             # "conversion": true
```

Then open `https://YOUR-DOMAIN/word-to-pdf` and convert a document.

## Settings (`.env`)

`.env` lives in the repository root on the server and is never committed. `.gitignore` and
`.dockerignore` exclude it.

| Variable                     | Value                                                                                               |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| `SITE_DOMAIN`                | Your domain without `https://`, e.g. `pdfnova.com`. Caddy requests the certificate for it.          |
| `NEXT_PUBLIC_SITE_URL`       | The same domain as a URL, e.g. `https://pdfnova.com` (canonical links, sitemap, images).            |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` to let search engines index the site; `false` for a preview.                                 |
| `GOTENBERG_URL`              | Keep `http://gotenberg:3000`. It is the converter inside the stack.                                 |
| `ANONYMOUS_PLAN`             | `free` (default). See [Plans](#plans).                                                              |
| `ANTHROPIC_API_KEY`          | Optional. Turns on the AI tools for plans that include them.                                        |
| `CLOUDCONVERT_API_KEY`       | Optional. Adds the high-fidelity PDF → Word/Excel/PowerPoint engine for Pro.                        |
| `AUTH_SECRET`                | Optional. Turns on accounts (sign-in). `openssl rand -base64 48`. See [ACCOUNTS.md](./ACCOUNTS.md). |

**Rebuild after every change:** `docker compose up -d --build`. Tool pages are pre-rendered, so the
build decides which tools are offered. Settings reach the build as a BuildKit secret that is mounted
for that one step only. They are not stored in the image: a canary value in `.env` was found nowhere
in the image's files, layers or configuration.

Docker's build cache cannot see inside a secret. `compose.yml` therefore also passes `BUILD_SETTINGS`,
a summary of the build-relevant settings (plan, public URLs, and _which_ providers are set, never key
values), so a settings change always re-runs the site build. If you add a variable that changes which
tools are offered, add it there too.

## Plans

There are no payments yet, so everyone gets the Free plan: visitors get `ANONYMOUS_PLAN`, and signed-in accounts
(see [ACCOUNTS.md](./ACCOUNTS.md)) get the plan stored on the account (Free; nobody can be upgraded yet), never less
than `ANONYMOUS_PLAN`.

- `free`: Word/Excel/PowerPoint/HTML → PDF and all browser tools. PDF → PDF/A, the AI tools and the
  high-fidelity engine show "not available yet" and are kept out of search results.
- `pro`: also opens PDF → PDF/A, plus the AI tools and the high-fidelity engine when their keys are
  set, to **everyone, free of charge**. Pro-plan API costs (AI, CloudConvert) are then yours.

Plan rules live in `src/lib/entitlements/plans.ts` (`EntitlementService`). Moving PDF/A to the Free
plan is a product decision. Make it there, not by setting `pro` for everyone.

## Update

```sh
cd pdf-nova
git pull
docker compose up -d --build
docker image prune -f           # optional: remove old images
```

## Logs and troubleshooting

```sh
docker compose logs -f app       # the app never logs file names or document contents
docker compose logs -f gotenberg
docker compose logs -f caddy     # certificate problems show up here
```

- **A convert tool says "not available yet":** `GOTENBERG_URL` was missing when the image was built.
  Fix `.env`, then run `docker compose up -d --build`.
- **No HTTPS certificate:** the DNS record does not point at this server yet, or ports 80/443 are
  blocked. Caddy retries on its own once that is fixed.
- **"File too large":** uploads are capped at 50 MB on the Free plan by the app, and at 100 MB by
  Gotenberg and Caddy.
- **Conversions are slow or refused (busy):** each conversion may take up to 90 s, and at most 8 wait
  in Gotenberg's queue. Give the server more CPU, or raise `cpus`/`mem_limit` in `compose.yml`.
- **`toomanyrequests` while building:** Docker Hub rate-limits anonymous pulls. Run `docker login`, or
  wait and retry.

## Security

- The converter is on an internal Docker network. It has no internet access and no published port,
  and only the app can reach it. Documents may not load remote or local resources, and JavaScript is
  off for HTML.
- The app runs as a non-root user on a read-only file system. Uploaded files are processed in memory
  and never stored.
- Provider keys stay on the server (`src/lib/env.ts`). Never put them in a `NEXT_PUBLIC_*` variable.
- HTML → PDF deliberately uses Gotenberg, not LibreOffice. LibreOffice fetched linked resources and
  embedded local files in testing (see [SELF_HOSTED_CONVERSION.md](./SELF_HOSTED_CONVERSION.md)).

## Trying the stack on your own computer

Set `SITE_DOMAIN=http://localhost` and `NEXT_PUBLIC_SITE_URL=http://localhost` in `.env`. Then run
`docker compose up -d --build` and open <http://localhost>. Caddy serves plain HTTP for `localhost`.

To run the browser tests against it, match the variables to `.env`, for example
`PORT=80 GOTENBERG_URL=http://gotenberg:3000 ANONYMOUS_PLAN=pro npm run test:e2e`. The variables only
tell the tests what to expect.

## Verified (2026-10-02)

Verified in a Linux container with Docker 29.3.1 and Compose v5.1.1, using `SITE_DOMAIN=http://localhost`:

- `docker compose up -d --build` brought all three services up healthy.
- Full browser suite through Caddy with `ANONYMOUS_PLAN=pro`: 118 passed, 3 skipped. The skips are the
  2 Translate tests, which need an AI key, and the "unavailable PDF/A" check, which does not apply.
- Full browser suite with the default `ANONYMOUS_PLAN=free`: 117 passed, 4 skipped. The skips are PDF/A
  conversion (Pro), the 2 Translate tests and the same PDF/A check, which now runs and passes on Free.
  On Free, the Office and HTML tools work and PDF/A shows "not available yet".
- Switching the plan in `.env` and rebuilding changes the offered tools. Before `BUILD_SETTINGS`
  existed, the cached build kept the old plan.
- Word, Excel, PowerPoint and HTML → PDF output was re-read and checked for text and page count.
- PDF/A output passed veraPDF as **PDF/A-2b**.
- HTML → PDF ran no scripts and loaded nothing remote or local.
- The converter could not resolve or reach internet hosts.

Not verified here: Caddy's certificate for a real public domain (this environment has none). A run on
a real server with DNS is the remaining check.
