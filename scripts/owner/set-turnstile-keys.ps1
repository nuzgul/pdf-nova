# Puts the Cloudflare Turnstile keys into the server .env (docs/SECURITY.md §10): the public site key below, and the
# secret key from YOUR clipboard. The secret is never shown on screen, never typed into chat and never written to a
# local file.
# Usage (Windows PowerShell 5.1), after clicking the "Secret key (Click to copy)" box in Cloudflare → Turnstile:
#   powershell -NoProfile -ExecutionPolicy Bypass -File C:\claude\pdf-nova\scripts\owner\set-turnstile-keys.ps1
# Widget "PDF NOVA" (hostname pdf-nova.com, Managed) in the hanoonlabs@gmail.com Cloudflare account, 2026-10-18.
$siteKey = '0x4AAAAAAFaTuKkqUwgHsR1Z'
$value = (Get-Clipboard -Raw)
if ($null -eq $value) { $value = '' }
$value = $value.Trim()
if ($value -notmatch '^0x4[A-Za-z0-9_-]{20,}$' -or $value -eq $siteKey) {
  Write-Host 'The clipboard does not contain the Turnstile SECRET key (0x4...). Click "Secret key (Click to copy)" first. Nothing was changed.'
  exit 1
}
$ssh = 'C:\Program Files\Git\usr\bin\ssh.exe'
# Remote side: back up .env, read the secret from stdin (letters, digits, _ and - only), replace both lines, print the
# secret's length. No quotes inside: PowerShell 5.1 strips them from native-command arguments.
$remote = "cd /var/www/pdf-nova && sudo cp -p .env /home/debian/env-before-turnstile-`$(date +%Y%m%d-%H%M%S).bak && v=`$(tr -cd A-Za-z0-9_-) && sudo sed -i -e /^TURNSTILE_SECRET_KEY=/d -e /^TURNSTILE_SITE_KEY=/d .env && echo TURNSTILE_SITE_KEY=$siteKey | sudo tee -a .env >/dev/null && echo TURNSTILE_SECRET_KEY=`$v | sudo tee -a .env >/dev/null && echo Saved a secret of `${#v} characters."
$value | & $ssh -i "$HOME\.ssh\saber_vps" debian@vps-f0163614.vps.ovh.net $remote
Write-Host 'Turnstile keys sent to the server .env. Tell Claude it is done.'
