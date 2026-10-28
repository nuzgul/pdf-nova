# syntax=docker/dockerfile:1.7
#
# PDF NOVA web app — production image (Next.js standalone server, Node 22).
# Used by compose.yml together with Gotenberg (Word/Excel/PowerPoint/HTML → PDF, PDF/A)
# and Caddy (HTTPS). See docs/DEPLOY.md.
#
# Settings are read from the `app_env` build secret (your .env file) during the build, because
# tool pages are pre-rendered and record which tools this deployment can run. The secret is
# mounted only for that step and never stored in an image layer.

FROM node:22-bookworm-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    NEXT_OUTPUT=standalone

COPY package.json package-lock.json ./
# Optional `npm_ca` secret: an extra CA certificate for builds behind a TLS-inspecting proxy.
RUN --mount=type=secret,id=npm_ca,required=false \
    if [ -f /run/secrets/npm_ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/npm_ca NPM_CONFIG_CAFILE=/run/secrets/npm_ca; fi; \
    npm ci --no-audit --no-fund

COPY . .
# BuildKit's cache ignores secret contents, so compose.yml also passes this non-secret summary of the
# settings that change the build (plan, public URLs, which providers are set). Changing one re-runs it.
ARG BUILD_SETTINGS=
RUN --mount=type=secret,id=app_env,target=/app/.env.production.local,required=false \
    npm run build \
    && rm -rf .next/cache

FROM node:22-bookworm-slim AS runtime
WORKDIR /app
# The git commit being deployed (scripts/deploy.sh), reported by /api/health. Declared here, after the build
# stage, so a new commit id does not invalidate the cached build steps.
ARG APP_REVISION=
# The heap cap sits below the 1.5 GiB container limit, so Node collects garbage before the kernel kills it.
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    APP_REVISION=$APP_REVISION \
    NODE_OPTIONS=--max-old-space-size=1100

COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
# Stripe setup helper (docs/BILLING.md), run with `docker compose exec app node scripts/stripe-setup.mjs <site>`.
COPY --from=build --chown=node:node /app/scripts/stripe-setup.mjs ./scripts/stripe-setup.mjs

# Accounts (docs/ACCOUNTS.md): the SQLite database lives in a named volume mounted here. Creating the
# folder in the image, owned by `node`, is what makes a fresh volume writable for the non-root user.
RUN mkdir -p /app/data && chown node:node /app/data

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000' + (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '') + '/api/health').then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"
CMD ["node", "server.js"]
