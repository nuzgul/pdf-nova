import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';
import { speechStub, TEST_VOICES as VOICES } from '../support/speech-stub';

test.describe.configure({ timeout: 90_000 });

const SENTENCES = [
  'Chapter One',
  'The cat sat on the mat.',
  'The dog barked at the moon.',
  'A third sentence follows here.',
  'The second page starts here.',
  'It has two sentences.',
];

async function bookPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const first = doc.addPage([595, 842]);
  first.drawText('Chapter One', { x: 50, y: 780, size: 22, font });
  first.drawText('The cat sat on the mat. The dog barked at the moon.', { x: 50, y: 740, size: 12, font });
  first.drawText('A third sentence follows here.', { x: 50, y: 720, size: 12, font });
  const second = doc.addPage([595, 842]);
  second.drawText('The second page starts here. It has two sentences.', { x: 50, y: 780, size: 12, font });
  return Buffer.from(await doc.save());
}

type Spoken = { text: string; rate: number; voice: string | null; lang: string };
const spoken = (page: Page) =>
  page.evaluate(() => (window as unknown as { __spoken: Spoken[] }).__spoken.slice());
const cancels = (page: Page) => page.evaluate(() => (window as unknown as { __cancels: number }).__cancels);
const finish = (page: Page) =>
  page.evaluate(() => (window as unknown as { __finish: () => void }).__finish());

