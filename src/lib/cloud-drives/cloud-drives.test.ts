import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { configuredDrives, driveCspSources, needsPopupOpener } from '@/config/cloud-drives';
import { ACCEPT_IMAGES, ACCEPT_PDF } from '@/features/tools/registry/shared';
import dropbox, { headerJson } from './dropbox';
import google from './google';
import { acceptFilter, authorizeWithPkce, downloadAll, driveFetch, errorCode } from './http';
import microsoft, { CHUNK, tenantOf, tokenFor } from './microsoft';
import { DriveError, forgetSession, getSession, setSession } from './session';

const MB = 1024 * 1024;
const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });

/** A Blob stand-in with a large size, so chunking can be tested without allocating hundreds of MB. */
const bigBlob = (size: number) =>
  ({
    size,
    type: 'application/pdf',
    slice: (start: number, end?: number) => ({ start, end }),
  }) as unknown as Blob;

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('location', { origin: 'https://pdf-nova.com' });
});
afterEach(() => {
  vi.unstubAllGlobals();
  for (const id of ['google', 'dropbox', 'microsoft'] as const) forgetSession(id);
});

const session = (extra = {}) => ({ accessToken: 'token-1', expiresAt: Date.now() + 3_600_000, ...extra });

describe('configuration', () => {
  it('turns a drive on only when all of its variables are set', () => {
    expect(configuredDrives({})).toEqual([]);
    expect(configuredDrives({ GOOGLE_DRIVE_CLIENT_ID: 'id', GOOGLE_PICKER_API_KEY: 'key' })).toEqual([]);
    expect(
      configuredDrives({
        GOOGLE_DRIVE_CLIENT_ID: 'id',
        GOOGLE_PICKER_API_KEY: 'key',
        GOOGLE_CLOUD_PROJECT_NUMBER: '1',
        DROPBOX_APP_KEY: ' ',
        MICROSOFT_DRIVE_CLIENT_ID: 'ms',
      }),
    ).toEqual(['google', 'microsoft']);
  });

  it('adds only the configured drives’ origins to the CSP', () => {
    expect(driveCspSources([])).toEqual({});
    const dropboxOnly = driveCspSources(['dropbox']);
    expect(dropboxOnly['script-src']).toEqual(['https://www.dropbox.com/static/api/2/dropins.js']);
    expect(dropboxOnly['frame-src']).toBeUndefined();
    expect(JSON.stringify(dropboxOnly)).not.toContain('google');
    const all = driveCspSources(['google', 'dropbox', 'microsoft']);
    expect(all['frame-src']).toEqual([
      'https://accounts.google.com/gsi/',
      'https://docs.google.com',
      'https://onedrive.live.com',
      'https://*.sharepoint.com',
    ]);
    // De-duplicated across drives.
    expect(new Set(all['connect-src']).size).toBe(all['connect-src']!.length);
  });

  it('relaxes the opener policy only for the drives whose pickers need it', () => {
    expect(needsPopupOpener([])).toBe(false);
    expect(needsPopupOpener(['microsoft'])).toBe(false);
    expect(needsPopupOpener(['dropbox'])).toBe(true);
  });
});

