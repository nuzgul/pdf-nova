# Puts the Stripe secret key from YOUR clipboard into the server .env (docs/BILLING.md step 3).
# The key is never shown on screen, never typed into chat and never written to a local file.
# Usage (Windows PowerShell 5.1), after clicking "Copy" on the key in the Stripe dashboard:
#   powershell -NoProfile -ExecutionPolicy Bypass -File C:\claude\pdf-nova\scripts\owner\set-stripe-key.ps1
$value = (Get-Clipboard -Raw)
if ($null -eq $value) { $value = '' }
$value = $value.Trim()
if ($value -notmatch '^(sk|rk)_(test|live)_[A-Za-z0-9]{20,}$') {
  Write-Host 'The clipboard does not contain a Stripe secret key (sk_test_... or sk_live_...). Nothing was changed.'
  exit 1
}
$mode = if ($value -match '_live_') { 'LIVE' } else { 'TEST' }
$ssh = 'C:\Program Files\Git\usr\bin\ssh.exe'
# Remote side: back up .env, read the key from stdin (letters, digits and _ only), replace the line, print its length.
# echo, not printf '%s\n': Git's ssh.exe collapses the backslash, so the line ended in a stray "n" (2026-10-18).
$remote = 'cd /var/www/pdf-nova && sudo cp -p .env /home/debian/env-before-stripe-key-$(date +%Y%m%d-%H%M%S).bak && v=$(tr -cd A-Za-z0-9_) && sudo sed -i /^STRIPE_SECRET_KEY=/d .env && echo STRIPE_SECRET_KEY=$v | sudo tee -a .env >/dev/null && echo Saved a key of ${#v} characters.'
$value | & $ssh -i "$HOME\.ssh\saber_vps" debian@vps-f0163614.vps.ovh.net $remote
Write-Host "Stripe $mode key sent to the server .env. Tell Claude it is done."
