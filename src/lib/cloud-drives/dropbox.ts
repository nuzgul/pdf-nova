import type { CloudDriveConfig } from '@/config/cloud-drives';
import {
  acceptFilter,
  authorizeWithPkce,
  downloadAll,
  driveFetch,
  loadScript,
  mimeFromName,
  tokenRequest,
  type ActionOptions,
  type DriveModule,
} from './http';
import { DriveError, forgetSession, getSession, setSession } from './session';

/**
 * Dropbox: the Chooser for opening files (no sign-in needed: it hands back a 4-hour direct link to each chosen
 * file), and OAuth code flow + PKCE with a short-lived token for saving through /2/files/upload (the Saver drop-in
 * only takes public URLs, not files made in the browser).
 * https://www.dropbox.com/developers/chooser · https://www.dropbox.com/developers/documentation/http/documentation
 */
type Config = NonNullable<CloudDriveConfig['dropbox']>;

const CONTENT = 'https://content.dropboxapi.com/2';
/** /files/upload takes up to 150 MB; larger files go through an upload session in chunks. */
const SINGLE_MAX = 150 * 1024 * 1024;
const CHUNK = 64 * 1024 * 1024;

interface ChooserFile {
  name: string;
  link: string;
  bytes: number;
}

/** Dropbox-API-Arg is an HTTP header: JSON with every non-ASCII character escaped (Dropbox docs, "Formats"). */
export function headerJson(value: unknown): string {
  return JSON.stringify(value).replace(
    /[\u007f-￿]/g,
    (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`,
  );
}

async function accessToken(config: Config, { authWindow, signal }: ActionOptions): Promise<string> {
  const known = getSession('dropbox');
  if (known) return known.accessToken;
  const { code, verifier, redirectUri } = await authorizeWithPkce(
    authWindow,
    'https://www.dropbox.com/oauth2/authorize',
    { client_id: config.appKey, token_access_type: 'online' },
    signal,
  );
  const token = await tokenRequest<{ access_token: string; expires_in?: number }>(
    'dropbox',
    'https://api.dropboxapi.com/oauth2/token',
    {
      code,
      grant_type: 'authorization_code',
      client_id: config.appKey,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    },
    signal,
  );
  setSession('dropbox', {
    accessToken: token.access_token,
    expiresAt: Date.now() + (token.expires_in ?? 14_400) * 1000,
  });
  return token.access_token;
}

const drive: DriveModule<Config> = {
  async pick(config, { accept, multiple, maxBytes, signal }) {
    await loadScript('https://www.dropbox.com/static/api/2/dropins.js', {
      id: 'dropboxjs',
      'data-app-key': config.appKey,
    });
    const { extensions } = acceptFilter(accept);
    const chosen = await new Promise<ChooserFile[]>((resolve, reject) => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Dropbox's script global.
        (window as any).Dropbox.choose({
          linkType: 'direct',
          multiselect: multiple,
          ...(extensions.length && { extensions }),
          sizeLimit: maxBytes,
          success: resolve,
          cancel: () => resolve([]),
        });
      } catch {
        // WindowFailedToOpenError: the pop-up was blocked.
        reject(new DriveError('popupBlocked'));
      }
    });
    return downloadAll(
      chosen.map((file) => ({
        name: file.name,
        size: file.bytes,
        type: mimeFromName(file.name),
        download: (abort) => driveFetch('dropbox', file.link, { signal: abort }),
      })),
      { maxBytes, signal },
    );
  },

  async save(config, blob, name, options) {
    const token = await accessToken(config, options);
    const call = async (endpoint: string, arg: unknown, body: Blob) =>
      (await driveFetch('dropbox', `${CONTENT}/${endpoint}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/octet-stream',
          'Dropbox-API-Arg': headerJson(arg),
        },
        body,
        signal: options.signal,
      }).then((response) => response.json())) as { name?: string; session_id?: string } | null;

    // "add" + autorename: never overwrites; a clash becomes "name (1).pdf". App-folder apps save in Apps/<app>.
    const commit = { path: `/${name}`, mode: 'add', autorename: true };
    let saved;
    if (blob.size <= SINGLE_MAX) saved = await call('files/upload', commit, blob);
    else {
      const start = await call('files/upload_session/start', { close: false }, blob.slice(0, CHUNK));
      const session_id = start?.session_id;
      if (!session_id) throw new DriveError('failed');
      let offset = CHUNK;
      for (; offset + CHUNK < blob.size; offset += CHUNK)
        await call(
          'files/upload_session/append_v2',
          { cursor: { session_id, offset }, close: false },
          blob.slice(offset, offset + CHUNK),
        );
      saved = await call(
        'files/upload_session/finish',
        { cursor: { session_id, offset }, commit },
        blob.slice(offset),
      );
    }
    return { name: saved?.name ?? name };
  },

  async connect(config, options) {
    await accessToken(config, options);
  },

  async disconnect() {
    const session = getSession('dropbox');
    forgetSession('dropbox');
    if (session)
      await fetch('https://api.dropboxapi.com/2/auth/token/revoke', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session.accessToken}` },
      }).catch(() => undefined);
  },
};

export default drive;
