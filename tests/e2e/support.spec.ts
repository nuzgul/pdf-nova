import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Browser, type Page } from '@playwright/test';
import {
  BASE,
  dbPath,
  mailOutbox,
  makeAdmin,
  signUpAndSignIn,
  sql,
  turnOnTwoFactor,
  unique,
} from '../support/accounts';

/**
 * Help & Support end to end: real tickets in the test server's accounts database, emails captured by the test-only
 * outbox (E2E_MAIL_OUTBOX, playwright.config.ts) because only the hash of a guest's key is stored.
 */
test.beforeAll(async ({ request }) => {
  const health = await (await request.get(`${BASE}/api/health`)).json();
  test.skip(!health.accounts?.configured, 'Accounts are not configured on this server');
  test.skip(health.accounts.canSendEmail, 'Assumes no mail server (the outbox stands in for it)');
  test.skip(!existsSync(dbPath), 'The account database of this server is not reachable from the test');
});

interface Mail {
  to: string;
  subject: string;
  text: string;
}
const mailsTo = (email: string): Mail[] =>
  existsSync(mailOutbox)
    ? readdirSync(mailOutbox)
        .map((file) => JSON.parse(readFileSync(join(mailOutbox, file), 'utf8')) as Mail)
        .filter((mail) => mail.to === email)
    : [];

/** The form refuses submissions made faster than a person could type. */
const human = (page: Page) => page.waitForTimeout(3200);

async function fillRequest(page: Page, subject: string) {
  await page.getByLabel('Subject').fill(subject);
  await page.getByLabel('Topic').selectOption('bug');
  await page.getByLabel('Message').fill('Merging two PDFs shows an error after the second file.');
}

/** A Super Admin with two-factor sign-in, in its own browser context. */
async function superAdmin(browser: Browser) {
  const context = await browser.newContext();
  const page = await context.newPage();
  const email = unique('support-admin');
  await signUpAndSignIn(page, email);
  makeAdmin(email);
  await turnOnTwoFactor(page);
  return { page, email, close: () => context.close() };
}

const openTicket = async (admin: Page, ref: string) => {
  await admin.goto(BASE + `/admin/support?q=${ref}`);
  await admin.getByRole('link', { name: ref }).click();
  await expect(admin).toHaveURL(new RegExp(`/admin/support/${ref}$`));
};

