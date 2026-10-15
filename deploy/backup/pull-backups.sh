#!/bin/bash
# Off-site copy: pulls new PDF NOVA backups (made on the VPS by pdf-nova-backup.sh) to the owner's PC.
# Installed as "E:\BACKUP WEBSITES\WEB PDF NOVA\pull-backups.sh", run daily by the Windows task "PDF NOVA backup pull".
# Archives already here are skipped and nothing here is deleted, so this folder keeps the full history.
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
