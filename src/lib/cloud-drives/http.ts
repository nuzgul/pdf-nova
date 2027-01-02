import type { DriveId } from '@/config/cloud-drives';
import { withBasePath } from '@/config/base-path';
import { DriveError, forgetSession, type DriveErrorCode } from './session';

/**
 * Shared by the provider modules (loaded on first use). Requests go straight from the browser to the provider;
 * nothing here logs or forwards file names, contents or tokens.
 */

export interface PickOptions {
  /** The file input's `accept` list (MIME types and .extensions). */
  accept: string;
  multiple: boolean;
  maxBytes: number;
  /** Page language, for the providers' own picker UI. */
  locale: string;
  /** Pre-opened sign-in window (see openAuthWindowIfNeeded). */
  authWindow?: Window | null;
  signal?: AbortSignal;
  /** Accessible names for the Microsoft picker dialog. */
  labels: { dialog: string; close: string };
}

export interface ActionOptions {
  authWindow?: Window | null;
  signal?: AbortSignal;
}

export interface SavedFile {
  name: string;
  /** Link to the file in the drive, when the provider returns one. */
  url?: string;
}

/** What every provider module exports (default export). */
export interface DriveModule<Config> {
  pick(config: Config, options: PickOptions): Promise<File[]>;
  save(config: Config, blob: Blob, name: string, options: ActionOptions): Promise<SavedFile>;
  connect(config: Config, options: ActionOptions): Promise<void>;
  disconnect(config: Config): Promise<void>;
}

/** Provider error response → what the visitor is told. */
export function errorCode(status: number, body: string): DriveErrorCode {
  if (status === 401 || /invalid_grant|interaction_required|consent_required|expired_access_token/.test(body))
    return 'auth';
  if (status === 507 || /storageQuotaExceeded|insufficient_space|quotaLimitReached|quotaLimit/i.test(body))
    return 'quota';
  if (status === 403 && !/rateLimit|userRateLimit/i.test(body)) return 'denied';
  return 'failed';
}

/** fetch with provider errors mapped to DriveError; an authorization failure forgets the drive's session. */
export async function driveFetch(drive: DriveId, url: string, init: RequestInit = {}): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new DriveError(init.signal?.aborted ? 'cancelled' : 'network');
  }
  if (response.ok) return response;
  const code = errorCode(response.status, await response.text().catch(() => ''));
  if (code === 'auth') forgetSession(drive);
  throw new DriveError(code);
}

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  html: 'text/html',
  htm: 'text/html',
};

export function mimeFromName(name: string): string {
  return MIME_BY_EXTENSION[name.split('.').pop()?.toLowerCase() ?? ''] ?? '';
}

/** `accept` → the MIME types and extensions the providers' pickers filter on. Empty lists = any file. */
export function acceptFilter(accept: string): { mimeTypes: string[]; extensions: string[] } {
  const items = accept
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  const extensions = items.filter((item) => item.startsWith('.'));
  const mimeTypes = [
    ...new Set([
      ...items.filter((item) => item.includes('/')),
      ...extensions.map((ext) => mimeFromName(ext)).filter(Boolean),
    ]),
  ];
  return { mimeTypes, extensions };
}

export interface RemoteFile {
  name: string;
  /** Bytes, from the provider's metadata (NaN when unknown). */
  size: number;
  type?: string;
  download: (signal?: AbortSignal) => Promise<Response>;
}

/** Downloads the picked files into memory, refusing any above the tool's size limit before fetching it. */
export async function downloadAll(
  files: RemoteFile[],
  { maxBytes, signal }: { maxBytes: number; signal?: AbortSignal },
): Promise<File[]> {
  const tooBig = files.find((file) => file.size > maxBytes);
  if (tooBig) throw new DriveError('tooLarge', tooBig.name);
  const out: File[] = [];
  for (const file of files) {
    const blob = await (await file.download(signal)).blob();
    if (blob.size > maxBytes) throw new DriveError('tooLarge', file.name);
    out.push(new File([blob], file.name, { type: file.type || mimeFromName(file.name) || blob.type }));
  }
  return out;
}