describe('shared helpers', () => {
  it('maps provider errors', () => {
    expect(errorCode(401, '')).toBe('auth');
    expect(errorCode(400, '{"error":"invalid_grant"}')).toBe('auth');
    expect(errorCode(409, '{"error_summary":"path/insufficient_space/"}')).toBe('quota');
    expect(errorCode(403, '{"error":{"errors":[{"reason":"storageQuotaExceeded"}]}}')).toBe('quota');
    expect(errorCode(507, '')).toBe('quota');
    expect(errorCode(403, 'accessDenied')).toBe('denied');
    expect(errorCode(403, 'userRateLimitExceeded')).toBe('failed');
    expect(errorCode(500, '')).toBe('failed');
  });

  it('forgets the session on an authorization failure and reports network and cancelled requests', async () => {
    setSession('dropbox', session());
    fetchMock.mockResolvedValueOnce(new Response('expired_access_token', { status: 401 }));
    await expect(driveFetch('dropbox', 'https://api.dropboxapi.com/x')).rejects.toMatchObject({
      code: 'auth',
    });
    expect(getSession('dropbox')).toBeUndefined();

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(driveFetch('dropbox', 'https://x')).rejects.toMatchObject({ code: 'network' });

    const controller = new AbortController();
    controller.abort();
    fetchMock.mockRejectedValueOnce(new DOMException('aborted', 'AbortError'));
    await expect(driveFetch('dropbox', 'https://x', { signal: controller.signal })).rejects.toMatchObject({
      code: 'cancelled',
    });
  });

  it('turns accept lists into picker filters', () => {
    expect(acceptFilter(ACCEPT_PDF)).toEqual({ mimeTypes: ['application/pdf'], extensions: ['.pdf'] });
    const images = acceptFilter(ACCEPT_IMAGES);
    expect(images.extensions).toContain('.png');
    expect(images.mimeTypes).toContain('image/jpeg');
    expect(new Set(images.mimeTypes).size).toBe(images.mimeTypes.length);
    expect(acceptFilter('')).toEqual({ mimeTypes: [], extensions: [] });
  });

  it('refuses oversized files before downloading, and types the downloaded files', async () => {
    const download = vi.fn(async () => new Response(new Uint8Array(10)));
    await expect(
      downloadAll([{ name: 'big.pdf', size: 11, download }], { maxBytes: 10 }),
    ).rejects.toMatchObject({ code: 'tooLarge', fileName: 'big.pdf' });
    expect(download).not.toHaveBeenCalled();

    const files = await downloadAll([{ name: 'a.PDF', size: NaN, download }], { maxBytes: 10 });
    expect(files[0]).toBeInstanceOf(File);
    expect(files[0].name).toBe('a.PDF');
    expect(files[0].type).toBe('application/pdf');
    expect(files[0].size).toBe(10);

    // Size unknown up front: still refused once the bytes are in.
    await expect(
      downloadAll([{ name: 'x.pdf', size: NaN, download }], { maxBytes: 5 }),
    ).rejects.toBeInstanceOf(DriveError);
  });
});

describe('PKCE sign-in window', () => {
  it('fails with popupBlocked when the browser refused the window', async () => {
    await expect(
      authorizeWithPkce(null, 'https://www.dropbox.com/oauth2/authorize', {}),
    ).rejects.toMatchObject({
      code: 'popupBlocked',
    });
  });

  it('sends an S256 challenge and accepts only the answer with its own state', async () => {
    const win = { location: { href: '' }, closed: false, close: vi.fn() } as unknown as Window;
    const pending = authorizeWithPkce(win, 'https://www.dropbox.com/oauth2/authorize', { client_id: 'app' });
    await vi.waitFor(() => expect(win.location.href).not.toBe(''));
    const url = new URL(win.location.href);
    expect(url.searchParams.get('client_id')).toBe('app');
    expect(url.searchParams.get('response_type')).toBe('code');
    expect(url.searchParams.get('code_challenge_method')).toBe('S256');
    expect(url.searchParams.get('redirect_uri')).toBe('https://pdf-nova.com/drive-auth.html');

    const landing = new BroadcastChannel('pdfnova-drive-auth');
    landing.postMessage('?code=wrong&state=someone-else');
    landing.postMessage(`?code=abc&state=${url.searchParams.get('state')}`);
    const { code, verifier, redirectUri } = await pending;
    landing.close();
    expect(code).toBe('abc');
    expect(redirectUri).toBe('https://pdf-nova.com/drive-auth.html');
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
    const expected = Buffer.from(digest).toString('base64url');
    expect(url.searchParams.get('code_challenge')).toBe(expected);
  });

  it('reports a refusal as denied', async () => {
    const win = { location: { href: '' }, closed: false, close: vi.fn() } as unknown as Window;
    const pending = authorizeWithPkce(
      win,
      'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      {},
    );
    await vi.waitFor(() => expect(win.location.href).not.toBe(''));
    const state = new URL(win.location.href).searchParams.get('state');
    const landing = new BroadcastChannel('pdfnova-drive-auth');
    landing.postMessage(`?error=access_denied&state=${state}`);
    await expect(pending).rejects.toMatchObject({ code: 'denied' });
    landing.close();
  });
});