test('a guest opens a ticket, the team answers, the guest replies through the private link', async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  const guestEmail = unique('support-guest');

  // Spam checks: the hidden field filled in, or a form sent in under a second, is refused.
  await page.goto(BASE + '/support');
  await expect(page.getByRole('heading', { level: 1, name: 'How can we help?' })).toBeVisible();
  await page.getByLabel('Name', { exact: true }).fill('Grace Guest');
  await page.getByLabel('Email', { exact: true }).fill(guestEmail);
  await fillRequest(page, 'Spam check');
  await page.locator('input[name="website"]').fill('https://spam.example', { force: true });
  await human(page);
  await page.getByRole('button', { name: 'Send request' }).click();
  await expect(page.locator('form').getByRole('alert')).toHaveText(
    'Your request could not be sent. Please check it and try again in a moment.',
  );
  const origin = new URL(page.url()).origin;
  const fast = await page.request.post(BASE + '/api/support/tickets', {
    headers: { origin },
    multipart: {
      name: 'Bot',
      email: guestEmail,
      subject: 'Fast',
      category: 'other',
      message: 'x'.repeat(20),
      elapsed: '200',
    },
  });
  expect(fast.status()).toBe(400);
  expect((await fast.json()).error.key).toBe('api.supportRejected');
  expect(
    (await page.request.post(BASE + '/api/support/tickets', { multipart: { name: 'No origin' } })).status(),
  ).toBe(403);

  // The real request, with an attachment.
  await page.reload();
  await page.getByLabel('Name', { exact: true }).fill('Grace Guest');
  await page.getByLabel('Email', { exact: true }).fill(guestEmail);
  await fillRequest(page, 'Merge fails on two files');
  await page.getByLabel('Attachment (optional)').setInputFiles({
    name: 'steps.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('1. open merge\n2. add two files\n'),
  });
  await human(page);
  await page.getByRole('button', { name: 'Send request' }).click();
  const ref = (await page.getByTestId('ticket-ref').textContent()) ?? '';
  expect(ref).toMatch(/^PN-\d{4}-\d{6}$/);
  await expect(
    page.getByText(`We sent a confirmation with a private link to this ticket to ${guestEmail}.`, {
      exact: false,
    }),
  ).toBeVisible();

  // The private link exists only in the email (the database keeps its hash).
  await expect.poll(() => mailsTo(guestEmail).length).toBe(1);
  const confirmation = mailsTo(guestEmail)[0]!;
  expect(confirmation.subject).toBe(`We received your request ${ref}`);
  const link = confirmation.text.match(/\/support\/ticket\/PN-\d{4}-\d{6}\?key=[\w%-]+/)?.[0] ?? '';
  expect(link).toContain(ref);
  sql((db) => {
    const row = db.prepare('SELECT access_token_hash FROM support_ticket WHERE ref = ?').get(ref) as {
      access_token_hash: string;
    };
    expect(link).not.toContain(row.access_token_hash);
  });

  // Unknown ticket, wrong key and missing key all look the same.
  const key = new URL(link, origin).searchParams.get('key')!;
  expect((await page.goto(BASE + `/support/ticket/${ref}?key=${key.slice(0, -2)}xx`))?.status()).toBe(404);
  expect((await page.goto(BASE + `/support/ticket/${ref}`))?.status()).toBe(404);
  expect((await page.goto(BASE + `/support/ticket/PN-2099-999999?key=${key}`))?.status()).toBe(404);

  // The team: overview alert, ticket list, internal note, reply (emailed) with a status.
  const admin = await superAdmin(browser);
  await admin.page.goto(BASE + '/admin');
  await expect(admin.page.getByText(/support tickets? waiting for a reply/)).toBeVisible();
  await openTicket(admin.page, ref);
  await expect(admin.page.getByText('Merging two PDFs shows an error after the second file.')).toBeVisible();
  const attachment = admin.page.getByRole('link', { name: /Attachment: steps\.txt/ });
  const download = await admin.page.request.get(
    new URL((await attachment.getAttribute('href'))!, origin).href,
  );
  expect(download.status()).toBe(200);
  expect(download.headers()['content-disposition']).toMatch(/^attachment;/);
  expect(download.headers()['x-content-type-options']).toBe('nosniff');
  expect(await download.text()).toContain('add two files');

  await admin.page
    .getByLabel('Note (never shown to the customer)')
    .fill('Internal: probably the font subset bug.');
  await admin.page.getByRole('button', { name: 'Add note' }).click();
  await expect(admin.page.getByTestId('internal-note')).toContainText('probably the font subset bug');
  await admin.page.getByLabel('Reply', { exact: true }).fill('Thanks! Please try again with version 2.');
  await admin.page.getByRole('button', { name: 'Send reply' }).click();
  await expect(admin.page.getByText('Thanks! Please try again with version 2.')).toBeVisible();
  await expect(admin.page.getByText('Waiting for customer').first()).toBeVisible();
  await expect.poll(() => mailsTo(guestEmail).length).toBe(2);
  expect(mailsTo(guestEmail).find((m) => m.subject === `New reply to your request ${ref}`)?.text).toContain(
    'Please try again with version 2.',
  );

  // The guest: status and reply visible, internal note not, then answers.
  await page.goto(BASE + link);
  // The key moves into an HttpOnly cookie: it leaves the address bar (history, logs) and the download links.
  await expect(page).not.toHaveURL(/key=/);
  expect(await page.evaluate(() => document.cookie)).not.toContain('pdfnova_ticket_');
  await expect(page.getByTestId('ticket-status')).toHaveText('Waiting for your reply');
  expect(await page.getByRole('link', { name: /Attachment: steps\.txt/ }).getAttribute('href')).not.toContain(
    'key=',
  );
  await expect(page.getByText('Thanks! Please try again with version 2.')).toBeVisible();
  await expect(page.getByText('probably the font subset bug')).toHaveCount(0);
  const guestFile = await page.request.get(
    new URL((await page.getByRole('link', { name: /Attachment: steps\.txt/ }).getAttribute('href'))!, origin)
      .href,
  );
  expect(guestFile.status()).toBe(200);
  await page.getByLabel('Your reply').fill('Version 2 works, thank you.');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Reply sent.')).toBeVisible();
  await expect(page.getByTestId('ticket-status')).toHaveText('Open');
  const wrongKey = await page.request.post(BASE + `/api/support/tickets/${ref}`, {
    headers: { origin },
    multipart: { action: 'reply', key: 'not-the-key', message: 'Let me in' },
  });
  expect(wrongKey.status()).toBe(404);

  await admin.page.reload();
  await expect(admin.page.getByText('Version 2 works, thank you.')).toBeVisible();
  await admin.close();
  sql((db) => db.prepare('DELETE FROM user WHERE email = ?').run(admin.email));
});

