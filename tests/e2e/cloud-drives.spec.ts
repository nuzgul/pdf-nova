import { readFile } from 'node:fs/promises';
import { expect, test, type BrowserContext, type Page, type Route } from '@playwright/test';
import { makePdf, pageCountOf } from './fixtures';

/**
 * Cloud drives (docs/CLOUD_DRIVES.md). Two builds:
 * - default (no drive variables): the drive buttons are hidden and the CSP / opener policy stay tight;
 * - "drives" build with fake public ids (docs/CLOUD_DRIVES.md "Tests"): every provider's official script and API is
 *   replaced here with page.route stubs that follow the documented protocols, to prove import → tool → save.
 * Real provider accounts are not used; see the doc for the manual check with the owner's keys.
 */
const configured = Boolean(
  process.env.GOOGLE_DRIVE_CLIENT_ID && process.env.DROPBOX_APP_KEY && process.env.MICROSOFT_DRIVE_CLIENT_ID,
);
const CONSUMER_TENANT = '9188040d-6c67-4c5b-b112-36a304b66dad';
const PASSWORD = 'correct horse battery staple';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  'Access-Control-Allow-Headers':
    'Authorization, Content-Type, Content-Range, Dropbox-API-Arg, X-Upload-Content-Type',
  'Access-Control-Expose-Headers': 'Location',
};

/** Answer a cross-origin API call (and its preflight) like the real API would. */
async function api(
  route: Route,
  body: unknown,
  init: { contentType?: string; headers?: Record<string, string> } = {},
) {
  if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS_HEADERS });
  const binary = Buffer.isBuffer(body);
  return route.fulfill({
    status: 200,
    headers: { ...CORS_HEADERS, ...init.headers },
    contentType: init.contentType ?? (binary ? 'application/pdf' : 'application/json'),
    body: binary ? body : JSON.stringify(body),
  });
}

/** OAuth authorize endpoint: send the browser back to the redirect URI with a code and the same state. */
async function redirectWithCode(route: Route, code: string) {
  const url = new URL(route.request().url());
  const back = new URL(url.searchParams.get('redirect_uri')!);
  back.searchParams.set('code', code);
  back.searchParams.set('state', url.searchParams.get('state')!);
  await route.fulfill({ status: 302, headers: { Location: back.toString() } });
}

const jwt = (payload: object) => `e30.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.sig`;

interface Recorded {
  uploads: { drive: string; url: string; headers: Record<string, string>; body: Buffer }[];
  tokenRequests: { url: string; body: URLSearchParams }[];
  pickerForm?: string;
}

