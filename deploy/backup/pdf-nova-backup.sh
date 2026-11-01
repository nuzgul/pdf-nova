#!/bin/bash
# PDF NOVA backups on the VPS (run as root by the systemd timers next to this file).
#   pdf-nova-backup.sh daily    accounts database only            -> /root/backups/pdf-nova/daily   (keeps 7)
#   pdf-nova-backup.sh weekly   accounts database only            -> /root/backups/pdf-nova/weekly  (keeps 3)
#   pdf-nova-backup.sh monthly  database + code, .env, Apache conf -> /root/backups/pdf-nova/monthly (keeps 2)
# Restore: docs/BACKUPS.md.
set -euo pipefail

kind=${1:?usage: pdf-nova-backup.sh daily|weekly|monthly}
case $kind in
  daily) keep=7 ;;
  weekly) keep=3 ;;
  monthly) keep=2 ;;
  *) echo "unknown kind: $kind" >&2; exit 2 ;;
esac

container=pdf-nova-app-1
dest=/root/backups/pdf-nova/$kind
stamp=$(date -u +%Y%m%d-%H%M%S)
work=$(mktemp -d)
trap 'rm -rf "$work"; docker exec "$container" rm -f /tmp/auth-backup.sqlite 2>/dev/null || true' EXIT

# Consistent copy of the live SQLite file (WAL included) via VACUUM INTO, checked before it leaves the container.
docker exec "$container" node --no-warnings -e '
  const { DatabaseSync } = require("node:sqlite");
  const fs = require("node:fs");
  fs.rmSync("/tmp/auth-backup.sqlite", { force: true });
  new DatabaseSync("/app/data/auth.sqlite").exec("VACUUM INTO \x27/tmp/auth-backup.sqlite\x27");
  const ok = new DatabaseSync("/tmp/auth-backup.sqlite", { readOnly: true })
    .prepare("PRAGMA integrity_check").get().integrity_check;
  if (ok !== "ok") { console.error("integrity_check: " + ok); process.exit(1); }
'
# /tmp is a tmpfs, which `docker cp` cannot read.
docker exec "$container" cat /tmp/auth-backup.sqlite > "$work/auth.sqlite"

mkdir -p "$dest"
chmod 700 /root/backups /root/backups/pdf-nova "$dest"
out=$dest/pdf-nova-$kind-$stamp.tgz
if [ "$kind" != monthly ]; then
  tar -czf "$out.part" -C "$work" auth.sqlite
else
  # .env holds AUTH_SECRET: without it two-factor secrets in the database cannot be read.
  tar -czf "$out.part" -C "$work" auth.sqlite -C / var/www/pdf-nova \
    etc/apache2/sites-available/pdf-nova.com.conf etc/apache2/sites-available/pdf-nova.com-le-ssl.conf \
    etc/apache2/pdf-nova-redirect.conf
fi
chmod 600 "$out.part"
mv "$out.part" "$out"

# Retention: newest $keep archives stay.
ls -1t "$dest"/pdf-nova-"$kind"-*.tgz | tail -n +$((keep + 1)) | xargs -r rm --
echo "backup ok: $out ($(du -h "$out" | cut -f1))"
