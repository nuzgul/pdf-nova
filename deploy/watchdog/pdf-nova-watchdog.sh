#!/bin/bash
# PDF NOVA watchdog (docs/ALERTS.md). Runs every 5 minutes from pdf-nova-watchdog.timer, as root, on the VPS.
# Checks the live site, the app container, the conversion server, disk space, memory, web server capacity, backups,
# tool failure spikes and the MALLIQ notifier (another project on the same server),
# and emails the owner when a check starts failing (after 2 failed runs in a row), every 24 h while it keeps
# failing, and once when it is fixed. Mail goes through the site's own SMTP account (SMTP_* in the app's .env);
# the recipient is ALERT_EMAIL, else ADMIN_BOOTSTRAP_EMAIL, from that .env.
# Every path can be overridden for tests; DRY_RUN=1 prints the email instead of sending it.
set -uo pipefail

SITE_URL=${SITE_URL:-https://pdf-nova.com}
APP_URL=${APP_URL:-http://127.0.0.1:3107}
ENV_FILE=${ENV_FILE:-/var/www/pdf-nova/.env}
BACKUP_DIR=${BACKUP_DIR:-/root/backups/pdf-nova}
STATE_DIR=${STATE_DIR:-/var/lib/pdf-nova-watchdog}
APP_CONTAINER=${APP_CONTAINER:-pdf-nova-app-1}
GOTENBERG_CONTAINER=${GOTENBERG_CONTAINER:-pdf-nova-gotenberg-1}
MALLIQ_SERVICE=${MALLIQ_SERVICE:-malliq-notifier.service}
DISK_PATH=${DISK_PATH:-/}
DISK_MAX_PERCENT=${DISK_MAX_PERCENT:-85}
MEMORY_MIN_PERCENT=${MEMORY_MIN_PERCENT:-10}
WEB_MAX_BUSY=${WEB_MAX_BUSY:-200} # of the 300 slots in /etc/apache2/conf-available/conn-protect.conf
BACKUP_MAX_DAYS=${BACKUP_MAX_DAYS:-8}
DAILY_BACKUP_MAX_DAYS=${DAILY_BACKUP_MAX_DAYS:-2}
DRY_RUN=${DRY_RUN:-0}
NOW=${NOW:-$(date +%s)}
REMIND_SECONDS=86400

mkdir -p "$STATE_DIR"
chmod 700 "$STATE_DIR"

# The .env may have Windows line endings (edited on a PC): drop the \r before unquoting.
env_value() { grep -E "^$1=" "$ENV_FILE" 2>/dev/null | tail -1 | cut -d= -f2- | tr -d '\r' | sed -e 's/^"\(.*\)"$/\1/' -e "s/^'\(.*\)'$/\1/"; }

# ---------------------------------------------------------------------------------------------- checks
# Each check prints a one-line problem and returns 1, or prints nothing and returns 0.

check_site() {
  local body
  body=$(curl -fsS --max-time 20 "$SITE_URL/api/health" 2>&1) || { echo "$SITE_URL/api/health does not answer: ${body:0:200}"; return 1; }
  grep -q '"status":"ok"' <<<"$body" || { echo "$SITE_URL/api/health answered without status ok"; return 1; }
}

check_app() {
  curl -fsS --max-time 20 -o /dev/null "$APP_URL/api/health" 2>/dev/null && return 0
  local state
  state=$(docker inspect -f '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}' "$APP_CONTAINER" 2>/dev/null || echo 'container missing')
  # Docker only marks the container "unhealthy" (3 failed health checks); it never restarts it by itself.
  if [[ $state == *unhealthy* ]] && docker restart "$APP_CONTAINER" >/dev/null 2>&1; then
    state="$state, restarted by the watchdog"
  fi
  echo "The app container does not answer on $APP_URL ($state)"
  return 1
}

check_conversion() {
  local health
  health=$(docker inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}{{.State.Status}}{{end}}' "$GOTENBERG_CONTAINER" 2>/dev/null) || health='missing'
  [ "$health" = healthy ] && return 0
  echo "Conversion server ($GOTENBERG_CONTAINER) is $health: Word/Excel/PowerPoint/HTML to PDF fail meanwhile"
  return 1
}

check_disk() {
  local used
  used=$(df -P "$DISK_PATH" | awk 'NR == 2 { gsub("%", "", $5); print $5 }')
  [ "${used:-0}" -lt "$DISK_MAX_PERCENT" ] && return 0
  echo "Disk $DISK_PATH is ${used}% full (alert at ${DISK_MAX_PERCENT}%)"
  return 1
}

# The kernel killed the app on 2026-12-12 when memory ran out: warn before that.
check_memory() {
  local free
  free=$(awk '/^MemTotal/ { t = $2 } /^MemAvailable/ { a = $2 } END { printf "%d", a * 100 / t }' /proc/meminfo)
  [ "$free" -ge "$MEMORY_MIN_PERCENT" ] && return 0
  echo "Only $free% of the server memory is free (alert under $MEMORY_MIN_PERCENT%). Biggest: $(ps -eo rss,comm --sort=-rss | awk 'NR > 1 && NR < 5 { printf "%s%s %d MB", (NR > 2 ? ", " : ""), $2, $1 / 1024 }')"
  return 1
}

# One client held nearly every Apache slot on 2026-12-24 and all sites timed out.
check_web() {
  local busy top
  busy=$(curl -fsS --max-time 10 'http://127.0.0.1/server-status?auto' 2>/dev/null | awk '/^BusyWorkers/ { print $2 }' | tr -d '\r')
  [ -n "$busy" ] || return 0 # a dead web server is reported by the site check
  [ "$busy" -lt "$WEB_MAX_BUSY" ] && return 0
  top=$(ss -Htn state established '( sport = :80 or sport = :443 )' | awk '{ sub(/:[0-9]+$/, "", $4); print $4 }' | sort | uniq -c | sort -rn | awk 'NR == 1 { print $2 " with " $1 " connections" }')
  echo "The web server is nearly full: $busy busy slots (alert at $WEB_MAX_BUSY). Busiest client: ${top:-unknown}"
  return 1
}

check_backups() {
  local problems=() kind newest age result
  for kind in daily weekly monthly; do
    result=$(systemctl show "pdf-nova-backup@$kind.service" -p Result --value 2>/dev/null || true)
    [ -n "$result" ] && [ "$result" != success ] && problems+=("the last $kind backup run failed ($result)")
  done
  for kind_max in "daily:$DAILY_BACKUP_MAX_DAYS" "weekly:$BACKUP_MAX_DAYS"; do
    kind=${kind_max%:*}
    newest=$(find "$BACKUP_DIR/$kind" -maxdepth 1 -name '*.tgz' -printf '%T@\n' 2>/dev/null | sort -n | tail -1)
    [ -n "$newest" ] || continue
    age=$(( (NOW - ${newest%.*}) / 86400 ))
    [ "$age" -ge "${kind_max#*:}" ] && problems+=("the newest $kind backup is $age days old")
  done
  [ ${#problems[@]} -eq 0 ] && return 0
  local IFS=';'
  echo "Backups: ${problems[*]}"
  return 1
}

# Tools whose runs failed at least half the time in the last hour (5 runs minimum, failures from 3+ different
# visitors so one person retrying a damaged file is not an alert), from the analytics table.
check_failures() {
  local out
  out=$(docker exec "$APP_CONTAINER" node --no-warnings -e '
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync("/app/data/auth.sqlite", { readOnly: true });
    let rows = [];
    try {
      rows = db.prepare(`SELECT tool, COUNT(*) AS n, SUM(outcome = ?) AS e,
          COUNT(DISTINCT CASE WHEN outcome = ? THEN visitor END) AS who FROM tool_run
        WHERE at >= ? GROUP BY tool HAVING n >= 5 AND e * 2 >= n AND who >= 3 ORDER BY e DESC`)
        .all("error", "error", Date.now() - 3600000);
    } catch {}
    console.log(rows.map((r) => `${r.tool} ${r.e}/${r.n} failed`).join(", "));
  ' 2>/dev/null) || return 0 # the app check reports a missing container
  [ -z "$out" ] && return 0
  echo "Tool failure spike in the last hour: $out"
  return 1
}

# Stripe webhooks still failing after their retries (result 'error…'), deliveries stuck in 'processing', and errors
# in the last daily billing check against Stripe (services/billing/reconcile.ts).
check_billing() {
  local out
  out=$(docker exec "$APP_CONTAINER" node --no-warnings -e '
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync("/app/data/auth.sqlite", { readOnly: true });
    const now = Date.now(), problems = [];
    try {
      const e = db.prepare("SELECT COUNT(*) AS n FROM billing_event WHERE result LIKE ? AND processed_at >= ?")
        .get("error%", now - 86400000).n;
      if (e) problems.push(`${e} Stripe webhook event(s) failed in the last 24 h`);
      const s = db.prepare("SELECT COUNT(*) AS n FROM billing_event WHERE result = ? AND processed_at < ?")
        .get("processing", now - 900000).n;
      if (s) problems.push(`${s} Stripe webhook event(s) stuck in processing`);
      const r = db.prepare("SELECT errors FROM billing_reconcile WHERE at >= ? ORDER BY at DESC LIMIT 1")
        .get(now - 26 * 3600000);
      if (r && r.errors) problems.push(`the daily Stripe check had ${r.errors} error(s)`);
    } catch {}
    console.log(problems.join("; "));
  ' 2>/dev/null) || return 0 # the app check reports a missing container
  [ -z "$out" ] && return 0
  echo "Billing: $out (see Admin → Payments)"
  return 1
}

# systemd restarts the notifier 5 s after a crash, so a crash loop still reads "active": what gives it away is that
# the service is always freshly started. One normal restart fails a single run at most, and mail needs two in a row.
check_malliq() {
  [ "$(systemctl show "$MALLIQ_SERVICE" -p LoadState --value 2>/dev/null)" = loaded ] || return 0 # not on this server
  local state since up
  state=$(systemctl show "$MALLIQ_SERVICE" -p ActiveState --value)
  since=$(date -d "$(systemctl show "$MALLIQ_SERVICE" -p ActiveEnterTimestamp --value)" +%s 2>/dev/null) || since=0
  up=$(($(date +%s) - since))
  [ "$state" = active ] && [ "$up" -ge 240 ] && return 0
  if [ "$state" = active ]; then
    state="restarting again and again ($(systemctl show "$MALLIQ_SERVICE" -p NRestarts --value) restarts, last start ${up}s ago)"
  fi
  echo "MALLIQ notifier is $state: partners get no notifications for shared lists. Log: journalctl -u $MALLIQ_SERVICE -n 20"
  return 1
}

# ---------------------------------------------------------------------------------------------- mail

send_mail() {
  local subject=$1 text=$2 to from host port user pass addr url
  to=$(env_value ALERT_EMAIL); [ -n "$to" ] || to=$(env_value ADMIN_BOOTSTRAP_EMAIL)
  from=$(env_value SMTP_FROM); host=$(env_value SMTP_HOST); port=$(env_value SMTP_PORT)
  user=$(env_value SMTP_USER); pass=$(env_value SMTP_PASS)
  addr=$(sed -n 's/.*<\(.*\)>.*/\1/p' <<<"$from"); [ -n "$addr" ] || addr=$from
  local message
  message=$(printf 'From: %s\r\nTo: %s\r\nSubject: [PDF NOVA] %s\r\nDate: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n%s\r\n\r\n-- \r\nPDF NOVA watchdog on %s. Admin: %s/admin/health\r\n' \
    "$from" "$to" "$subject" "$(date -R)" "${text//$'\n'/$'\r\n'}" "$(hostname)" "$SITE_URL")
  if [ "$DRY_RUN" = 1 ]; then
    printf '=== DRY RUN mail to %s ===\n%s\n' "${to:-<no recipient>}" "$message"
    return 0
  fi
  if [ -z "$to" ] || [ -z "$host" ] || [ -z "$addr" ]; then
    logger -t pdf-nova-watchdog "cannot mail (ALERT_EMAIL/ADMIN_BOOTSTRAP_EMAIL or SMTP_HOST/SMTP_FROM missing): $subject"
    return 1
  fi
  [ "${port:-465}" = 465 ] && url="smtps://$host:465" || url="smtp://$host:${port} --ssl-reqd"
  # Credentials go through a private curl config file, never the command line.
  local config
  config=$(mktemp)
  chmod 600 "$config"
  esc() { sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' <<<"$1"; }
  [ -n "$user" ] && printf 'user = "%s:%s"\n' "$(esc "$user")" "$(esc "$pass")" >"$config"
  # shellcheck disable=SC2086 # $url may carry --ssl-reqd
  curl -sS --max-time 60 -K "$config" --url $url --mail-from "$addr" --mail-rcpt "$to" -T - <<<"$message" >/dev/null
  local status=$?
  rm -f "$config"
  [ $status -eq 0 ] || logger -t pdf-nova-watchdog "mail failed (curl $status): $subject"
  return $status
}

# ---------------------------------------------------------------------------------------------- run

# State per check: "<consecutive failures> <time of last mail, 0 = none>".
run_check() {
  local name=$1 label=$2 problem state fails mailed
  problem=$("check_$name")
  local ok=$?
  state=$(cat "$STATE_DIR/$name" 2>/dev/null || echo '0 0')
  read -r fails mailed <<<"$state"
  if [ $ok -eq 0 ]; then
    if [ "$mailed" != 0 ]; then
      send_mail "OK again: $label" "$label is working again (checked $(date -d "@$NOW" '+%Y-%m-%d %H:%M %Z'))." || true
    fi
    echo '0 0' >"$STATE_DIR/$name"
    return
  fi
  fails=$((fails + 1))
  if [ "$fails" -ge 2 ] && { [ "$mailed" = 0 ] || [ $((NOW - mailed)) -ge $REMIND_SECONDS ]; }; then
    local first=''
    [ "$mailed" = 0 ] || first=' (still failing, daily reminder)'
    send_mail "PROBLEM: $label$first" "$problem"$'\n\n'"First seen about $((fails * 5)) minutes ago." && mailed=$NOW
  fi
  echo "$fails $mailed" >"$STATE_DIR/$name"
  logger -t pdf-nova-watchdog "$label: $problem" 2>/dev/null || true
}

if [ "${1:-}" = test-mail ]; then
  send_mail 'Test alert' "This is a test of the PDF NOVA watchdog. If you can read it, alerts reach you."
  exit $?
fi

run_check site 'Website pdf-nova.com'
run_check app 'App container'
run_check conversion 'Conversion server'
run_check disk 'Server disk space'
run_check memory 'Server memory'
run_check web 'Web server capacity'
run_check backups 'Backups'
run_check failures 'PDF tools'
run_check billing 'Payments (Stripe)'
run_check malliq 'MALLIQ notifications'
exit 0
