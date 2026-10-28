import type { CloudDriveConfig } from '@/config/cloud-drives';
import {
  acceptFilter,
  authorizeWithPkce,
  downloadAll,
  driveFetch,
  mimeFromName,
  tokenRequest,
  type ActionOptions,
  type DriveModule,
  type PickOptions,
} from './http';
import { DriveError, forgetSession, getSession, setSession, type DriveSession } from './session';

/**
 * OneDrive (personal, work or school) and SharePoint: Microsoft identity platform sign-in (OAuth code flow + PKCE
 * for single-page apps, refresh tokens live 24 h), the OneDrive File Picker v8 in an iframe for browsing (work and
 * school accounts also see their SharePoint libraries there), Microsoft Graph for download and upload.
 * https://learn.microsoft.com/onedrive/developer/controls/file-pickers/ ·
 * https://learn.microsoft.com/entra/identity-platform/v2-oauth2-auth-code-flow
 */
type Config = NonNullable<CloudDriveConfig['microsoft']>;

const LOGIN = 'https://login.microsoftonline.com';
const GRAPH = 'https://graph.microsoft.com/v1.0';
/** Static consent: one prompt covers every permission in the app registration (Graph + SharePoint). */
const GRAPH_SCOPE = 'https://graph.microsoft.com/.default';
const OIDC = 'openid profile offline_access';
/** Directory id of personal Microsoft accounts. */
const CONSUMER_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';
/** The personal-account picker's token scope (Microsoft's consumer sample). */
const CONSUMER_PICKER_SCOPE = 'OneDrive.ReadWrite';
/** Graph's simple upload is used up to 4 MB; above that an upload session in 10 MiB chunks (multiples of 320 KiB). */
const SIMPLE_MAX = 4 * 1024 * 1024;
export const CHUNK = 320 * 1024 * 32;

const PICKER_LOCALES: Record<string, string> = {
  en: 'en-us',
  fr: 'fr-fr',
  es: 'es-es',
  de: 'de-de',
  it: 'it-it',
  ar: 'ar-sa',
};

interface TokenAnswer {
  access_token: string;
  expires_in?: number;
  refresh_token?: string;
  id_token?: string;
}
interface PickedItem {
  id: string;
  parentReference: { driveId: string };
}
interface DriveItem {
  name: string;
  size?: number;
  webUrl?: string;
  file?: { mimeType?: string };
  '@microsoft.graph.downloadUrl'?: string;
}

/** The account's directory from the ID token (read only to choose the endpoints; never trusted for access). */
export function tenantOf(idToken: string | undefined): string {
  try {
    const payload = idToken!.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const tid = (JSON.parse(atob(payload)) as { tid?: string }).tid;
    return tid === CONSUMER_TENANT ? 'consumers' : (tid ?? 'common');
  } catch {
    return 'common';
  }
}

const expiry = (seconds = 3600) => Date.now() + seconds * 1000;

async function signIn(config: Config, { authWindow, signal }: ActionOptions): Promise<DriveSession> {
  const known = getSession('microsoft');
  if (known) return known;
  const { code, verifier, redirectUri } = await authorizeWithPkce(
    authWindow,
    `${LOGIN}/common/oauth2/v2.0/authorize`,
    {
      client_id: config.clientId,
      scope: `${GRAPH_SCOPE} ${OIDC}`,
      response_mode: 'query',
      prompt: 'select_account',
    },
    signal,
  );
  const token = await tokenRequest<TokenAnswer>(
    'microsoft',
    `${LOGIN}/common/oauth2/v2.0/token`,
    {
      client_id: config.clientId,
      grant_type: 'authorization_code',
      scope: `${GRAPH_SCOPE} ${OIDC}`,
      code,
      redirect_uri: redirectUri,
      code_verifier: verifier,
    },
    signal,
  );
  const session: DriveSession = {
    accessToken: token.access_token,
    expiresAt: expiry(token.expires_in),
    refreshToken: token.refresh_token,
    tenant: tenantOf(token.id_token),
    scoped: new Map(),
  };
  setSession('microsoft', session);
  return session;
}