async function stubDrives(context: BrowserContext, pdfs: Record<string, Buffer>): Promise<Recorded> {
  const recorded: Recorded = { uploads: [], tokenRequests: [] };

  // --- Google: Identity Services token client + Picker (window globals), Drive API v3.
  await context.route('https://accounts.google.com/gsi/client', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.google = window.google || {};
        google.accounts = { oauth2: { initTokenClient: (cfg) => ({ requestAccessToken: () =>
          setTimeout(() => cfg.callback({ access_token: 'g-token', expires_in: 3599, scope: cfg.scope })) }) } };`,
    }),
  );
  await context.route('https://apis.google.com/js/api.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.gapi = { load: (name, options) => {
        window.google = window.google || {};
        function DocsView() { this.setMode = () => this; this.setMimeTypes = () => this; }
        function PickerBuilder() {
          const b = this;
          for (const m of ['addView', 'setOAuthToken', 'setDeveloperKey', 'setAppId', 'setLocale', 'enableFeature'])
            b[m] = () => b;
          b.setCallback = (cb) => { b.cb = cb; return b; };
          b.build = () => ({ dispose() {}, setVisible: () => setTimeout(() => b.cb({ action: 'picked',
            docs: [{ id: 'g1', name: 'from-google.pdf', mimeType: 'application/pdf', sizeBytes: ${pdfs.google.length} }] })) });
        }
        google.picker = { DocsView, PickerBuilder, ViewId: { DOCS: 'all' }, DocsViewMode: { LIST: 'list' },
          Feature: { MULTISELECT_ENABLED: 'multi' }, Response: { ACTION: 'action', DOCUMENTS: 'docs' },
          Action: { PICKED: 'picked', CANCEL: 'cancel' } };
        options.callback();
      } };`,
    }),
  );
  await context.route('https://www.googleapis.com/drive/v3/files/g1?alt=media', (route) =>
    api(route, pdfs.google),
  );
  await context.route('https://www.googleapis.com/upload/drive/v3/files?**', async (route) => {
    if (route.request().method() === 'POST')
      recorded.uploads.push({
        drive: 'google',
        url: route.request().url(),
        headers: route.request().headers(),
        body: route.request().postDataBuffer() ?? Buffer.alloc(0),
      });
    await api(route, {
      id: 'g-up',
      name: 'merged.pdf',
      webViewLink: 'https://drive.google.com/file/d/g-up/view',
    });
  });

  // --- Dropbox: Chooser drop-in (window.Dropbox), OAuth code + PKCE, /2/files/upload.
  await context.route('https://www.dropbox.com/static/api/2/dropins.js', (route) =>
    route.fulfill({
      contentType: 'text/javascript',
      body: `window.Dropbox = { choose: (o) => setTimeout(() => o.success([{ name: 'from-dropbox.pdf',
        link: 'https://dl.dropboxusercontent.com/e2e/from-dropbox.pdf', bytes: ${pdfs.dropbox.length} }])) };`,
    }),
  );
  await context.route('https://dl.dropboxusercontent.com/e2e/from-dropbox.pdf', (route) =>
    api(route, pdfs.dropbox),
  );
  await context.route('https://www.dropbox.com/oauth2/authorize?**', (route) =>
    redirectWithCode(route, 'd-code'),
  );
  await context.route('https://api.dropboxapi.com/oauth2/token', async (route) => {
    recorded.tokenRequests.push({
      url: route.request().url(),
      body: new URLSearchParams(route.request().postData()!),
    });
    await api(route, { access_token: 'd-token', expires_in: 14400, token_type: 'bearer' });
  });
  await context.route('https://content.dropboxapi.com/2/files/upload', async (route) => {
    if (route.request().method() === 'POST')
      recorded.uploads.push({
        drive: 'dropbox',
        url: route.request().url(),
        headers: route.request().headers(),
        body: route.request().postDataBuffer() ?? Buffer.alloc(0),
      });
    await api(route, { name: 'merged.pdf', path_display: '/merged.pdf' });
  });

  // --- Microsoft: identity platform (code + PKCE, refresh), File Picker v8 (iframe + MessageChannel), Graph.
  await context.route('https://login.microsoftonline.com/common/oauth2/v2.0/authorize?**', (route) =>
    redirectWithCode(route, 'm-code'),
  );
  await context.route('https://login.microsoftonline.com/*/oauth2/v2.0/token', async (route) => {
    if (route.request().method() === 'OPTIONS') return api(route, {});
    const body = new URLSearchParams(route.request().postData()!);
    recorded.tokenRequests.push({ url: route.request().url(), body });
    await api(
      route,
      body.get('grant_type') === 'authorization_code'
        ? {
            access_token: 'm-graph',
            refresh_token: 'm-refresh',
            expires_in: 3600,
            id_token: jwt({ tid: CONSUMER_TENANT }),
          }
        : { access_token: 'm-picker', refresh_token: 'm-refresh-2', expires_in: 3600 },
    );
  });
  await context.route('https://onedrive.live.com/picker/_layouts/15/FilePicker.aspx?**', async (route) => {
    recorded.pickerForm = route.request().postData() ?? '';
    await route.fulfill({
      contentType: 'text/html',
      body: `<!doctype html><title>Picker</title><script>
        const options = JSON.parse(new URLSearchParams(location.search).get('filePicker'));
        const channel = new MessageChannel();
        channel.port1.onmessage = (event) => {
          const m = event.data;
          if (m.type === 'activate')
            channel.port1.postMessage({ type: 'command', id: 'c1',
              data: { command: 'authenticate', resource: 'https://onedrive.live.com/picker', type: 'SharePoint' } });
          if (m.type === 'result' && m.id === 'c1' && m.data.result === 'token')
            channel.port1.postMessage({ type: 'command', id: 'c2', data: { command: 'pick',
              items: [{ id: 'm1', parentReference: { driveId: 'd1' }, '@sharePoint.endpoint': 'https://api.onedrive.com/v1.0' }] } });
        };
        channel.port1.start();
        window.parent.postMessage({ type: 'initialize', channelId: options.messaging.channelId },
          options.messaging.origin, [channel.port2]);
      </script>`,
    });
  });
  await context.route('https://graph.microsoft.com/v1.0/drives/d1/items/m1', (route) =>
    api(route, {
      name: 'from-onedrive.pdf',
      size: pdfs.microsoft.length,
      file: { mimeType: 'application/pdf' },
      '@microsoft.graph.downloadUrl': 'https://e2e.files.1drv.com/from-onedrive.pdf',
    }),
  );
  await context.route('https://e2e.files.1drv.com/from-onedrive.pdf', (route) => api(route, pdfs.microsoft));
  await context.route('https://graph.microsoft.com/v1.0/me/drive/root:/**', async (route) => {
    if (route.request().method() === 'PUT')
      recorded.uploads.push({
        drive: 'microsoft',
        url: route.request().url(),
        headers: route.request().headers(),
        body: route.request().postDataBuffer() ?? Buffer.alloc(0),
      });
    await api(route, { name: 'merged.pdf', webUrl: 'https://onedrive.live.com/?id=m-up' });
  });
  return recorded;
}

