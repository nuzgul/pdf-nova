#!/bin/bash
# Restore drill (docs/BACKUPS.md): opens the newest daily backup in a throwaway container — no network, nothing
# shared with the live app — and prints its integrity check and row counts. Changes nothing on the live site.
# Run on the VPS:  sudo bash restore-drill.sh     (or from the PC: ssh … 'bash -s' < deploy/backup/restore-drill.sh)
set -euo pipefail
start=$(date +%s)
f=$(sudo sh -c 'ls -1t /root/backups/pdf-nova/daily/*.tgz | head -1')
w=$(sudo mktemp -d)
trap 'sudo rm -rf "$w"' EXIT
sudo tar -xzf "$f" -C "$w" auth.sqlite
# The app image runs as `node`, which must be able to open (and journal) the copy.
sudo chmod 777 "$w"
sudo chmod 666 "$w/auth.sqlite"
sudo docker run --rm --network none --read-only -v "$w:/restore" --entrypoint node pdf-nova-app:latest --no-warnings -e '
  const { DatabaseSync } = require("node:sqlite");
  const db = new DatabaseSync("/restore/auth.sqlite");
  const ok = db.prepare("PRAGMA integrity_check").get().integrity_check;
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type=\x27table\x27").all().map((r) => r.name);
  const count = (t) => (tables.includes(t) ? db.prepare(`SELECT COUNT(*) AS n FROM "${t}"`).get().n : "missing");
  console.log(JSON.stringify({ integrity: ok, tables: tables.length, user: count("user"), account: count("account"),
    session: count("session"), billing_event: count("billing_event"), support_ticket: count("support_ticket") }));
  if (ok !== "ok" || count("user") === "missing") process.exit(1);
' < /dev/null
echo "restore drill ok: $(basename "$f") in $(( $(date +%s) - start )) s"
