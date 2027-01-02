#!/usr/bin/env bash
# Deploys the pushed live branch to pdf-nova.com — the procedure docs/HANDOFF.md used to describe by hand.
# Run from Git Bash in a clean checkout of the commit to deploy:
#
#   bash scripts/deploy.sh <label>          e.g.  bash scripts/deploy.sh audit-fixes
#
# Steps: checks (clean tree, HEAD pushed as the live branch, no other build running) → backups (rollback
# image, code archive, database copy) → stale-file check → upload + byte-for-byte verify → detached build with
# the commit id → health and smoke checks → keeps the newest 3 rollback images → git tag deploy-<stamp>.
# Stops at the first failure; nothing is changed on the server before the backups exist.
set -euo pipefail

label=${1:?usage: bash scripts/deploy.sh <label>   (a short word for the backup names)}
[[ $label =~ ^[a-z0-9-]+$ ]] || { echo "label: lowercase letters, digits and - only" >&2; exit 1; }
HOST=${DEPLOY_HOST:-debian@vps-f0163614.vps.ovh.net}
KEY=${DEPLOY_KEY:-$HOME/.ssh/saber_vps}
BRANCH=claude/inspiring-galileo-9g9wm8
SITE=https://pdf-nova.com
DIR=/var/www/pdf-nova
remote() { ssh -i "$KEY" -o BatchMode=yes "$HOST" "$@"; }
step() { printf '\n== %s\n' "$*"; }

step "Checks"
[[ -z $(git status --porcelain) ]] || { echo "Uncommitted changes: commit or remove them first." >&2; exit 1; }
git fetch -q origin "$BRANCH"
sha=$(git rev-parse HEAD)
[[ $sha == $(git rev-parse "origin/$BRANCH") ]] || { echo "HEAD is not origin/$BRANCH: push it first." >&2; exit 1; }
short=${sha:0:7}
# GitHub CI is manual-only (private repo, Actions billing), so the dependency audit it ran happens here.
npm audit --omit=dev --json | node scripts/audit-check.mjs
# [d]ocker: the pattern must not match this ssh command's own shell.
if remote "pgrep -f '[d]ocker compose' >/dev/null || (sudo test -f $DIR/deploy.log && ! sudo grep -q '^EXIT=' $DIR/deploy.log)"; then
  echo "Another build is running on the server (or the last one never finished): check $DIR/deploy.log." >&2
  exit 1
fi
stamp=$(date -u +%Y%m%d-%H%M%S)
tag=before-$label-$stamp
echo "Deploying $short as $tag"

step "Backups"
remote 'bash -s' <<EOF
set -e
sudo docker tag pdf-nova-app:latest pdf-nova-app:$tag
sudo tar -czf /root/pdf-nova-code-$tag.tgz -C /var/www pdf-nova
sudo docker exec pdf-nova-app-1 node --no-warnings -e '
  const { DatabaseSync } = require("node:sqlite");
  require("node:fs").rmSync("/tmp/predeploy.sqlite", { force: true });
  new DatabaseSync("/app/data/auth.sqlite").exec("VACUUM INTO \x27/tmp/predeploy.sqlite\x27");
  const ok = new DatabaseSync("/tmp/predeploy.sqlite", { readOnly: true }).prepare("PRAGMA integrity_check").get();
  if (ok.integrity_check !== "ok") { console.error("integrity_check failed"); process.exit(1); }
' < /dev/null
sudo sh -c "docker exec pdf-nova-app-1 cat /tmp/predeploy.sqlite > /root/auth-$tag.sqlite"
sudo docker exec pdf-nova-app-1 rm -f /tmp/predeploy.sqlite < /dev/null
sudo chmod 600 /root/auth-$tag.sqlite /root/pdf-nova-code-$tag.tgz
sudo ls -l /root/auth-$tag.sqlite /root/pdf-nova-code-$tag.tgz
EOF

step "Stale files"
archive=$(mktemp -d)/deploy.tgz
git archive --format=tar.gz HEAD > "$archive"
# tar -x never deletes, so files removed from git would stay in the build: list the server's extras.
stale=$(LC_ALL=C comm -13 \
  <(tar -tzf "$archive" | grep -v '/$' | sed 's|^|./|' | tr -d '\r' | LC_ALL=C sort) \
  <(remote "cd $DIR && sudo find . -type f" | tr -d '\r' | LC_ALL=C sort) |
  grep -vxE '\./(\.env|deploy\.log|build\.log)' || true)
if [[ -n $stale ]]; then
  echo "On the server but no longer in git:"; echo "$stale"
  read -rp "Delete these files on the server? [y/N] " answer
  [[ $answer == y ]] || exit 1
  printf '%s\n' "$stale" | remote "cd $DIR && sudo xargs -d '\n' rm -f --"
