import { PDFDocument, StandardFonts } from 'pdf-lib';
import { expect, test, type Page } from '@playwright/test';
import type { AiRequestBody, AiResponseBody } from '../../src/services/ai/types';

// Ask PDF, Ask Across PDFs, Summarize and Study guide. The pages show these tools when the AI provider is
// configured and either the visitor plan includes them or accounts exist (a Pro account unlocks them).
// Build AND run with ANTHROPIC_API_KEY or GROQ_API_KEY (any value) and AUTH_SECRET (the Playwright config sets one for the
// server; the build needs it too). The provider is replaced at the network boundary: no key is used.
test.skip(
  !(process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY),
  'AI tools need a build with an AI key',
);

const anonymousPlan = process.env.ANONYMOUS_PLAN ?? 'free';

async function textPdf(lines: string[][]): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const page of lines) {
    const p = doc.addPage([595, 842]);
    page.forEach((text, i) => p.drawText(text, { x: 72, y: 760 - i * 20, size: 12, font }));
  }
  return Buffer.from(await doc.save());
}

/** Acts as a Pro account: the plan answer only changes the page notice, the stand-in /api/ai answers. */
async function asPro(page: Page) {
  await page.route('**/api/account/me', (route) =>
    route.fulfill({
      json: { configured: true, user: { name: 'Pro', email: 'pro@example.test' }, plan: 'pro' },
    }),
  );
}

async function open(page: Page, slug: string, files: { name: string; buffer: Buffer }[]) {
  await page.goto(`/${slug}`);
  const tool = page.locator('section[aria-label$=" tool"]');
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles(files.map((f) => ({ ...f, mimeType: 'application/pdf' })));
  await expect(tool.getByText(/\d+ pages?$/).first()).toBeVisible();
  return tool;
}

test('a visitor without Pro is told up front, and the API refuses them', async ({ page, request }) => {
  test.skip(anonymousPlan !== 'free', 'Needs a Free visitor plan');
  await page.goto('/ask-pdf');
  const tool = page.locator('section[aria-label$=" tool"]');
  await expect(tool.getByText('This tool is part of the PDF NOVA Pro plan.')).toBeVisible();
  await expect(tool.getByRole('link', { name: 'See plans' })).toBeVisible();
  await expect(tool.getByRole('link', { name: 'Sign in' })).toBeVisible();
  // Asking would only get the same refusal back, with nothing shown: the button stays disabled.
  await tool
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: await textPdf([['Hello']]) });
  await tool.locator('textarea').fill('Hi?');
  await expect(tool.getByRole('button', { name: 'Ask' })).toBeDisabled();

  const res = await request.post('/api/ai', {
    data: {
      tool: 'ask-pdf',
      documents: [{ title: 'a.pdf', pages: [{ page: 1, text: 'Hello' }] }],
      question: 'Hi?',
    },
  });
  expect(res.status()).toBe(402);
  expect((await res.json()).error.code).toBe('UPGRADE_REQUIRED');
  const translate = await request.post('/api/ai/translate', {
    data: { tool: 'translate-pdf', target: 'fr', items: [{ id: 1, text: 'Hello' }] },
  });
  expect(translate.status()).toBe(402);
});

test('Ask PDF answers with page citations and keeps the conversation', async ({ page }) => {
  await asPro(page);
  const sent: AiRequestBody[] = [];
  await page.route('**/api/ai', async (route) => {
    const body = route.request().postDataJSON() as AiRequestBody;
    sent.push(body);
    const answer: AiResponseBody = {
      truncated: false,
      segments:
        sent.length === 1
          ? [
              {
                text: 'The notice period is 30 days.',
                citations: [{ document: 0, page: 2, endPage: 2, quote: 'Notice period: 30 days' }],
              },
            ]
          : [{ text: 'It starts in May.', citations: [] }],
    };
    await route.fulfill({ json: answer });
  });
  const tool = await open(page, 'ask-pdf', [
    { name: 'contract.pdf', buffer: await textPdf([['Service contract'], ['Notice period: 30 days']]) },
  ]);
  await expect(tool.getByText('This tool is part of')).toHaveCount(0);

  await tool.getByRole('textbox', { name: 'Your question' }).fill('What is the notice period?');
  await tool.getByRole('button', { name: 'Ask' }).click();
  await expect(tool.getByText('The notice period is 30 days.')).toBeVisible();
  expect(sent[0].question).toBe('What is the notice period?');
  expect(sent[0].documents[0].pages.map((p) => p.text)).toEqual([
    'Service contract',
    'Notice period: 30 days',
  ]);

  await tool.getByRole('button', { name: 'p. 2' }).click();
  await expect(tool.locator('blockquote')).toHaveText('Notice period: 30 days');

  await tool.getByRole('textbox', { name: 'Your question' }).fill('When does it start?');
  await tool.getByRole('button', { name: 'Ask' }).click();
  await expect(tool.getByText('It starts in May.')).toBeVisible();
  expect(sent[1].history).toEqual([
    { question: 'What is the notice period?', answer: expect.stringContaining('30 days') },
  ]);
});

test('Ask Across PDFs sends every document', async ({ page }) => {
  await asPro(page);
  let body: AiRequestBody | undefined;
  await page.route('**/api/ai', async (route) => {
    body = route.request().postDataJSON() as AiRequestBody;
    await route.fulfill({
      json: {
        truncated: false,
        segments: [
          { text: 'B costs more.', citations: [{ document: 1, page: 1, endPage: 1, quote: '200 EUR' }] },
        ],
      } satisfies AiResponseBody,
    });
  });
  const tool = await open(page, 'ask-multiple-pdfs', [
    { name: 'a.pdf', buffer: await textPdf([['Price: 100 EUR']]) },
    { name: 'b.pdf', buffer: await textPdf([['Price: 200 EUR']]) },
  ]);
  await expect(tool.getByText('1 page')).toHaveCount(2);
  await tool.getByRole('textbox', { name: 'Your question' }).fill('Which costs more?');
  await tool.getByRole('button', { name: 'Ask' }).click();
  await expect(tool.getByText('B costs more.')).toBeVisible();
  expect(body?.documents.map((d) => d.title)).toEqual(['a.pdf', 'b.pdf']);
  await expect(tool.getByRole('button', { name: /^b.*p\. 1$/ })).toBeVisible();
});

for (const [slug, run, task] of [
  ['summarize-pdf', 'Summarize', 'summarize'],
  ['pdf-study-guide', 'Create study guide', 'study'],
] as const) {
  test(`${run}: result with citations, copy and Markdown download`, async ({ page }) => {
    await asPro(page);
    let body: AiRequestBody | undefined;
    await page.route('**/api/ai', async (route) => {
      body = route.request().postDataJSON() as AiRequestBody;
      await route.fulfill({
        json: {
          truncated: false,
          segments: [
            {
              text: '## Key points\n- Fee is due monthly.',
              citations: [{ document: 0, page: 1, endPage: 1, quote: 'Monthly fee' }],
            },
          ],
        } satisfies AiResponseBody,
      });
    });
    const tool = await open(page, slug, [{ name: 'notes.pdf', buffer: await textPdf([['Monthly fee']]) }]);
    await tool.getByRole('button', { name: run }).click();
    await expect(tool.getByText(/Fee is due monthly/)).toBeVisible();
    expect(body?.tool).toBe(slug);
    expect(body).not.toHaveProperty('question');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      tool.getByRole('button', { name: 'Download .md' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe(`notes_${task === 'summarize' ? 'summary' : 'study_guide'}.md`);
    await expect(tool.getByRole('button', { name: 'Regenerate' })).toBeVisible();
  });
}
