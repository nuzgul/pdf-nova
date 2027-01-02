import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page, type Route } from '@playwright/test';

// Translate PDF needs the AI provider and a plan that includes it. Build and run with
// ANTHROPIC_API_KEY or GROQ_API_KEY (any value) and ANONYMOUS_PLAN=pro; the provider call is replaced
// below by a stand-in translator at the network boundary, so no key is used.
const enabled =
  Boolean(process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY) &&
  ['pro', 'enterprise'].includes(process.env.ANONYMOUS_PLAN ?? '');
test.skip(!enabled, 'Translate PDF needs an AI key and ANONYMOUS_PLAN=pro');
test.describe.configure({ timeout: 90_000 });

interface Item {
  id: number;
  text: string;
}
interface Sent {
  target: string;
  source: string;
  items: Item[];
}

/** Stand-in translator: upper-cases words and keeps the markup, like the real prompt asks. */
const shout = (text: string) => text.replace(/\p{L}+/gu, (w) => w.toUpperCase());

async function contractPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const one = doc.addPage([595, 842]);
  one.drawText('Service Agreement', { x: 72, y: 760, size: 24, font: bold });
  one.drawText('This agreement starts on the first day of the month and con-', {
    x: 72,
    y: 720,
    size: 11,
    font,
  });
  one.drawText('tinues for twelve months unless either party ends it.', { x: 72, y: 706, size: 11, font });
  one.drawText('• Monthly fee', { x: 72, y: 670, size: 11, font });
  one.drawText('• Annual review', { x: 72, y: 655, size: 11, font });
  doc.addPage([595, 842]); // a scan-like page with no text
  const three = doc.addPage([595, 842]);
  three.drawText('Signatures', { x: 72, y: 760, size: 20, font: bold });
  three.drawText('Signed by both parties.', { x: 72, y: 730, size: 11, font });
  return Buffer.from(await doc.save());
}

/** Three pages of about 5,000 characters each: more than one request batch. */
async function longPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let p = 1; p <= 3; p++) {
    const page = doc.addPage([595, 842]);
    for (let line = 0; line < 70; line++) {
      const blank = line % 10 === 9; // paragraph breaks
      if (!blank)
        page.drawText(
          `Page ${p} line ${line} lorem ipsum dolor sit amet consectetur adipiscing elit sed do`,
          {
            x: 40,
            y: 800 - line * 11,
            size: 8,
            font,
          },
        );
    }
  }
  return Buffer.from(await doc.save());
}

async function open(page: Page, pdf: Buffer) {
  await page.goto('/translate-pdf');
  const tool = page.getByRole('region', { name: 'Translate PDF tool' });
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'contract.pdf', mimeType: 'application/pdf', buffer: pdf });
  await expect(tool.getByRole('region', { name: 'Page 1' })).toBeVisible();
  return tool;
}

const answer = (route: Route, sent: Sent) =>
  route.fulfill({
    json: { sourceLanguage: 'English', items: sent.items.map((it) => ({ id: it.id, text: shout(it.text) })) },
  });

test('Translate PDF sends structured page text and shows, exports the translation side by side', async ({
  page,
}) => {
  const requests: Sent[] = [];
  await page.route('**/api/ai/translate', async (route) => {
    const sent = route.request().postDataJSON() as Sent;
    requests.push(sent);
    await answer(route, sent);
  });
  const tool = await open(page, await contractPdf());
  await tool.getByLabel('Translate into').selectOption('de');
  await tool.getByRole('button', { name: 'Translate 2 pages into German' }).click();
  await expect(tool.getByText('Translated from English into German')).toBeVisible();

  // Only text is sent — headings, paragraphs (de-hyphenated) and list items as markup; the empty page is skipped.
  expect(requests).toHaveLength(1);
  expect(requests[0]).toMatchObject({ tool: 'translate-pdf', target: 'de', source: 'auto' });
  expect(requests[0].items.map((it) => it.text)).toEqual([
    '# Service Agreement\n\nThis agreement starts on the first day of the month and continues for twelve months unless either party ends it.\n\n- Monthly fee\n\n- Annual review',
    '# Signatures\n\nSigned by both parties.',
  ]);

  const first = tool.getByRole('region', { name: 'Page 1' });
  await expect(first).toContainText('Service Agreement');
  await expect(first).toContainText('SERVICE AGREEMENT');
  await expect(first).toContainText('• MONTHLY FEE');
  await expect(tool.getByRole('region', { name: 'Page 2' })).toContainText('No text on this page.');

  const [docx] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download Word' }).click(),
  ]);
  expect(docx.suggestedFilename()).toBe('contract_de.docx');
  const xml = strFromU8(unzipSync(new Uint8Array(await readFile((await docx.path())!)))['word/document.xml']);
  expect(xml).toMatch(/<w:pStyle w:val="Heading1"\/>.*?SERVICE AGREEMENT/);
  expect(xml).toMatch(/<w:numPr>.*?MONTHLY FEE/);
  expect(xml).toContain('SIGNED BY BOTH PARTIES.');

  const [txt] = await Promise.all([
    page.waitForEvent('download'),
    tool.getByRole('button', { name: 'Download text' }).click(),
  ]);
  const text = await readFile((await txt.path())!, 'utf8');
  expect(text).toContain('— Page 1 —\n\nSERVICE AGREEMENT');
  expect(text).toContain('• ANNUAL REVIEW');
  expect(text).toContain('— Page 3 —');
  expect(text).not.toContain('— Page 2 —');
});

test('Translate PDF keeps finished pages when a batch fails and continues where it stopped', async ({
  page,
}) => {
  const requests: Sent[] = [];
  let fail = true;
  await page.route('**/api/ai/translate', async (route) => {
    const sent = route.request().postDataJSON() as Sent;
    requests.push(sent);
    if (fail && requests.length === 2) {
      fail = false;
      await new Promise((resolve) => setTimeout(resolve, 400)); // let the other batches finish first
      await route.fulfill({
        status: 502,
        json: { error: { code: 'PROVIDER_ERROR', message: 'The AI service could not answer right now.' } },
      });
      return;
    }
    await answer(route, sent);
  });
  const tool = await open(page, await longPdf());
  await tool.getByLabel('Translate into').selectOption('ar');
  await tool.getByRole('button', { name: 'Translate 3 pages into Arabic' }).click();
  await expect(tool.getByRole('alert')).toContainText('The pages already translated are kept');
  const sentBefore = requests.length;
  expect(sentBefore).toBeGreaterThanOrEqual(2);

  await tool.getByRole('button', { name: 'Continue translating' }).click();
  await expect(tool.getByText('Translated from English into Arabic')).toBeVisible();
  // Only the failed batch is sent again.
  const resent = requests.slice(sentBefore).flatMap((r) => r.items.map((it) => it.id));
  expect(resent.sort()).toEqual(requests[1].items.map((it) => it.id).sort());
  const translatedOnce = requests
    .filter((_, i) => i !== 1)
    .flatMap((r) => r.items.map((it) => it.id))
    .sort((a, b) => a - b);
  expect(new Set(translatedOnce).size).toBe(translatedOnce.length);

  // Right-to-left languages are laid out right to left.
  const column = tool.getByRole('region', { name: 'Page 2' }).locator('[dir="rtl"]');
  await expect(column).toHaveAttribute('lang', 'ar');
  await expect(column).toContainText('PAGE 2 LINE 0 LOREM');
});