const scripts = new Map<string, Promise<void>>();

/** Loads a provider's official script once (on first use only; never part of the page's own bundles). */
export function loadScript(src: string, attributes: Record<string, string> = {}): Promise<void> {
  let loading = scripts.get(src);
  if (!loading) {
    loading = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
      script.onload = () => resolve();
      script.onerror = () => {
        scripts.delete(src);
        script.remove();
        reject(new DriveError('network'));
      };
      document.head.append(script);
    });
    scripts.set(src, loading);
  }
  return loading;
}

/** Channel the sign-in landing page (public/drive-auth.html) answers on. Same-origin tabs only. */
const AUTH_CHANNEL = 'pdfnova-drive-auth';

function randomString(bytes: number): string {
  return base64Url(crypto.getRandomValues(new Uint8Array(bytes)));
}

function base64Url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Where the providers send the visitor back after sign-in; register it with each provider. */
function authRedirectUri(): string {
  return `${location.origin}${withBasePath('/drive-auth.html')}`;
}

/**
 * OAuth 2.0 authorization code flow with PKCE (RFC 7636) in a pop-up: no client secret, the code is useless
 * without the verifier that never leaves this tab. Resolves with the code once the landing page reports back.
 * The answer travels over a BroadcastChannel because a provider's own opener policy can cut `window.opener`.
 */
export async function authorizeWithPkce(
  authWindow: Window | null | undefined,
  authorizeUrl: string,
  params: Record<string, string>,
  signal?: AbortSignal,
): Promise<{ code: string; verifier: string; redirectUri: string }> {
  if (!authWindow) throw new DriveError('popupBlocked');
  const verifier = randomString(48);
  const challenge = base64Url(
    new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))),
  );
  const state = randomString(24);
  const redirectUri = authRedirectUri();
  const url = new URL(authorizeUrl);
  for (const [key, value] of Object.entries({
    ...params,
    response_type: 'code',
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state,
  }))
    url.searchParams.set(key, value);

  const answer = new Promise<URLSearchParams>((resolve, reject) => {
    const channel = new BroadcastChannel(AUTH_CHANNEL);
    // Nobody finished signing in within 10 minutes (or the window was closed): give up quietly.
    const timer = setTimeout(() => done(new DriveError('cancelled')), 10 * 60_000);
    const onAbort = () => done(new DriveError('cancelled'));
    let graceTimer: ReturnType<typeof setTimeout> | undefined;
    // `closed` is readable even after the pop-up went cross-origin. After it closes, wait a moment so
    // an answer posted just before the close still wins.
    const poll = setInterval(() => {
      let closed = false;
      try {
        closed = authWindow!.closed;
      } catch {
        return;
      }
      if (closed && !graceTimer) graceTimer = setTimeout(() => done(new DriveError('cancelled')), 1000);
    }, 500);
    function done(result: URLSearchParams | DriveError) {
      clearTimeout(timer);
      clearTimeout(graceTimer);
      clearInterval(poll);
      channel.close();
      signal?.removeEventListener('abort', onAbort);
      if (result instanceof DriveError) {
        if (!authWindow!.closed) authWindow!.close();
        reject(result);
      } else resolve(result);
    }
    channel.onmessage = (event) => {
      const query = new URLSearchParams(String(event.data ?? '').replace(/^[?#]/, ''));
      if (query.get('state') === state) done(query);
    };
    signal?.addEventListener('abort', onAbort);
  });
  authWindow.location.href = url.toString();
  const query = await answer;
  const error = query.get('error');
  if (error) throw new DriveError(error === 'access_denied' ? 'denied' : 'auth');
  const code = query.get('code');
  if (!code) throw new DriveError('auth');
  return { code, verifier, redirectUri };
}

/** POST an OAuth token request (form-encoded, no secret) and read the JSON answer. */
export async function tokenRequest<T>(
  drive: DriveId,
  url: string,
  body: Record<string, string>,
  signal?: AbortSignal,
): Promise<T> {
  const response = await driveFetch(drive, url, { method: 'POST', body: new URLSearchParams(body), signal });
  return (await response.json()) as T;
}