fi

step "Upload"
# In the foreground: a backgrounded ssh closes mid-read and leaves a partial tree.
remote "cd $DIR && sudo tar -xzf - --no-same-owner" < "$archive"
diffs=$(remote "cd $DIR && sudo tar -dzf - 2>&1 | grep -vE 'Mod time differs|Mode differs|Uid differs|Gid differs' || true" < "$archive")
[[ -z $diffs ]] || { echo "Upload differs from the archive:"; echo "$diffs"; exit 1; } >&2
echo "Upload verified."

step "Build"
remote "cd $DIR && sudo APP_REVISION=$short nohup setsid bash -c 'docker compose -f compose.shared.yml up -d --build > deploy.log 2>&1; echo EXIT=\$? >> deploy.log' > /dev/null 2>&1 < /dev/null &"
for _ in $(seq 1 90); do
  sleep 10
  result=$(remote "sudo grep '^EXIT=' $DIR/deploy.log || true")
  [[ -n $result ]] && break
done
echo "${result:-no EXIT line after 15 minutes}"
[[ $result == EXIT=0 ]] || { remote "sudo tail -30 $DIR/deploy.log"; exit 1; }

step "Live checks"
# Apache answers 502 for a few seconds while the new container starts.
for _ in $(seq 1 30); do
  health=$(curl -fsS "$SITE/api/health" 2>/dev/null || true)
  [[ $health == *"\"revision\":\"$short\""* ]] && break
  sleep 3
done
[[ $health == *'"status":"ok"'* && $health == *"\"revision\":\"$short\""* ]] || { echo "Health: $health" >&2; exit 1; }
for path in / /fr /merge-pdf /pricing /tools /sitemap.xml; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -H 'Accept-Language: en' "$SITE$path")
  echo "$code $path"; [[ $code == 200 ]] || exit 1
done
code=$(curl -s -o /dev/null -w '%{http_code}' -X POST -d '{}' "$SITE/api/billing/webhook")
echo "$code unsigned webhook"; [[ $code == 400 ]] || exit 1
node scripts/indexnow.mjs || echo "IndexNow submission failed (not fatal)"

step "Rollback images and code backups (keep the newest 3), build cache"
remote "sudo docker images pdf-nova-app --format '{{.CreatedAt}} {{.Tag}}' | grep ' before-' | sort -r | tail -n +4 | awk '{print \$NF}' | xargs -r -I{} sudo docker rmi pdf-nova-app:{}; sudo docker images pdf-nova-app --format '{{.Tag}}'"
# The code tarballs and the build cache grew the disk to 85% (watchdog alert 2026-11-08); the same code is in git.
remote "sudo sh -c 'ls -1t /root/pdf-nova-code-before-*.tgz | tail -n +4 | xargs -r rm -f --'; sudo docker builder prune -af --filter until=24h | tail -1; df -h / | tail -1"

step "Warm-up"
# Since 2026-12-11 the build reads the guides from content/articles (services/content/repo-articles.ts), so the
# prerendered copy Next falls back to when its in-memory cache drops a page has the guide links too. Before that:
# pages were prerendered at build time without the database (tool pages had no guide links) and count as fresh
# for 5 minutes after the container starts (revalidate = 300): only a request after that regenerates them, and
# with few visitors most tool pages kept the bare copy until the next deploy (2026-11-11: 3 of 49 had their guides).
# Wait until a tool page answers STALE (at most 7.5 minutes), then ask for every sitemap URL once.
for _ in $(seq 1 45); do
  head=$(curl -s -o /dev/null -D - -H 'Accept-Language: en' "$SITE/merge-pdf" || true)
  [[ ${head,,} == *"x-nextjs-cache: stale"* ]] && break
  sleep 10
done
curl -fsS "$SITE/sitemap.xml" | grep -o '<loc>[^<]*' | cut -c6- \
  | xargs -P 4 -I{} curl -s -o /dev/null -D - -H 'Accept-Language: en' {} \
  | grep -i '^x-nextjs-cache' | tr -d '\r' | sort | uniq -c || echo "Warm-up incomplete (not fatal)"

step "SEO check"
node scripts/seo-check.mjs "$SITE" || echo "SEO check FAILED (not fatal): read the lines above before calling the deploy done"

git tag "deploy-$stamp" "$sha" && git push -q origin "deploy-$stamp"
cat <<EOF

Live: $short (tag deploy-$stamp). Backups: image pdf-nova-app:$tag, /root/pdf-nova-code-$tag.tgz, /root/auth-$tag.sqlite
Rollback: ssh in, then  sudo docker tag pdf-nova-app:$tag pdf-nova-app:latest && cd $DIR && sudo docker compose -f compose.shared.yml up -d --no-build app
EOF
