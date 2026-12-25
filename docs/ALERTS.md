# Email alerts (server watchdog)

`deploy/watchdog/pdf-nova-watchdog.sh`, installed on the VPS as `/usr/local/sbin/pdf-nova-watchdog.sh`, run every
5 minutes by `pdf-nova-watchdog.timer` → `pdf-nova-watchdog.service` (as root). Built 2026-10-17.

| Check | Problem when |
| --- | --- |
| Website pdf-nova.com | `https://pdf-nova.com/api/health` does not answer `status: ok` within 20 s |
| App container | `http://127.0.0.1:3107/api/health` does not answer (shows the container state). When Docker reports the container `unhealthy`, the watchdog also restarts it (since 2026-10-26) and says so in the mail |
| Conversion server | the Gotenberg container is not `healthy` (Word/Excel/PowerPoint/HTML → PDF) |
| Server disk space | `/` is 85 % full or more |
| Server memory | less than 10 % of the memory is available; the mail names the 3 biggest processes (since 2026-12-25) |
| Web server capacity | 200 or more of the 300 Apache slots are busy; the mail names the client with the most connections (since 2026-12-25) |
| Backups | the last `pdf-nova-backup@daily/weekly/monthly` run failed, the newest daily backup is 2+ days old, or the newest weekly backup is 8+ days old |
| PDF tools | in the last hour a tool failed in at least half of 5+ runs, with failures from 3+ different visitors (analytics `tool_run`) |
| Payments (Stripe) | a Stripe webhook event still failed in the last 24 h, a delivery is stuck in "processing" > 15 min, or the last daily Stripe check (`billing_reconcile`) had errors (since 2026-10-19) |
| MALLIQ notifications | `malliq-notifier.service` (another project on this VPS) is stopped, or was started less than 4 min ago in two runs in a row, which means a crash loop (since 2026-12-25). Skipped when the service is not installed |

Mail: after **2 failed runs in a row** (~10 min), then a reminder every 24 h while it keeps failing, and one
"OK again" mail when it is fixed. Sent with the site's SMTP account (`SMTP_*` in `/var/www/pdf-nova/.env`, through
`curl`, credentials in a private temp config file) to `ALERT_EMAIL`, else `ADMIN_BOOTSTRAP_EMAIL`, from that `.env`.
State per check: `/var/lib/pdf-nova-watchdog/<check>` ("failures mailed-at"). Problems also go to the journal
(`journalctl -t pdf-nova-watchdog`).

Commands (on the VPS):
- test mail: `sudo /usr/local/sbin/pdf-nova-watchdog.sh test-mail`
- dry run (prints mails, sends nothing): `sudo DRY_RUN=1 STATE_DIR=$(mktemp -d) /usr/local/sbin/pdf-nova-watchdog.sh`
- status: `systemctl list-timers pdf-nova-watchdog.timer --no-pager`, `journalctl -u pdf-nova-watchdog -n 20`
- off: `sudo systemctl disable --now pdf-nova-watchdog.timer`

Install / update: copy the script to `/usr/local/sbin/` (mode 700) and the two units to `/etc/systemd/system/`, then
`systemctl daemon-reload && systemctl enable --now pdf-nova-watchdog.timer`.

Limits: it runs on the same server, so if the whole VPS is down no mail is sent. That case is covered from outside since
2026-12-25 by UptimeRobot (free plan, Hanoon Labs Google account; dashboard.uptimerobot.com): every 5 min it checks
`pdf-nova.com/api/health`, `hanoon-labs.com/en/`, `hanoon-labs.com/kachouri/` and `mwt-services.fr`. Thresholds are variables at the top of the script.
