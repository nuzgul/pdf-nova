import { readFile } from 'node:fs/promises';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';

test.describe.configure({ timeout: 90_000 });

async function samplePdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  doc.addPage([595, 842]).drawText('Board minutes — confidential', { x: 60, y: 760, size: 18, font });
  doc.addPage([595, 842]);
  return Buffer.from(await doc.save());
}

/** Open with pdf.js (as a reader would): text of page 1, or the error name. */
async function openWith(bytes: Uint8Array, password?: string) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  try {
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), password }).promise;
    const text = (await (await doc.getPage(1)).getTextContent()).items
      .map((i) => ('str' in i ? i.str : ''))
      .join('');
    const permissions = await doc.getPermissions();
    await doc.loadingTask.destroy();
    return { text, permissions, pages: doc.numPages };
  } catch (error) {
    return { error: (error as Error).name };
  }
}

async function protect(
  page: Page,
  pdf: Buffer,
  opts: { password: string; owner?: string; restrict?: boolean },
) {
  await page.goto('/protect-pdf');
  const tool = page.getByRole('region', { name: 'Protect PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'minutes.pdf', mimeType: 'application/pdf', buffer: pdf });
  await tool.getByLabel('Password to open', { exact: true }).fill(opts.password);
  await tool.getByLabel('Confirm password', { exact: true }).fill(opts.password);
  if (opts.restrict) {
    await tool.getByRole('radio', { name: 'Blocked' }).click();
    await tool.getByRole('checkbox', { name: /Allow copying/ }).uncheck();
  }
  if (opts.owner) await tool.getByLabel(/^Permissions password/).fill(opts.owner);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Encrypt & Download' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('minutes_protected.pdf');
  await expect(tool.getByText('Your PDF is protected')).toBeVisible();
  return readFile((await download.path())!);
}

async function unlockPage(page: Page, file: Buffer) {
  await page.getByRole('button', { name: /Close Document:/ }).click();
  await page.goto('/unlock-pdf');
  const tool = page.getByRole('region', { name: 'Unlock PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'locked.pdf', mimeType: 'application/pdf', buffer: file });
  await expect(tool.getByText('Required', { exact: true })).toBeVisible();
  return tool;
}

test('Protect PDF encrypts with a password that readers must enter', async ({ page }) => {
  const out = await protect(page, await samplePdf(), { password: 'Tr0ub4dor & 3' });
  expect(await openWith(out)).toEqual({ error: 'PasswordException' });
  expect(await openWith(out, 'wrong')).toEqual({ error: 'PasswordException' });
  const opened = await openWith(out, 'Tr0ub4dor & 3');
  expect(opened).toMatchObject({ text: 'Board minutes — confidential', pages: 2 });
  // Page content is encrypted in the file, not stored in plain text.
  expect(out.toString('latin1')).not.toContain('Board minutes');
});

test('Protect PDF sets permissions, and Unlock needs the owner password to lift them', async ({ page }) => {
  const out = await protect(page, await samplePdf(), {
    password: 'reader-pw',
    owner: 'author-pw',
    restrict: true,
  });
  const opened = await openWith(out, 'reader-pw');
  // pdf.js reports the allowed flags: printing (4) and copying (16) must be absent.
  expect(opened.permissions).not.toBeNull();
  expect(opened.permissions).not.toContain(4);
  expect(opened.permissions).not.toContain(16);

  const tool = await unlockPage(page, out);
  const pw = tool.getByLabel('Document password', { exact: true });
  await pw.fill('not-it');
  await tool.getByRole('button', { name: 'Unlock & Download' }).click();
  await expect(tool.getByRole('alert')).toContainText('That password is not correct.');

  await pw.fill('reader-pw');
  await tool.getByRole('button', { name: 'Unlock & Download' }).click();
  await expect(tool.getByRole('alert')).toContainText('permissions (owner) password');

  await pw.fill('author-pw');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Unlock & Download' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('locked_unlocked.pdf');
  const unlocked = await openWith(await readFile((await download.path())!));
  expect(unlocked).toMatchObject({ text: 'Board minutes — confidential', pages: 2, permissions: null });
  await expect(tool.getByText('Your PDF is unlocked')).toBeVisible();
});

test('Unlock PDF removes the open password when it is the only protection', async ({ page }) => {
  const out = await protect(page, await samplePdf(), { password: 'simple-pass' });
  const tool = await unlockPage(page, out);
  await tool.getByLabel('Document password', { exact: true }).fill('simple-pass');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Unlock & Download' }).click(),
  ]);
  const bytes = await readFile((await download.path())!);
  expect((await PDFDocument.load(bytes)).isEncrypted).toBe(false);
  expect(await openWith(bytes)).toMatchObject({ text: 'Board minutes — confidential' });
  // The unlocked page is previewed.
  await expect(tool.getByRole('img', { name: 'Preview of page 1' })).toBeVisible();
});

test('Unlock PDF says so when a file is not protected', async ({ page }) => {
  await page.goto('/unlock-pdf');
  const tool = page.getByRole('region', { name: 'Unlock PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'plain.pdf', mimeType: 'application/pdf', buffer: await samplePdf() });
  await expect(tool.getByText('This PDF isn’t password-protected')).toBeVisible();
  await expect(tool.getByRole('button', { name: 'Unlock & Download' })).toBeDisabled();
});

test('Protect PDF also locks a Word file with a password', async ({ page }) => {
  const { Document, Packer, Paragraph } = await import('docx');
  const docx = await Packer.toBuffer(
    new Document({ sections: [{ children: [new Paragraph('Board minutes, confidential')] }] }),
  );
  await page.goto('/protect-pdf');
  const tool = page.getByRole('region', { name: 'Protect PDF tool' });
  await tool.locator('input[type="file"]').first().setInputFiles({
    name: 'minutes.docx',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    buffer: docx,
  });
  // Permissions and the owner password are PDF-only.
  await expect(tool.getByLabel(/^Permissions password/)).toHaveCount(0);
  await expect(tool.getByRole('button', { name: 'Encrypt & Download' })).toBeDisabled();
  await tool.getByLabel('Password to open', { exact: true }).fill('Tr0ub4dor & 3');
  await tool.getByLabel('Confirm password', { exact: true }).fill('Tr0ub4dor & 3');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Encrypt & Download' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('minutes_protected.docx');
  await expect(tool.getByText('Your file is protected')).toBeVisible();
  // PDF tools cannot open a locked Word file, so it is not offered to them.
  await expect(tool.getByText('Use this file in another tool')).toHaveCount(0);
  const out = await readFile((await download.path())!);
  // An encrypted Office file is an OLE compound file, not a zip: nothing of the document is readable.
  expect([...out.subarray(0, 4)]).toEqual([0xd0, 0xcf, 0x11, 0xe0]);
  expect(out.includes(Buffer.from('word/document.xml'))).toBe(false);
  expect(out.includes(Buffer.from('EncryptedPackage', 'utf16le'))).toBe(true);
});