async function open(page: Page, voices: unknown[] = VOICES, buffer?: Buffer) {
  await page.addInitScript(speechStub(voices));
  await page.goto('/read-pdf-aloud');
  const tool = page.getByRole('region', { name: 'Read PDF Aloud tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'book.pdf', mimeType: 'application/pdf', buffer: buffer ?? (await bookPdf()) });
  return tool;
}

test('Read aloud speaks one sentence at a time, queues the next when one ends, and highlights it', async ({
  page,
}) => {
  const tool = await open(page);
  await expect(tool.getByText('Sentence 1 of 6')).toBeVisible({ timeout: 30_000 });
  await tool.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => spoken(page)).toHaveLength(1);
  expect((await spoken(page))[0]).toEqual({ text: SENTENCES[0], rate: 1, voice: 'test-en', lang: 'en-US' });
  await expect(tool.getByRole('button', { name: 'Pause' })).toBeVisible();

  // Nothing is queued ahead: the next sentence is spoken when the engine reports the end of this one.
  await finish(page);
  await expect.poll(() => spoken(page)).toHaveLength(2);
  expect((await spoken(page)).map((s) => s.text)).toEqual(SENTENCES.slice(0, 2));
  const current = tool.locator('[aria-current="true"]');
  await expect(current).toHaveText('The cat sat on the mat.');
  await expect(tool.getByText('Sentence 2 of 6')).toBeVisible();

  // Through the end of page 1 into page 2.
  await finish(page);
  await finish(page);
  await finish(page);
  await expect.poll(() => spoken(page)).toHaveLength(5);
  expect((await spoken(page)).map((s) => s.text)).toEqual(SENTENCES.slice(0, 5));
  await expect(tool.getByText('Page 2 of 2')).toBeVisible();
  await expect(current).toHaveText('The second page starts here.');

  // The last sentence ends: reading is over and the player is ready to start again.
  await finish(page);
  await finish(page);
  await expect(tool.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  expect(await spoken(page)).toHaveLength(6);
});

test('Read aloud pauses, resumes, skips, jumps pages and applies speed and voice at once', async ({
  page,
}) => {
  const tool = await open(page);
  await expect(tool.getByText('Sentence 1 of 6')).toBeVisible({ timeout: 30_000 });
  await tool.getByRole('button', { name: 'Play', exact: true }).click();
  await expect.poll(() => spoken(page)).toHaveLength(1);

  // Pause stops the engine and keeps the place; Resume reads the same sentence again.
  const before = await cancels(page);
  await tool.getByRole('button', { name: 'Pause' }).click();
  expect(await cancels(page)).toBeGreaterThan(before);
  await expect(tool.getByRole('button', { name: 'Resume' })).toBeVisible();
  await tool.getByRole('button', { name: 'Resume' }).click();
  await expect.poll(() => spoken(page)).toHaveLength(2);
  expect((await spoken(page)).map((s) => s.text)).toEqual([SENTENCES[0], SENTENCES[0]]);

  // Skip forward and back by sentence.
  await tool.getByRole('button', { name: 'Next sentence' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[1]);
  await tool.getByRole('button', { name: 'Next sentence' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[2]);
  await tool.getByRole('button', { name: 'Previous sentence' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[1]);

  // Speed applies to the sentence being read right away (1.5×) and to the ones after it.
  await tool.getByLabel('Speed').fill('4');
  await expect(tool.getByText('1.5×')).toBeVisible();
  await expect.poll(async () => (await spoken(page)).at(-1)).toMatchObject({ text: SENTENCES[1], rate: 1.5 });

  // Another language: its voice is used from the next utterance on.
  await tool.getByLabel('Language').selectOption('fr');
  await expect(tool.getByLabel('Voice')).toHaveValue('test-fr');
  await expect
    .poll(async () => (await spoken(page)).at(-1))
    .toMatchObject({
      text: SENTENCES[1],
      voice: 'test-fr',
      lang: 'fr-FR',
      rate: 1.5,
    });

  // Page navigation while reading.
  await tool.getByRole('button', { name: 'Next page' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[4]);
  await expect(tool.getByText('Page 2 of 2')).toBeVisible();
  await tool.getByRole('button', { name: 'Previous page' }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[0]);

  // Selecting a sentence continues from there.
  await tool.getByText('A third sentence follows here.').click();
  await expect.poll(async () => (await spoken(page)).at(-1)?.text).toBe(SENTENCES[3]);

  // Stop returns to the start of the page and speaks nothing more.
  const count = (await spoken(page)).length;
  await tool.getByRole('button', { name: 'Stop' }).click();
  await expect(tool.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await expect(tool.locator('[aria-current="true"]')).toHaveText('Chapter One');
  expect(await spoken(page)).toHaveLength(count);
});

test('Read aloud warns about online voices and lists local ones first', async ({ page }) => {
  const tool = await open(page);
  await expect(tool.getByText('Sentence 1 of 6')).toBeVisible({ timeout: 30_000 });
  const options = await tool.getByLabel('Voice').locator('option').allTextContents();
  expect(options).toEqual(['Test English (en-US)', 'Online English (en-GB) — online']);
  await expect(tool.getByText(/provided online by your browser/)).toHaveCount(0);
  await tool.getByLabel('Voice').selectOption('online-en');
  await expect(tool.getByText(/provided online by your browser/)).toBeVisible();
});

test('Read aloud says so when the device has no speech voices', async ({ page }) => {
  const tool = await open(page, []);
  await expect(tool.getByText('Sentence 1 of 6')).toBeVisible({ timeout: 30_000 });
  await expect(tool.getByText(/No speech voices were found on this device/)).toBeVisible({ timeout: 10_000 });
  await expect(tool.getByRole('button', { name: 'Play', exact: true })).toBeDisabled();
});

test('Read aloud says so when the browser cannot speak', async ({ page }) => {
  await page.addInitScript(() => {
    delete (Window.prototype as unknown as { speechSynthesis?: unknown }).speechSynthesis;
    delete (window as unknown as { SpeechSynthesisUtterance?: unknown }).SpeechSynthesisUtterance;
  });
  await page.goto('/read-pdf-aloud');
  const tool = page.getByRole('region', { name: 'Read PDF Aloud tool' });
  await expect(tool.getByText(/cannot read text aloud/)).toBeVisible();
});

test('Read aloud sends scanned PDFs to OCR first', async ({ page }) => {
  const doc = await PDFDocument.create();
  doc.addPage([595, 842]);
  const tool = await open(page, VOICES, Buffer.from(await doc.save()));
  await expect(tool.getByText('No text found')).toBeVisible({ timeout: 30_000 });
  await expect(tool.getByRole('link', { name: 'Go to OCR PDF' })).toHaveAttribute('href', '/ocr-pdf');
});
