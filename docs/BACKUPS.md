# Backups — PDF NOVA (pdf-nova.com)

Set up 2026-10-15 (owner request). Scope: PDF NOVA only (the other sites on the VPS are not covered).

| What | When | Contents | Kept on the VPS |
| --- | --- | --- | --- |
| Daily (since 2026-10-26, owner decision) | every day 03:15 Paris time | accounts database | newest 7 (older deleted) |
| Weekly | Sunday 02:00 Paris time | accounts database (`auth.sqlite`: users, sign-ins, sessions, two-factor) | newest 3 (older deleted) |
| Monthly | last day of the month 02:30 Paris time | database + `/var/www/pdf-nova` (code **and `.env`**) + Apache vhosts / redirect conf | newest 2 (older deleted) |

PDF NOVA has no uploads or themes: files are processed in the browser (or by Gotenberg in memory) and never stored.
TLS certificates are not backed up; certbot reissues them.

## Where

- **VPS:** `/root/backups/pdf-nova/{daily,weekly,monthly}/pdf-nova-<kind>-<UTC stamp>.tgz` (root only).
  Script `/usr/local/sbin/pdf-nova-backup.sh`, systemd `pdf-nova-backup@.service` + `pdf-nova-backup-{daily,weekly,monthly}.timer`
  (`Persistent=true`: a run missed while the server was off happens at boot). Sources: `deploy/backup/`.
- **Owner's PC (off-site):** `E:\BACKUP WEBSITES\WEB PDF NOVA\{daily,weekly,monthly}`. Windows task **"PDF NOVA backup pull"**
  runs `pull-backups.sh` (same folder) daily at 12:00, or at the next start if the PC was off. It copies only new
  archives, checks each one (`gzip -t`) and keeps the same counts as the VPS (newest 7 daily, 3 weekly, 2 monthly; counted on
  the PC, so a lost VPS never empties it). Log: `pull.log`.
  The PC copy contains `.env` (AUTH_SECRET, SMTP password): keep that drive private.

## Restore drill

`deploy/backup/restore-drill.sh` opens the newest daily backup in a throwaway container (no network, nothing
shared with the live app) and prints its integrity check and row counts. Run it after changing the backup
scripts and every few months:

```powershell
Set-Location C:\claude\pdf-nova
& 'C:\Program Files\Git\bin\bash.exe' -c "ssh -i ~/.ssh/saber_vps debian@vps-f0163614.vps.ovh.net 'bash -s' < deploy/backup/restore-drill.sh"
```

Drills: **2026-10-26** `pdf-nova-daily-20261025-235041.tgz`: integrity ok, 31 tables, 1 user, 2 sign-in methods,
4 sessions; took 1 s.

## Check

```powershell
& 'C:\Program Files\Git\usr\bin\ssh.exe' -i $HOME\.ssh\saber_vps debian@vps-f0163614.vps.ovh.net 'systemctl list-timers pdf-nova* --no-pager; sudo ls -l /root/backups/pdf-nova/weekly /root/backups/pdf-nova/monthly'
```

Run one now: `sudo systemctl start pdf-nova-backup@daily.service` (or `@weekly`, `@monthly`); log: `journalctl -u 'pdf-nova-backup@*'`.

## Restore (on the VPS, as root)

Database only (weekly or monthly archive):

```bash
cd /var/www/pdf-nova && docker compose -f compose.shared.yml stop app
v=/var/lib/docker/volumes/pdf-nova_auth_data/_data
mkdir -p /root/auth-before-restore && cp -a $v/. /root/auth-before-restore/
rm -f $v/auth.sqlite-wal $v/auth.sqlite-shm
tar -xzf /root/backups/pdf-nova/weekly/<archive>.tgz -C $v auth.sqlite && chown 1000:1000 $v/auth.sqlite
docker compose -f compose.shared.yml start app
```

The database only works with the **same `AUTH_SECRET`** in `.env` (two-factor secrets are encrypted with it).

Whole site (monthly archive): extract `var/www/pdf-nova` and the `etc/apache2/...` files to `/`, restore the database as
above, then `docker compose -f compose.shared.yml up -d --build` and `systemctl reload apache2`.
