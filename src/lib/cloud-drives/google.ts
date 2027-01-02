import type { CloudDriveConfig } from '@/config/cloud-drives';
import { downloadAll, driveFetch, loadScript, acceptFilter, type DriveModule } from './http';
import { DriveError, forgetSession, getSession, setSession } from './session';

/**
 * Google Drive: Google Identity Services token client (scope drive.file: only files the visitor picks here or
 * saves from here) + Google Picker for browsing, Drive API v3 for download and upload.
 * https://developers.google.com/workspace/drive/picker/guides/web-picker
 */
type Config = NonNullable<CloudDriveConfig['google']>;

const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const API = 'https://www.googleapis.com';
/** Google's limit for multipart uploads; larger files use a resumable upload session. */
const MULTIPART_MAX = 5 * 1024 * 1024;

interface TokenResponse {
  access_token?: string;
  expires_in?: number | string;
  scope?: string;
  error?: string;
}
interface PickerDoc {
  id: string;
  name: string;
  mimeType?: string;
  sizeBytes?: number | string;
}
/* eslint-disable @typescript-eslint/no-explicit-any -- Google's script globals have no published types here. */
const google = () => (window as any).google;
const gapi = () => (window as any).gapi;
/* eslint-enable @typescript-eslint/no-explicit-any */

async function accessToken(config: Config): Promise<string> {
  const known = getSession('google');
  if (known) return known.accessToken;
  await loadScript('https://accounts.google.com/gsi/client');
  return new Promise((resolve, reject) => {
    google()
      .accounts.oauth2.initTokenClient({
        client_id: config.clientId,
        scope: SCOPE,
        callback: (response: TokenResponse) => {
          if (!response.access_token || response.error)
            return reject(new DriveError(response.error === 'access_denied' ? 'denied' : 'auth'));
          // The consent screen lets people untick the Drive permission.
          if (
            !String(response.scope ?? '')
              .split(' ')
              .includes(SCOPE)
          )
            return reject(new DriveError('denied'));
          setSession('google', {
            accessToken: response.access_token,
            expiresAt: Date.now() + Number(response.expires_in ?? 3600) * 1000,
          });
          resolve(response.access_token);
        },
        error_callback: (error: { type?: string }) =>
          reject(new DriveError(error?.type === 'popup_failed_to_open' ? 'popupBlocked' : 'cancelled')),
      })
      .requestAccessToken();
  });
}

const drive: DriveModule<Config> = {
  async pick(config, { accept, multiple, maxBytes, locale, signal }) {
    const token = await accessToken(config);
    await loadScript('https://apis.google.com/js/api.js');
    await new Promise<void>((resolve, reject) =>
      gapi().load('picker', { callback: resolve, onerror: () => reject(new DriveError('network')) }),
    );
    const picker = google().picker;
    const docs = await new Promise<PickerDoc[]>((resolve) => {
      const { mimeTypes } = acceptFilter(accept);
      const view = new picker.DocsView(picker.ViewId.DOCS).setMode(picker.DocsViewMode.LIST);
      if (mimeTypes.length) view.setMimeTypes(mimeTypes.join(','));
      let builder = new picker.PickerBuilder()
        .addView(view)
        .setOAuthToken(token)
        .setDeveloperKey(config.apiKey)
        .setAppId(config.projectNumber)
        .setLocale(locale)
        .setCallback((data: Record<string, unknown>) => {
          const action = data[picker.Response.ACTION];
          if (action === picker.Action.PICKED)
            resolve((data[picker.Response.DOCUMENTS] as PickerDoc[]) ?? []);
          else if (action === picker.Action.CANCEL) resolve([]);
        });
      if (multiple) builder = builder.enableFeature(picker.Feature.MULTISELECT_ENABLED);
      const dialog = builder.build();
      signal?.addEventListener('abort', () => {
        dialog.dispose();
        resolve([]);
      });
      dialog.setVisible(true);
    });
    return downloadAll(
      docs.map((doc) => ({
        name: doc.name,
        size: Number(doc.sizeBytes ?? NaN),
        type: doc.mimeType,
        download: (abort) =>
          driveFetch('google', `${API}/drive/v3/files/${encodeURIComponent(doc.id)}?alt=media`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: abort,
          }),
      })),
      { maxBytes, signal },
    );
  },

  async save(config, blob, name, { signal }) {
    const token = await accessToken(config);
    const type = blob.type || 'application/octet-stream';
    const metadata = JSON.stringify({ name, mimeType: type });
    const fields = 'fields=id,name,webViewLink';
    let response: Response;
    if (blob.size <= MULTIPART_MAX) {
      const boundary = `pdfnova-${crypto.randomUUID()}`;
      const body = new Blob([
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n`,
        `--${boundary}\r\nContent-Type: ${type}\r\n\r\n`,
        blob,
        `\r\n--${boundary}--`,
      ]);
      response = await driveFetch('google', `${API}/upload/drive/v3/files?uploadType=multipart&${fields}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
        signal,
      });
    } else {
      const session = await driveFetch(
        'google',
        `${API}/upload/drive/v3/files?uploadType=resumable&${fields}`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json; charset=UTF-8',
            'X-Upload-Content-Type': type,
          },
          body: metadata,
          signal,
        },
      );
      const location = session.headers.get('Location');
      if (!location) throw new DriveError('failed');
      response = await driveFetch('google', location, { method: 'PUT', body: blob, signal });
    }
    const item = (await response.json()) as { name?: string; webViewLink?: string };
    return { name: item.name ?? name, url: item.webViewLink };
  },

  async connect(config) {
    await accessToken(config);
  },

  async disconnect() {
    const session = getSession('google');
    forgetSession('google');
    // Revoking the token removes PDF NOVA's access to the Drive account (the visitor can sign in again later).
    if (session)
      await fetch('https://oauth2.googleapis.com/revoke', {
        method: 'POST',
        body: new URLSearchParams({ token: session.accessToken }),
      }).catch(() => undefined);
  },
};

export default drive;
