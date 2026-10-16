# Cloud drives — Google Drive, Dropbox, OneDrive and SharePoint

Visitors can **open** files from their own cloud drive in any tool and **save** results back to it. Owner spec:
`docs/history/owner-requests.md` §7 (Connect, Browse, Import, Save/export, Disconnect; official OAuth; no secrets
in the browser).

**Live setup (2026-10-16):** the owner's apps exist and their public ids are in the server `.env`:
Google Cloud project "PDF NOVA" (`tribal-jigsaw-511809-d9`, number 1005572827857, account kamar.benarbia@gmail.com) —
one Web client "PDF NOVA web" used for both sign-in and Drive, Picker key "PDF NOVA Picker" (Picker API only, sites
pdf-nova.com/*, docs.google.com/*, localhost:3000/*), consent screen in production with openid/email/profile/drive.file;
Dropbox app "PDF NOVA web" (key `bp3wql0r7435w8d`, App folder → saves go to `Apps/PDF NOVA web`, Development status:
apply for production after 50 users); Microsoft Entra app "PDF NOVA" (nazgoulmt@outlook.fr, client id
`b372e663-ff70-4ed1-b927-f7913c4365d6`, used for both sign-in and OneDrive, SPA redirect drive-auth.html). Microsoft
work/school accounts: Entra says users cannot consent to new multitenant apps without a **verified publisher** (owner
TODO: Microsoft AI Cloud Partner Program id + publisher domain pdf-nova.com); personal accounts work.
Dropbox's site loops on "session expired" in the owner's Chrome; the Claude app's built-in browser works.

**Status (2026-10-15):** built and tested against stubbed providers (unit tests + a Playwright test that replays
each provider's documented protocol). **Not yet tried with real Google, Dropbox or Microsoft accounts**, because
the site has no keys yet. Until the owner adds them (below), no drive button is shown anywhere.

## What visitors see

| Where                       | What                                                                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Every tool's "Choose files" | "Or open from: Google Drive · Dropbox · OneDrive". The picked file goes through the same type and size checks as a file from the device. |
| Every result card           | "Save to: Google Drive · Dropbox · OneDrive" (saves every file on the card).                                                             |
| `/account` → Cloud drives   | Each configured drive with Connect / Disconnect for this tab. "No cloud drive is set up on this site yet" when none is configured.       |

Only drives whose keys are set appear. Nothing is shown for an unconfigured drive. Drives are a **Free** feature
(`cloud.drives` in `src/lib/entitlements/plans.ts`). Files go straight between the browser and the visitor's own
drive, so they cost the server nothing. This is separate from "PDF NOVA cloud storage", which is not built.

## Privacy and security design

- **Browser ↔ drive only.** Files download from the drive into the open tab and upload from the tab to the drive.
  Nothing about the files (names, contents) and no token is sent to PDF NOVA's server or logged. The e2e test
  checks that a full import → merge → save run makes no POST/PUT to our server.
- **Tokens in memory only** (`src/lib/cloud-drives/session.ts`): never in localStorage, cookies or the account
  database. Reloading or closing the tab forgets them. **Disconnect** revokes the Google token
  (`oauth2.googleapis.com/revoke`) and the Dropbox token (`/2/auth/token/revoke`). Microsoft has no revoke call for
  browser apps: the tokens are dropped, and the visitor can remove the app at
  https://account.live.com/consent/Manage (personal) or https://myapps.microsoft.com (work/school).
- **No secrets anywhere.** Each drive needs only public identifiers (client id / app key / API key restricted to our
  site). Sign-in is the OAuth 2.0 code flow with PKCE (Dropbox, Microsoft) or Google's own token client: there is no
  client secret, so nothing secret can leak from the browser.
- **Least access.** Google uses `drive.file` (only files the visitor picks in the Google Picker or saves from
  PDF NOVA). Dropbox opening uses the Chooser (one link per chosen file, no sign-in); saving writes only into the
  app's own folder (`Apps/<app name>`) when the app is created with "App folder" access. Microsoft has no per-file
  permission, so it asks for `Files.ReadWrite.All` (needed to open SharePoint and shared files) plus SharePoint read
  access for the picker.
- **Lazy loading.** No provider code is in any page's initial JavaScript. The provider module and its official
  script load on the first click of that drive's button (`npm run check:bundles` checks this).
- **CSP.** `next.config.ts` adds only the origins of the configured drives (`src/config/cloud-drives.ts`):

  | Drive     | script-src                                          | frame-src                                     | connect-src                                                                                                                                | other                                               |
  | --------- | --------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------- |
  | Google    | `accounts.google.com/gsi/client`, `apis.google.com` | `accounts.google.com/gsi/`, `docs.google.com` | `accounts.google.com/gsi/`, `www.googleapis.com`, `oauth2.googleapis.com`                                                                  | style-src `accounts.google.com/gsi/style`           |
  | Dropbox   | `www.dropbox.com/static/api/2/dropins.js`           | —                                             | `dl.dropboxusercontent.com`, `*.dl.dropboxusercontent.com`, `api.dropboxapi.com`, `content.dropboxapi.com`                                 | —                                                   |
  | Microsoft | —                                                   | `onedrive.live.com`, `*.sharepoint.com`       | `login.microsoftonline.com`, `graph.microsoft.com`, `*.sharepoint.com`, `api.onedrive.com`, `*.1drv.com`, `*.microsoftpersonalcontent.com` | form-action `onedrive.live.com`, `*.sharepoint.com` |

  Google and Dropbox were checked by loading their real scripts and recording every request; the Google Identity
  Services entries are Google's documented list. The Microsoft download/upload hosts come from Microsoft's docs
  and examples: **check the browser console for "Refused to connect" on the first real OneDrive test.**

- **Opener policy.** With Google or Dropbox configured, `Cross-Origin-Opener-Policy` becomes
  `same-origin-allow-popups` (Google's documented requirement; the Dropbox Chooser also talks to its pop-up
  through `window.opener`). Pages that open PDF NOVA are still isolated. Without those drives it stays `same-origin`.
- **Sign-in landing page** `public/drive-auth.html`: the Dropbox and Microsoft sign-in windows return there; it
  passes the answer to the PDF NOVA tab over a same-origin `BroadcastChannel` (this works even when the provider's
  page cuts `window.opener`), removes the code from the address bar and closes. The tab only accepts the answer
  carrying the random `state` it sent; the code is useless without the PKCE verifier that never leaves the tab.

## How it works (code)

| File                                              | Role                                                                                                                                                                             |
| ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/config/cloud-drives.ts`                      | Env variable names per drive, `configuredDrives()`, CSP origins, opener-policy rule (plain data, used by `next.config.ts`).                                                      |
| `src/services/cloud-drives.ts`                    | `getCloudDriveConfig()` (server): public ids of configured drives, if `cloud.drives` is free. Read by `(workspace)/layout.tsx`.                                                  |
| `src/features/cloud-drives/*`                     | `CloudDrivesProvider` (context), `DriveImportButtons` (in `AddFilesZone`), `SaveToDrive` (in `ResultCard`), `ConnectedDrives` (account).                                         |
| `src/lib/cloud-drives/session.ts`                 | In-memory tokens, `DriveError`, `openAuthWindowIfNeeded` (sign-in windows must open inside the click).                                                                           |
| `src/lib/cloud-drives/http.ts`                    | Error mapping, size-checked downloads, script loader, PKCE pop-up flow, token requests.                                                                                          |
| `src/lib/cloud-drives/google.ts`                  | Google Identity Services token client → Google Picker → Drive API v3 download; multipart upload ≤ 5 MB, resumable above.                                                         |
| `src/lib/cloud-drives/dropbox.ts`                 | Chooser (direct links, CORS) → download; PKCE token → `/2/files/upload` ≤ 150 MB, upload session in 64 MB chunks above.                                                          |
| `src/lib/cloud-drives/microsoft.ts`               | PKCE sign-in (`common`, `.default` consent) → File Picker v8 in a dialog (iframe + MessageChannel) → Graph download; Graph upload ≤ 4 MB, upload session in 10 MiB chunks above. |
| `src/i18n/messages/<locale>/workspaces/drives.ts` | All texts, 6 languages (`drives` namespace, sent with tool pages and the account page when a drive is configured).                                                               |

- Size limit for imports: the same as for local files (`siteConfig.localMaxFileMb`, 500 MB). A file over the limit
  is refused from the provider's metadata **before** it downloads.
- Cancel: every running import/save shows Cancel (aborts the requests and closes the picker or sign-in window).
- Personal Microsoft accounts use the consumer picker (`onedrive.live.com/picker`, scope `OneDrive.ReadWrite`);
  work/school accounts use the picker on their OneDrive host (`https://<tenant>-my.sharepoint.com`, found through
  Graph `/me/drive`), which also lists their SharePoint libraries. Saving goes to the root of the user's OneDrive.
- Saving never overwrites: Google creates a new file, Dropbox and Microsoft rename on a clash ("name (1).pdf").

## Environment variables

All are **public** identifiers (they end up in the browser by design) and are read **at build time**: rebuild
after changing them (`compose.yml` passes them in `BUILD_SETTINGS`, so Docker rebuilds when they change).

| Variable                      | Where to find it                                                                                    | Drive appears when              |
| ----------------------------- | --------------------------------------------------------------------------------------------------- | ------------------------------- |
| `GOOGLE_DRIVE_CLIENT_ID`      | Google Cloud → Google Auth Platform → Clients → your Web client → Client ID                         | all three Google values are set |
| `GOOGLE_PICKER_API_KEY`       | Google Cloud → APIs & Services → Credentials → API key                                              |                                 |
| `GOOGLE_CLOUD_PROJECT_NUMBER` | Google Cloud → project dashboard / IAM & Admin → Settings → Project **number** (digits, not the id) |                                 |
| `DROPBOX_APP_KEY`             | Dropbox App Console → your app → Settings → App key                                                 | set                             |
| `MICROSOFT_DRIVE_CLIENT_ID`   | Microsoft Entra → App registrations → your app → Application (client) ID                            | set                             |

These are different from `GOOGLE_CLIENT_ID` / `MICROSOFT_CLIENT_ID` (sign in to a PDF NOVA account). You may reuse
the same Google or Microsoft app for both, but separate apps keep the consent screens simpler.

## Owner setup, step by step

Use your real site address `https://pdf-nova.com` below. For a test on your own computer, also add
`http://localhost:3000` where it says so. After adding the values to the server's `.env`, rebuild and restart the
site (as for any build setting, see the deploy notes).

### 1. Google Drive

1. Open https://console.cloud.google.com and create a project (top bar → project picker → **New project**), for
   example "PDF NOVA". Select it.
2. **Turn on the two APIs:** menu → **APIs & Services → Library**. Search **Google Drive API** → **Enable**. Search
   **Google Picker API** → **Enable**.
3. **Consent screen:** menu → **Google Auth Platform** (older consoles: "OAuth consent screen").
   - **Branding:** app name "PDF NOVA", your support email, app home page `https://pdf-nova.com`, privacy policy
     `https://pdf-nova.com/privacy`, terms `https://pdf-nova.com/terms`, authorized domain `pdf-nova.com`.
   - **Audience:** User type **External**, then **Publish app** (status "In production"). While it says "Testing",
     only the test users you list can sign in.
   - **Data access:** **Add or remove scopes** → tick `.../auth/drive.file` ("See, edit, create and delete only the
     specific Google Drive files you use with this app") → **Update** → **Save**.
   - **Verification:** `drive.file` is a _non-sensitive_ scope, so no security review is needed. Google may still ask
     you to verify the brand (app name/logo and that you own `pdf-nova.com`, done through Google Search Console)
     before your app name and logo show on the consent screen. Follow the console's prompts if it asks.
4. **OAuth client:** **Google Auth Platform → Clients → Create client** → type **Web application**, name "PDF NOVA
   web". Under **Authorized JavaScript origins** add `https://pdf-nova.com` (and `http://localhost:3000` for local
   tests). No redirect URI is needed. **Create** and copy the **Client ID** → `GOOGLE_DRIVE_CLIENT_ID`.
5. **API key:** **APIs & Services → Credentials → Create credentials → API key**. Open it (**Edit API key**):
   - **Application restrictions → Websites:** add `https://pdf-nova.com/*` and `https://docs.google.com/*` (Google
     requires the second one for the Picker; add `http://localhost:3000/*` for local tests).
   - **API restrictions → Restrict key:** tick **Google Picker API** only. **Save**. Copy the key →
     `GOOGLE_PICKER_API_KEY`.
6. **Project number:** menu → **IAM & Admin → Settings** (or the project dashboard's "Project info" card). Copy the
   **Project number** (digits) → `GOOGLE_CLOUD_PROJECT_NUMBER`.

### 2. Dropbox

1. Open https://www.dropbox.com/developers/apps → **Create app**.
2. Choose **Scoped access**, then **App folder** (saved files go only to `Apps/<your app name>` in the visitor's
   Dropbox; opening files works for the whole Dropbox through the Chooser). Name it, for example "PDF NOVA" →
   **Create app**.
3. **Permissions** tab: tick **files.content.write** → **Submit**.
4. **Settings** tab:
   - Copy the **App key** → `DROPBOX_APP_KEY`. Do **not** use the App secret anywhere.
   - **OAuth 2 → Redirect URIs:** add `https://pdf-nova.com/drive-auth.html` (and
     `http://localhost:3000/drive-auth.html` for local tests).
   - **OAuth 2 → Allow public clients (Implicit Grant & PKCE):** **Allow**.
   - **Chooser / Saver / Embedder domains:** add `pdf-nova.com` (and `localhost` for local tests).
5. New apps are in **Development** status: up to 500 people can connect, and once 50 have connected Dropbox gives
   you two weeks to **Apply for production** (free, on the same page; they check the branding guidelines).

### 3. OneDrive and SharePoint (Microsoft Entra)

1. Open https://entra.microsoft.com (sign in with the Microsoft account that should own the app) → **Applications
   → App registrations → New registration**.
2. Name "PDF NOVA". **Supported account types:** "Accounts in any organizational directory (Any Microsoft Entra ID
   tenant - Multitenant) **and personal Microsoft accounts** (e.g. Skype, Xbox)".
   **Redirect URI:** platform **Single-page application (SPA)**, `https://pdf-nova.com/drive-auth.html` →
   **Register**. (SPA matters: it allows the browser sign-in without a secret.)
3. Copy **Application (client) ID** → `MICROSOFT_DRIVE_CLIENT_ID`. Do not create a client secret.
4. For local tests: **Authentication → Single-page application → Add URI** `http://localhost:3000/drive-auth.html`.
5. **API permissions → Add a permission:**
   - **Microsoft Graph → Delegated permissions:** `Files.ReadWrite.All`. Keep `User.Read`. (`openid`, `profile`,
     `offline_access` are added automatically at sign-in.)
   - **SharePoint → Delegated permissions:** `MyFiles.Read` and `AllSites.Read` (the work/school file picker
     needs them).
     None of these needs an administrator for personal accounts. Some companies only allow apps their admin approved:
     their admin can click **Grant admin consent** from the consent prompt.
6. **Branding & properties:** home page `https://pdf-nova.com`, terms `https://pdf-nova.com/terms`, privacy
   `https://pdf-nova.com/privacy`, and add a logo.
7. Recommended: **Publisher verification** (same page; needs a free Microsoft AI Cloud Partner Program id). Many
   companies block sign-in to unverified multitenant apps, and the consent screen shows "unverified" without it.

### 4. Turn it on and check it

1. Add the values to the server's `.env` (names above) and rebuild + restart the site.
2. Open `https://pdf-nova.com/merge-pdf` in a normal browser window:
   - Click **Google Drive**, sign in, pick a PDF → it appears in the list. Merge, then **Save to → Google Drive** →
     "Saved to Google Drive as merged.pdf" with an **Open in Google Drive** link.
   - Same with **Dropbox** (the file is saved in `Apps/PDF NOVA`) and **OneDrive** (a personal account, then a
     work/school account if you have one; check that SharePoint libraries show in the picker).
3. Open the browser console (F12) during these steps: there must be no "Refused to …" (Content-Security-Policy)
   message. If there is one, the blocked address must be added in `src/config/cloud-drives.ts`.
4. Sign in to your account → **Account → Cloud drives** → Connect and Disconnect each drive.

## Tests

- Unit: `src/lib/cloud-drives/cloud-drives.test.ts` (configuration and CSP, error mapping, size checks, PKCE
  state/challenge, Google multipart/resumable, Dropbox header escaping and upload sessions, Microsoft refresh tokens
  and upload sessions).
- E2e: `tests/e2e/cloud-drives.spec.ts`.
  - Default build: drive buttons hidden, CSP and opener policy unchanged, account card says "not set up".
  - Drives build (fake public ids; the provider scripts and APIs are stubbed with `page.route`):
    ```powershell
    $env:GOOGLE_DRIVE_CLIENT_ID='e2e-client.apps.googleusercontent.com'; $env:GOOGLE_PICKER_API_KEY='e2e-picker-key'
    $env:GOOGLE_CLOUD_PROJECT_NUMBER='123456789012'; $env:DROPBOX_APP_KEY='e2edropboxkey'
    $env:MICROSOFT_DRIVE_CLIENT_ID='00000000-0000-4000-8000-000000000e2e'
    npm run build; npx playwright test cloud-drives --project=desktop
    ```
    It opens a PDF from each drive into Merge, merges, saves the result to each drive (checking the uploaded bytes
    and auth headers), refuses an oversized file before download, and connects/disconnects on the account page.
- Not covered: real provider accounts, consent screens, token expiry after an hour (Google/Dropbox sign in again
  on the next action; Microsoft renews silently for 24 h).

## Limits

- Connections last for the tab only (by design: no tokens stored). After a reload, the first drive action asks the
  provider again (usually one click, no password).
- Microsoft: the picker opens inside the page; saving goes to the OneDrive root (no folder choice yet). Google and
  Dropbox save to the Drive root / the app folder.
- Google Docs/Sheets files are not offered (the Picker is filtered to the tool's file types).
- Result cards that are not the shared `ResultCard` (AI answers, Compare report, Extract images, PDF to CSV/Text,
  Read aloud, Translate, Form builder) do not have "Save to" yet; they still download.
- The drive buttons make the empty tool screens a little taller (measured in the drives build at 375 px: +18 px
  for most tools, +108 px for Merge, which has two pickers). Layout shift stays under the 0.02 test limit, but
  after enabling drives re-measure the loading-placeholder heights (`WORKSPACE_HEIGHTS`, see `docs/I18N.md`
  "Loading placeholder").
- The Android app has its own drive integration; this document is about the website.