describe('Google Drive', () => {
  it('uploads small files in one multipart request', async () => {
    setSession('google', session());
    fetchMock.mockResolvedValueOnce(
      json({ id: '1', name: 'merged.pdf', webViewLink: 'https://drive.google.com/x' }),
    );
    const saved = await google.save(
      { clientId: 'c', apiKey: 'k', projectNumber: '1' },
      new Blob(['%PDF-1.7'], { type: 'application/pdf' }),
      'merged.pdf',
      {},
    );
    expect(saved).toEqual({ name: 'merged.pdf', url: 'https://drive.google.com/x' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    );
    expect(init.headers.Authorization).toBe('Bearer token-1');
    expect(init.headers['Content-Type']).toMatch(/^multipart\/related; boundary=/);
    const body = await (init.body as Blob).text();
    expect(body).toContain('{"name":"merged.pdf","mimeType":"application/pdf"}');
    expect(body).toContain('%PDF-1.7');
  });

  it('uses a resumable session above 5 MB', async () => {
    setSession('google', session());
    fetchMock
      .mockResolvedValueOnce(
        new Response(null, { headers: { Location: 'https://www.googleapis.com/upload/session-1' } }),
      )
      .mockResolvedValueOnce(json({ name: 'big.pdf' }));
    const blob = new Blob([new Uint8Array(6 * MB)], { type: 'application/pdf' });
    await google.save({ clientId: 'c', apiKey: 'k', projectNumber: '1' }, blob, 'big.pdf', {});
    expect(fetchMock.mock.calls[0][0]).toContain('uploadType=resumable');
    expect(fetchMock.mock.calls[0][1].headers['X-Upload-Content-Type']).toBe('application/pdf');
    expect(fetchMock.mock.calls[1][0]).toBe('https://www.googleapis.com/upload/session-1');
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: 'PUT', body: blob });
  });

  it('revokes the token on disconnect', async () => {
    setSession('google', session());
    fetchMock.mockResolvedValueOnce(new Response(null));
    await google.disconnect({ clientId: 'c', apiKey: 'k', projectNumber: '1' });
    expect(getSession('google')).toBeUndefined();
    expect(fetchMock.mock.calls[0][0]).toBe('https://oauth2.googleapis.com/revoke');
    expect(String(fetchMock.mock.calls[0][1].body)).toBe('token=token-1');
  });
});