/** Access token for Graph, the user's SharePoint, or the personal picker — renewed silently with the refresh token. */
export async function tokenFor(config: Config, scope: string, signal?: AbortSignal): Promise<string> {
  const session = getSession('microsoft');
  if (!session) throw new DriveError('auth');
  const fresh = (t: { expiresAt: number } | undefined) => t && t.expiresAt - 60_000 > Date.now();
  if (scope === GRAPH_SCOPE && fresh(session)) return session.accessToken;
  const cached = session.scoped?.get(scope);
  if (cached && fresh(cached)) return cached.accessToken;
  if (!session.refreshToken) {
    forgetSession('microsoft');
    throw new DriveError('auth');
  }
  const token = await tokenRequest<TokenAnswer>(
    'microsoft',
    `${LOGIN}/${session.tenant ?? 'common'}/oauth2/v2.0/token`,
    { client_id: config.clientId, grant_type: 'refresh_token', refresh_token: session.refreshToken, scope },
    signal,
  );
  if (token.refresh_token) session.refreshToken = token.refresh_token;
  if (scope === GRAPH_SCOPE) {
    session.accessToken = token.access_token;
    session.expiresAt = expiry(token.expires_in);
  } else session.scoped?.set(scope, { accessToken: token.access_token, expiresAt: expiry(token.expires_in) });
  return token.access_token;
}