test('a signed-in customer follows a ticket from the account; other accounts cannot open it', async ({
  page,
  browser,
}) => {
  test.setTimeout(150_000);
  const email = unique('support-user');
  await signUpAndSignIn(page, email, 'Sam Customer');
  await page.goto(BASE + '/support');
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Sam Customer');
  await expect(page.getByLabel('Email', { exact: true })).toHaveValue(email);
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('readonly', '');
  await expect(page.getByText('You have not opened any support tickets yet.')).toBeVisible();
  await fillRequest(page, 'Cannot sign in on my phone');
  await human(page);
  await page.getByRole('button', { name: 'Send request' }).click();
  const ref = (await page.getByTestId('ticket-ref').textContent()) ?? '';
  expect(ref).toMatch(/^PN-\d{4}-\d{6}$/);
  await expect(page.getByText(`We sent a confirmation to ${email}.`)).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(ref) })).toBeVisible(); // My support tickets
  expect(mailsTo(email)[0]?.text).not.toContain('?key=');

  const admin = await superAdmin(browser);
  await openTicket(admin.page, ref);
  await expect(admin.page.getByRole('link', { name: 'Open user' })).toBeVisible();
  const card = admin.page
    .locator('section')
    .filter({ has: admin.page.getByRole('heading', { name: 'Ticket', exact: true }) });
  await card.getByLabel('Status').selectOption('waiting_customer');
  await card.getByLabel('Priority').selectOption('high');
  await card.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(card.getByText('Saved.')).toBeVisible();

  await page.getByRole('link', { name: 'Open the ticket' }).click();
  await expect(page).toHaveURL(new RegExp(`/support/ticket/${ref}$`));
  await expect(page.getByTestId('ticket-status')).toHaveText('Waiting for your reply');
  await page.getByLabel('Your reply').fill('It happens on Android 15 only.');
  await page.getByRole('button', { name: 'Send reply' }).click();
  await expect(page.getByText('Reply sent.')).toBeVisible();
  await expect(page.getByTestId('ticket-status')).toHaveText('Open');

  await admin.page.reload();
  await expect(admin.page.getByText('It happens on Android 15 only.')).toBeVisible();
  await expect
    .poll(() => mailsTo(admin.email).some((m) => m.subject === `[${ref}] Customer replied`))
    .toBe(true);

  // Someone else's account: the same 404 as an unknown ticket, for the page and the API.
  const other = await browser.newContext();
  const stranger = await other.newPage();
  const strangerEmail = unique('support-stranger');
  await signUpAndSignIn(stranger, strangerEmail);
  expect((await stranger.goto(BASE + `/support/ticket/${ref}`))?.status()).toBe(404);
  const origin = new URL(stranger.url()).origin;
  const forged = await stranger.request.post(BASE + `/api/support/tickets/${ref}`, {
    headers: { origin },
    multipart: { action: 'close' },
  });
  expect(forged.status()).toBe(404);

  await other.close();
  await admin.close();
  sql((db) => db.prepare('DELETE FROM user WHERE email IN (?, ?, ?)').run(email, admin.email, strangerEmail));
});