describe('Dropbox', () => {
  it('escapes non-ASCII characters in Dropbox-API-Arg', () => {
    expect(headerJson({ path: '/résumé – 1.pdf' })).toBe('{"path":"/r\\u00e9sum\\u00e9 \\u2013 1.pdf"}');
  });

  it('uploads small files with files/upload, never overwriting', async () => {
    setSession('dropbox', session());
    fetchMock.mockResolvedValueOnce(json({ name: 'merged (1).pdf' }));
    const saved = await dropbox.save({ appKey: 'k' }, new Blob(['x']), 'merged.pdf', {});
    expect(saved.name).toBe('merged (1).pdf');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://content.dropboxapi.com/2/files/upload');
    expect(JSON.parse(init.headers['Dropbox-API-Arg'])).toEqual({
      path: '/merged.pdf',
      mode: 'add',
      autorename: true,
    });
  });

  it('uploads files above 150 MB through an upload session in 64 MB chunks', async () => {
    setSession('dropbox', session());
    fetchMock.mockImplementation(async (url: string) =>
      url.endsWith('/start')
        ? json({ session_id: 's1' })
        : url.endsWith('/finish')
          ? json({ name: 'big.pdf' })
          : json(null),
    );
    const size = 200 * MB;
    await dropbox.save({ appKey: 'k' }, bigBlob(size), 'big.pdf', {});
    const calls = fetchMock.mock.calls.map(([url, init]) => ({
      endpoint: String(url).split('/2/')[1],
      arg: JSON.parse(init.headers['Dropbox-API-Arg']),
      body: init.body,
    }));
    expect(calls.map((c) => c.endpoint)).toEqual([
      'files/upload_session/start',
      'files/upload_session/append_v2',
      'files/upload_session/append_v2',
      'files/upload_session/finish',
    ]);
    expect(calls[0].body).toEqual({ start: 0, end: 64 * MB });
    expect(calls[1].arg.cursor).toEqual({ session_id: 's1', offset: 64 * MB });
    expect(calls[1].body).toEqual({ start: 64 * MB, end: 128 * MB });
    expect(calls[2].arg.cursor).toEqual({ session_id: 's1', offset: 128 * MB });
    expect(calls[3].arg.cursor).toEqual({ session_id: 's1', offset: 192 * MB });
    expect(calls[3].arg.commit.path).toBe('/big.pdf');
    expect(calls[3].body).toEqual({ start: 192 * MB, end: undefined });
  });

  it('asks for sign-in first when not connected and the pop-up was blocked', async () => {
    await expect(
      dropbox.save({ appKey: 'k' }, new Blob(['x']), 'a.pdf', { authWindow: null }),
    ).rejects.toMatchObject({ code: 'popupBlocked' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('Microsoft OneDrive', () => {
  const config = { clientId: 'ms' };
  const jwt = (payload: object) => `x.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.y`;

  it('reads the account directory from the ID token', () => {
    expect(tenantOf(jwt({ tid: '9188040d-6c67-4c5b-b112-36a304b66dad' }))).toBe('consumers');
    expect(tenantOf(jwt({ tid: 'contoso-tenant' }))).toBe('contoso-tenant');
    expect(tenantOf(undefined)).toBe('common');
    expect(tenantOf('not-a-jwt')).toBe('common');
  });

  it('renews tokens for other resources with the refresh token and caches them', async () => {
    setSession('microsoft', session({ refreshToken: 'r1', tenant: 'contoso', scoped: new Map() }));
    fetchMock.mockResolvedValueOnce(
      json({ access_token: 'sp-token', expires_in: 3600, refresh_token: 'r2' }),
    );
    const scope = 'https://contoso-my.sharepoint.com/.default';
    expect(await tokenFor(config, scope)).toBe('sp-token');
    expect(await tokenFor(config, scope)).toBe('sp-token');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://login.microsoftonline.com/contoso/oauth2/v2.0/token');
    expect(Object.fromEntries(init.body as URLSearchParams)).toEqual({
      client_id: 'ms',
      grant_type: 'refresh_token',
      refresh_token: 'r1',
      scope,
    });
    expect(getSession('microsoft')?.refreshToken).toBe('r2');
  });

  it('uploads up to 4 MB in one PUT to Graph', async () => {
    setSession('microsoft', session({ refreshToken: 'r', tenant: 'consumers', scoped: new Map() }));
    fetchMock.mockResolvedValueOnce(json({ name: 'merged.pdf', webUrl: 'https://onedrive.live.com/x' }));
    const saved = await microsoft.save(
      config,
      new Blob(['x'], { type: 'application/pdf' }),
      'merged #1.pdf',
      {},
    );
    expect(saved).toEqual({ name: 'merged.pdf', url: 'https://onedrive.live.com/x' });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'https://graph.microsoft.com/v1.0/me/drive/root:/merged%20%231.pdf:/content?@microsoft.graph.conflictBehavior=rename',
    );
    expect(init.method).toBe('PUT');
    expect(init.headers.Authorization).toBe('Bearer token-1');
  });

  it('uploads larger files through an upload session in 320 KiB-aligned chunks without the token', async () => {
    setSession('microsoft', session({ refreshToken: 'r', tenant: 'consumers', scoped: new Map() }));
    const size = 25 * MB;
    fetchMock.mockImplementation(async (url: string, init: RequestInit) =>
      url.endsWith('/createUploadSession')
        ? json({ uploadUrl: 'https://api.onedrive.com/up/1' })
        : String((init.headers as Record<string, string>)['Content-Range']).endsWith(`-${size - 1}/${size}`)
          ? json({ name: 'big.pdf', webUrl: 'https://onedrive.live.com/big' }, { status: 201 })
          : new Response(null, { status: 202 }),
    );
    const saved = await microsoft.save(config, bigBlob(size), 'big.pdf', {});
    expect(saved.url).toBe('https://onedrive.live.com/big');
    expect(CHUNK % (320 * 1024)).toBe(0);
    const puts = fetchMock.mock.calls.slice(1);
    expect(puts.map(([, init]) => init.headers['Content-Range'])).toEqual([
      `bytes 0-${CHUNK - 1}/${size}`,
      `bytes ${CHUNK}-${2 * CHUNK - 1}/${size}`,
      `bytes ${2 * CHUNK}-${size - 1}/${size}`,
    ]);
    for (const [url, init] of puts) {
      expect(url).toBe('https://api.onedrive.com/up/1');
      expect(init.headers.Authorization).toBeUndefined();
    }
  });

  it('forgets the connection on disconnect', async () => {
    setSession('microsoft', session({ refreshToken: 'r' }));
    await microsoft.disconnect(config);
    expect(getSession('microsoft')).toBeUndefined();
  });
});
