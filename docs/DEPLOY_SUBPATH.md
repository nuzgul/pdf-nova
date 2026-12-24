# Deploy PDF NOVA in a folder of an existing website

Use this guide when the server already runs other websites, for example `https://mwt-services.fr/pdf-nova`.
Your web server (Apache or Nginx) keeps ports 80 and 443 and its HTTPS certificate. PDF NOVA runs in Docker
on `127.0.0.1` only, and the web server forwards one folder to it. Nothing else on the server changes.

For a server that hosts only PDF NOVA on its own domain, use [DEPLOY.md](./DEPLOY.md) instead.

## What runs

- `app`: the website (Next.js), published on `127.0.0.1:APP_PORT` only, so it can't be reached from outside.
- `gotenberg`: the converter for Word, Excel, PowerPoint and HTML → PDF, and PDF → PDF/A. It has no published
  port and no internet access. It can use up to 2 GB of RAM; its image is about 2.5 GB.

The build needs about 2 GB of free RAM. Add swap first if the server is small.

## 1. Check the server (read-only)

```bash
. /etc/os-release; echo "$PRETTY_NAME"; nproc; free -h; df -h / /var
docker --version; docker compose version
ss -ltn | awk 'NR>1{print $4}' | sort -u     # pick an APP_PORT that is NOT in this list
```

## 2. Put the code on the server

Use a folder outside the web root, so the web server can never serve the source code or `.env`:

```bash
sudo mkdir -p /var/www/pdf-nova && sudo chown "$USER": /var/www/pdf-nova
git clone --branch <branch> <repository> /var/www/pdf-nova   # or upload the files
cd /var/www/pdf-nova
cp deploy/subpath.env.example .env && chmod 600 .env
nano .env    # check NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_BASE_PATH and APP_PORT
```

## Accounts (sign-in) — optional

Accounts turn on when `.env` has `AUTH_SECRET` (`openssl rand -base64 48`). The database is a SQLite file on the
Docker volume `auth_data` (mounted at `/app/data`, created and migrated automatically at start; nothing else to run).
Add the Google/Microsoft/Apple/Facebook keys and the SMTP settings when you have them. Redirect URIs, backup and every
variable are in [ACCOUNTS.md](./ACCOUNTS.md). Back the volume up before and after the first real users sign up.

## 3. Build and start

```bash
docker compose -f compose.shared.yml config --quiet      # checks the files; prints nothing when they are fine
docker compose -f compose.shared.yml up -d --build
curl -s http://127.0.0.1:3107/pdf-nova/api/health          # use your APP_PORT and folder
```

The health answer must contain `"conversion": true`. Both containers restart by themselves after a reboot.

## 4. Forward the folder from the web server

The app expects the folder in the URL, so forward it **with** the folder (`…:3107/pdf-nova`, not `…:3107/`).
The per-IP rate limit reads the visitor's address from the last `X-Forwarded-For` entry. Apache adds it by
default and Nginx through `proxy_params`; without it, every visitor would share one limit.
Always back up the site's config file first and test before reloading. Reload, never restart.

### Apache

Needs `mod_proxy` and `mod_proxy_http` (`sudo a2enmod proxy proxy_http`). Add inside the site's
`<VirtualHost *:443>` block (and the `:80` block, if that one does not redirect to HTTPS):

```apache
# PDF NOVA (Docker, see /var/www/pdf-nova/docs/DEPLOY_SUBPATH.md)
ProxyPass        /pdf-nova http://127.0.0.1:3107/pdf-nova timeout=120
ProxyPassReverse /pdf-nova http://127.0.0.1:3107/pdf-nova
<Location "/pdf-nova">
    ProxyPreserveHost On
    LimitRequestBody 115343360
</Location>
```

```bash
sudo apache2ctl configtest && sudo systemctl reload apache2
```

### Nginx

```nginx
location = /pdf-nova { proxy_pass http://127.0.0.1:3107; include /etc/nginx/proxy_params; }
location /pdf-nova/ {
    proxy_pass http://127.0.0.1:3107;   # no URI part: the folder is passed on unchanged
    include /etc/nginx/proxy_params;    # Host and X-Forwarded-* headers
    client_max_body_size 110m;
    proxy_read_timeout 120s;
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## 5. Check

- `https://mwt-services.fr/pdf-nova` opens, and so does `https://mwt-services.fr/pdf-nova/api/health`.
- Word → PDF works in the browser.
- The rate limit answers: with the default of 6 per minute, the 7th quick request gets `429`
  (`for i in $(seq 7); do curl -s -o /dev/null -w '%{http_code} ' -X POST https://mwt-services.fr/pdf-nova/api/process/ocr; done`
  prints `503 503 503 503 503 503 429`). Your IP is then blocked from converting for up to a minute.
- The other websites on the server still open.

Search engines only read `robots.txt` at the domain root, which belongs to the main site. Add this line to
`https://mwt-services.fr/robots.txt`, or submit the sitemap in Google Search Console:

```
Sitemap: https://mwt-services.fr/pdf-nova/sitemap.xml
```

## Update

```bash
cd /var/www/pdf-nova && git pull     # or upload the new files
docker compose -f compose.shared.yml up -d --build
```

## Undo everything

1. Remove those lines (Apache) or the two `location` blocks (Nginx), test the config and reload the web server.
2. `cd /var/www/pdf-nova && docker compose -f compose.shared.yml down --rmi all`
3. Optionally delete `/var/www/pdf-nova`.
