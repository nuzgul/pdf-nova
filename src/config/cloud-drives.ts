/**
 * Cloud drives (docs/CLOUD_DRIVES.md): the environment variables that turn each drive on, and the exact origins
 * its official SDK and API need in the Content-Security-Policy. Plain data so next.config.ts can use it; server
 * code reads the values through src/lib/env.ts. Client code may import the types only.
 */
const DRIVE_ENV = {
  google: ['GOOGLE_DRIVE_CLIENT_ID', 'GOOGLE_PICKER_API_KEY', 'GOOGLE_CLOUD_PROJECT_NUMBER'],
  dropbox: ['DROPBOX_APP_KEY'],
  microsoft: ['MICROSOFT_DRIVE_CLIENT_ID'],
} as const;

export type DriveId = keyof typeof DRIVE_ENV;

/** Display and button order. */
export const DRIVE_IDS = ['google', 'dropbox', 'microsoft'] as const satisfies readonly DriveId[];

/** Public identifiers handed to the browser (they are public by design; no secrets exist in this flow). */
export interface CloudDriveConfig {
  google?: { clientId: string; apiKey: string; projectNumber: string };
  dropbox?: { appKey: string };
  microsoft?: { clientId: string };
}

/** Drives whose variables are all set. */
export function configuredDrives(env: Record<string, string | undefined>): DriveId[] {
  return DRIVE_IDS.filter((id) => DRIVE_ENV[id].every((name) => env[name]?.trim()));
}

type Directive = 'script-src' | 'style-src' | 'frame-src' | 'connect-src' | 'form-action';

/**
 * CSP additions per drive. Google and Dropbox were checked by loading their scripts and recording every request
 * (2026-10-15); the Google Identity Services entries are Google's documented list. Microsoft download/upload
 * URLs are pre-authenticated links on the drive's own hosts (SharePoint for work/school, 1drv /
 * microsoftpersonalcontent for personal accounts) — check the browser console on the first real use.
 */
const DRIVE_CSP: Record<DriveId, Partial<Record<Directive, string[]>>> = {
  google: {
    // Identity Services token client + the gapi loader that fetches the Picker (apis.google.com/_/scs/...).
    'script-src': ['https://accounts.google.com/gsi/client', 'https://apis.google.com'],
    'style-src': ['https://accounts.google.com/gsi/style'],
    // The Picker is an iframe on docs.google.com.
    'frame-src': ['https://accounts.google.com/gsi/', 'https://docs.google.com'],
    // Drive API (download, upload) and token revocation.
    'connect-src': [
      'https://accounts.google.com/gsi/',
      'https://www.googleapis.com',
      'https://oauth2.googleapis.com',
    ],
  },
  dropbox: {
    // The Chooser opens dropbox.com in a pop-up window, which CSP does not govern.
    'script-src': ['https://www.dropbox.com/static/api/2/dropins.js'],
    // Chooser direct links (CORS-enabled), OAuth token + revoke, uploads.
    'connect-src': [
      'https://dl.dropboxusercontent.com',
      'https://*.dl.dropboxusercontent.com',
      'https://api.dropboxapi.com',
      'https://content.dropboxapi.com',
    ],
  },
  microsoft: {
    // OneDrive File Picker v8, embedded in an iframe and opened with a form POST (personal / work-school).
    'frame-src': ['https://onedrive.live.com', 'https://*.sharepoint.com'],
    'form-action': ['https://onedrive.live.com', 'https://*.sharepoint.com'],
    'connect-src': [
      'https://login.microsoftonline.com',
      'https://graph.microsoft.com',
      'https://*.sharepoint.com',
      'https://api.onedrive.com',
      'https://*.1drv.com',
      'https://*.microsoftpersonalcontent.com',
    ],
  },
};

/** CSP sources to add for these drives, per directive. */
export function driveCspSources(drives: readonly DriveId[]): Partial<Record<Directive, string[]>> {
  const out: Partial<Record<Directive, string[]>> = {};
  for (const id of drives)
    for (const [directive, sources] of Object.entries(DRIVE_CSP[id]) as [Directive, string[]][])
      out[directive] = [...new Set([...(out[directive] ?? []), ...sources])];
  return out;
}

/**
 * Google's token client and the Dropbox Chooser talk to the pop-up they open through `window.opener`, which
 * `Cross-Origin-Opener-Policy: same-origin` cuts. `same-origin-allow-popups` keeps that link for pop-ups this site
 * opens and still isolates the site from pages that open it. Microsoft sign-in uses a BroadcastChannel instead.
 */
export function needsPopupOpener(drives: readonly DriveId[]): boolean {
  return drives.includes('google') || drives.includes('dropbox');
}