/** Requests that carry data to PDF NOVA's own server (there must be none for drive transfers). */
function watchOwnUploads(page: Page) {
  const own: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (
      url.host === new URL(page.url() || 'http://x').host &&
      ['POST', 'PUT'].includes(request.method()) &&
      !url.pathname.endsWith('/api/analytics') // no file data (analytics.spec.ts checks its body)
    )
      own.push(`${request.method()} ${url.pathname}`);
  });
  return own;
}

function watchConsole(page: Page) {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  return problems;
}

async function signUpAndSignIn(page: Page, email: string) {
  await page.goto('/sign-up');
  await page.getByLabel('Name').fill('Drive Tester');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account' }).click();
  await page.getByRole('link', { name: 'Go to sign in' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).not.toHaveURL(/sign-in/);
}

const uniqueEmail = () => `e2e-drives-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

test.describe('Cloud drives, not configured', () => {
  test.skip(configured, 'This build has cloud drives configured');

  test('no drive buttons, and the CSP and opener policy stay same-origin', async ({ page }) => {
    const response = await page.goto('/merge-pdf');
    const headers = response!.headers();
    expect(headers['cross-origin-opener-policy']).toBe('same-origin');
    expect(headers['content-security-policy'] ?? '').not.toMatch(/google|dropbox|microsoft|sharepoint/);
    const tool = page.getByRole('region', { name: 'Merge PDF tool' });
    await expect(tool.locator('input[type="file"]').first()).toBeAttached();
    await expect(tool.getByRole('button', { name: /Google Drive|Dropbox|OneDrive/ })).toHaveCount(0);
    await expect(tool.getByText('Or open from')).toHaveCount(0);
  });

  test('the account card says no drive is set up', async ({ page, request }) => {
    const health = await (await request.get('/api/health')).json();
    test.skip(!health.accounts?.configured || health.accounts.canSendEmail, 'Needs accounts without mail');
    await signUpAndSignIn(page, uniqueEmail());
    await page.goto('/account');
    const card = page.locator('#cloud-drives');
    await expect(card.getByText('No cloud drive is set up on this site yet.')).toBeVisible();
    await expect(card.getByRole('button')).toHaveCount(0);
  });
});

test.describe('Cloud drives, configured (stubbed providers)', () => {
  test.skip(!configured, 'Build with the fake drive ids from docs/CLOUD_DRIVES.md "Tests"');

  test('open a PDF from each drive, merge, then save the result to each drive', async ({ page, context }) => {
    const pdfs = {
      google: await makePdf(1, 'G'),
      dropbox: await makePdf(2, 'D'),
      microsoft: await makePdf(3, 'M'),
    };
    const recorded = await stubDrives(context, pdfs);
    const problems = watchConsole(page);

    const response = await page.goto('/merge-pdf');
    const headers = response!.headers();
    expect(headers['cross-origin-opener-policy']).toBe('same-origin-allow-popups');
    expect(headers['content-security-policy']).toContain('https://www.dropbox.com/static/api/2/dropins.js');
    const own = watchOwnUploads(page);

    const tool = page.getByRole('region', { name: 'Merge PDF tool' });
    await tool.getByRole('button', { name: 'Open files from Google Drive' }).first().click();
    await expect(tool.getByText('from-google.pdf', { exact: true })).toBeVisible();

    await tool.getByRole('button', { name: 'Open files from Dropbox' }).first().click();
    await expect(tool.getByText('from-dropbox.pdf', { exact: true })).toBeVisible();

    // Microsoft: our own sign-in window (code + PKCE) → File Picker v8 in a dialog → Graph download.
    const signIn = page.waitForEvent('popup');
    await tool.getByRole('button', { name: 'Open files from OneDrive' }).first().click();
    await (await signIn).waitForEvent('close');
    await expect(tool.getByText('from-onedrive.pdf', { exact: true })).toBeVisible();
    expect(new URLSearchParams(recorded.pickerForm).get('access_token')).toBe('m-picker');
    const [codeExchange, pickerToken] = recorded.tokenRequests;
    expect(codeExchange.body.get('grant_type')).toBe('authorization_code');
    expect(codeExchange.body.get('code_verifier')).toMatch(/^[\w-]{43,128}$/);
    expect(codeExchange.body.has('client_secret')).toBe(false);
    expect(pickerToken.url).toContain('/consumers/oauth2/v2.0/token');
    expect(pickerToken.body.get('scope')).toBe('OneDrive.ReadWrite');

    await expect(page.getByText(/6 pages from 3 files will be merged/)).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Merge & Download PDF/ }).click(),
    ]);
    const merged = await readFile((await download.path())!);
    expect(await pageCountOf(merged)).toBe(6);

    // Save the result to each drive.
    await page.getByRole('button', { name: 'Save to Google Drive' }).click();
    await expect(page.getByText('Saved to Google Drive as merged.pdf')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Open in Google Drive' })).toHaveAttribute(
      'href',
      'https://drive.google.com/file/d/g-up/view',
    );

    const dropboxSignIn = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Save to Dropbox' }).click();
    await (await dropboxSignIn).waitForEvent('close');
    await expect(page.getByText('Saved to Dropbox as merged.pdf')).toBeVisible();

    await page.getByRole('button', { name: 'Save to OneDrive' }).click();
    await expect(page.getByText('Saved to OneDrive as merged.pdf')).toBeVisible();

    const [toGoogle, toDropbox, toMicrosoft] = ['google', 'dropbox', 'microsoft'].map((drive) =>
      recorded.uploads.find((upload) => upload.drive === drive)!,
    );
    expect(toGoogle.headers.authorization).toBe('Bearer g-token');
    expect(toGoogle.body.includes(merged)).toBe(true);
    expect(JSON.parse(toDropbox.headers['dropbox-api-arg'])).toMatchObject({
      path: '/merged.pdf',
      mode: 'add',
    });
    expect(toDropbox.headers.authorization).toBe('Bearer d-token');
    expect(toDropbox.body.equals(merged)).toBe(true);
    expect(toMicrosoft.url).toContain('/me/drive/root:/merged.pdf:/content');
    expect(toMicrosoft.headers.authorization).toBe('Bearer m-graph');
    expect(toMicrosoft.body.equals(merged)).toBe(true);

    // Files went browser ↔ drive only: nothing was sent to PDF NOVA's server, and nothing broke the CSP.
    expect(own).toEqual([]);
    expect(problems.filter((p) => /Content Security Policy|Refused to/i.test(p))).toEqual([]);
  });

  test('the Files page opens a drive file into the list and saves the selection to a drive', async ({
    page,
    context,
  }) => {
    const pdfs = {
      google: await makePdf(1, 'G'),
      dropbox: await makePdf(2, 'D'),
      microsoft: await makePdf(3, 'M'),
    };
    const recorded = await stubDrives(context, pdfs);
    await page.goto('/files');
    const own = watchOwnUploads(page);

    await expect(page.getByText('Cloud drives', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Connect Google Drive' })).toBeVisible();
    await page.getByRole('button', { name: 'Open files from Dropbox' }).click();
    await page.getByRole('checkbox', { name: 'Select from-dropbox.pdf' }).check();

    await page.getByRole('button', { name: 'Save to Google Drive' }).click();
    await expect(page.getByText('Saved to Google Drive as merged.pdf')).toBeVisible();
    const upload = recorded.uploads.find((u) => u.drive === 'google')!;
    expect(upload.body.includes(pdfs.dropbox)).toBe(true);
    expect(own).toEqual([]);
  });

  test('a file above the size limit is refused before it downloads', async ({ page, context }) => {
    await context.route('https://www.dropbox.com/static/api/2/dropins.js', (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: `window.Dropbox = { choose: (o) => setTimeout(() => o.success([{ name: 'huge.pdf',
          link: 'https://dl.dropboxusercontent.com/e2e/huge.pdf', bytes: 600 * 1024 * 1024 }])) };`,
      }),
    );
    let downloaded = false;
    await context.route('https://dl.dropboxusercontent.com/e2e/huge.pdf', (route) => {
      downloaded = true;
      return route.abort();
    });
    await page.goto('/compress-pdf');
    const tool = page.getByRole('region', { name: 'Compress PDF tool' });
    await tool.getByRole('button', { name: 'Open a file from Dropbox' }).click();
    await expect(tool.getByRole('alert')).toHaveText(
      'huge.pdf is larger than 500 MB, the limit for this tool.',
    );
    expect(downloaded).toBe(false);
  });

  test('the account card connects and disconnects a drive in this tab', async ({
    page,
    context,
    request,
  }) => {
    const health = await (await request.get('/api/health')).json();
    test.skip(!health.accounts?.configured || health.accounts.canSendEmail, 'Needs accounts without mail');
    const pdfs = { google: await makePdf(1), dropbox: await makePdf(1), microsoft: await makePdf(1) };
    await stubDrives(context, pdfs);
    await signUpAndSignIn(page, uniqueEmail());
    await page.goto('/account');
    const card = page.locator('#cloud-drives');
    await expect(card.getByText('Google Drive', { exact: true })).toBeVisible();
    await expect(card.getByText('Not connected')).toHaveCount(3);

    const popup = page.waitForEvent('popup');
    await card.getByRole('button', { name: 'Connect Dropbox' }).click();
    await (await popup).waitForEvent('close');
    await expect(card.getByText('Connected in this tab')).toHaveCount(1);

    let revoked = false;
    await context.route('https://api.dropboxapi.com/2/auth/token/revoke', (route) => {
      revoked = true;
      return api(route, null);
    });
    await card.getByRole('button', { name: 'Disconnect Dropbox' }).click();
    await expect(card.getByText('Not connected')).toHaveCount(3);
    expect(revoked).toBe(true);
  });
});