async function graph<T>(config: Config, path: string, init: RequestInit = {}): Promise<T> {
  const token = await tokenFor(config, GRAPH_SCOPE, init.signal ?? undefined);
  const response = await driveFetch('microsoft', `${GRAPH}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...init.headers },
  });
  return (await response.json()) as T;
}

/**
 * Hosts the File Picker v8 in a modal dialog (iframe + form POST carrying the first token) and answers its
 * commands over the MessageChannel it opens: `authenticate` (tokens), `pick` and `close`.
 */
function runPicker(
  baseUrl: string,
  token: (resource: string) => Promise<string>,
  { accept, multiple, locale, labels, signal }: PickOptions,
): Promise<PickedItem[]> {
  return new Promise((resolve, reject) => {
    const channelId = crypto.randomUUID();
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-label', labels.dialog);
    dialog.className =
      'm-auto h-[min(680px,92vh)] w-[min(1080px,96vw)] overflow-hidden rounded-2xl bg-surface-container-lowest p-0 shadow-xl backdrop:bg-inverse-surface/50';
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = labels.close;
    close.className =
      'absolute end-2 top-2 z-10 rounded-lg bg-surface-container-high px-3 py-1.5 text-label-md font-semibold text-on-surface';
    const frame = document.createElement('iframe');
    frame.name = `pdfnova-picker-${channelId}`;
    frame.title = labels.dialog;
    frame.className = 'h-full w-full border-0';
    dialog.append(frame, close);
    document.body.append(dialog);
    dialog.showModal();

    let port: MessagePort | undefined;
    function finish(result: PickedItem[] | Error) {
      window.removeEventListener('message', onMessage);
      port?.close();
      dialog.close();
      dialog.remove();
      if (result instanceof Error) reject(result);
      else resolve(result);
    }
    close.onclick = () => finish([]);
    dialog.addEventListener('cancel', () => finish([]));
    signal?.addEventListener('abort', () => finish([]));

    async function onCommand(event: MessageEvent) {
      const message = event.data as { type?: string; id?: string; data?: Record<string, unknown> };
      if (message?.type !== 'command' || !port) return;
      port.postMessage({ type: 'acknowledge', id: message.id });
      const command = message.data ?? {};
      const reply = (data: unknown) => port?.postMessage({ type: 'result', id: message.id, data });
      switch (command.command) {
        case 'authenticate':
          try {
            reply({ result: 'token', token: await token(String(command.resource ?? '')) });
          } catch {
            reply({ result: 'error', error: { code: 'unableToObtainToken', message: 'Sign-in needed' } });
          }
          break;
        case 'pick':
          reply({ result: 'success' });
          finish((command.items as PickedItem[]) ?? []);
          break;
        case 'close':
          finish([]);
          break;
        default:
          reply({ result: 'error', error: { code: 'unsupportedCommand', message: String(command.command) } });
      }
    }
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.contentWindow) return;
      const message = event.data as { type?: string; channelId?: string };
      if (message?.type === 'initialize' && message.channelId === channelId && event.ports[0]) {
        port = event.ports[0];
        port.onmessage = (e) => void onCommand(e);
        port.start();
        port.postMessage({ type: 'activate' });
      }
    }
    window.addEventListener('message', onMessage);

    const { extensions } = acceptFilter(accept);
    const options = {
      sdk: '8.0',
      entry: { oneDrive: { files: {} } },
      authentication: {},
      messaging: { origin: location.origin, channelId },
      typesAndSources: {
        mode: 'files',
        ...(extensions.length && { filters: extensions }),
        pivots: { oneDrive: true, recent: true, shared: true, sharedLibraries: true },
      },
      selection: { mode: multiple ? 'multiple' : 'single' },
    };
    const query = new URLSearchParams({
      filePicker: JSON.stringify(options),
      locale: PICKER_LOCALES[locale] ?? 'en-us',
    });
    token(baseUrl)
      .then((first) => {
        const form = document.createElement('form');
        form.method = 'POST';
        form.target = frame.name;
        form.action = `${baseUrl}/_layouts/15/FilePicker.aspx?${query}`;
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = 'access_token';
        input.value = first;
        form.append(input);
        document.body.append(form);
        form.submit();
        form.remove();
      })
      .catch((error: unknown) => finish(error instanceof Error ? error : new DriveError('auth')));
  });
}

const drive: DriveModule<Config> = {
  async pick(config, options) {
    const session = await signIn(config, options);
    const personal = session.tenant === 'consumers';
    // Work/school: the picker lives on the user's OneDrive host (https://<tenant>-my.sharepoint.com).
    const baseUrl = personal
      ? 'https://onedrive.live.com/picker'
      : new URL(
          (await graph<{ webUrl: string }>(config, '/me/drive?$select=webUrl', { signal: options.signal }))
            .webUrl,
        ).origin;
    const picked = await runPicker(
      baseUrl,
      (resource) =>
        tokenFor(
          config,
          personal ? CONSUMER_PICKER_SCOPE : `${new URL(resource || baseUrl).origin}/.default`,
          options.signal,
        ),
      options,
    );
    const items = await Promise.all(
      picked.map((item) =>
        graph<DriveItem>(
          config,
          `/drives/${encodeURIComponent(item.parentReference.driveId)}/items/${encodeURIComponent(item.id)}`,
          { signal: options.signal },
        ),
      ),
    );
    return downloadAll(
      items.map((item) => ({
        name: item.name,
        size: Number(item.size ?? NaN),
        type: item.file?.mimeType || mimeFromName(item.name),
        // Pre-authenticated, short-lived link: no Authorization header (Graph docs, "Downloading files in JavaScript").
        download: (abort) => {
          const url = item['@microsoft.graph.downloadUrl'];
          if (!url) throw new DriveError('failed');
          return driveFetch('microsoft', url, { signal: abort });
        },
      })),
      options,
    );
  },

  async save(config, blob, name, options) {
    await signIn(config, options);
    const { signal } = options;
    const path = `/me/drive/root:/${encodeURIComponent(name)}:`;
    let item: DriveItem | undefined;
    if (blob.size <= SIMPLE_MAX) {
      item = await graph<DriveItem>(config, `${path}/content?@microsoft.graph.conflictBehavior=rename`, {
        method: 'PUT',
        headers: { 'Content-Type': blob.type || 'application/octet-stream' },
        body: blob,
        signal,
      });
    } else {
      const { uploadUrl } = await graph<{ uploadUrl: string }>(config, `${path}/createUploadSession`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }),
        signal,
      });
      // The upload URL is pre-authenticated: sending the Authorization header would be refused.
      for (let start = 0; start < blob.size; start += CHUNK) {
        const end = Math.min(start + CHUNK, blob.size);
        const response = await driveFetch('microsoft', uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Range': `bytes ${start}-${end - 1}/${blob.size}` },
          body: blob.slice(start, end),
          signal,
        });
        if (end === blob.size) item = (await response.json()) as DriveItem;
      }
    }
    return { name: item?.name ?? name, url: item?.webUrl };
  },

  async connect(config, options) {
    await signIn(config, options);
  },

  async disconnect() {
    // Single-page apps have no token revocation endpoint: forgetting the tokens ends access from this tab; the
    // visitor removes the app's permission at https://account.live.com/consent/Manage or https://myapps.microsoft.com.
    forgetSession('microsoft');
  },
};

export default drive;
