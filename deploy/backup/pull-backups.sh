#!/bin/bash
# Off-site copy: pulls new PDF NOVA backups (made on the VPS by pdf-nova-backup.sh) to the owner's PC.
# Installed as "E:\BACKUP WEBSITES\WEB PDF NOVA\pull-backups.sh", run daily by the Windows task "PDF NOVA backup pull".
# Archives already here are skipped; older ones are deleted below (same counts as the VPS).
set -euo pipefail
dest='/e/BACKUP WEBSITES/WEB PDF NOVA'
vps=(ssh -i ~/.ssh/saber_vps -o BatchMode=yes -o ConnectTimeout=30 debian@vps-f0163614.vps.ovh.net)

for f in $("${vps[@]}" 'sudo sh -c "cd /root/backups/pdf-nova && ls */*.tgz"'); do
  [ -e "$dest/$f" ] && continue
  mkdir -p "$dest/$(dirname "$f")"
  "${vps[@]}" "sudo cat /root/backups/pdf-nova/$f" > "$dest/$f.part"
  gzip -t "$dest/$f.part"
  mv "$dest/$f.part" "$dest/$f"
  echo "$(date '+%F %T') pulled $f"
done

# Same retention as the VPS (owner rule): newest 7 daily, 3 weekly, 2 monthly. Counted here rather than mirrored from the VPS,
# so a lost or emptied VPS never empties this folder.
for kind_keep in daily:7 weekly:3 monthly:2; do
  ls -1 "$dest/${kind_keep%:*}"/pdf-nova-*.tgz 2>/dev/null | sort -r | tail -n +$((${kind_keep#*:} + 1)) |
    while read -r old; do rm -- "$old"; echo "$(date '+%F %T') deleted ${old#$dest/}"; done
done
