import { expect, test } from '@playwright/test';
import { makePdf } from './fixtures';

// The test deployment has no provider credentials: cloud routes must say so
// plainly (503 NOT_CONFIGURED) and never pretend to work.

test('health reports configured services as booleans only', async ({ request }) => {
  const res = await request.get('/api/health');
  expect(res.status()).toBe(200);
  const body = await res.json();
  expect(body.status).toBe('ok');
  for (const value of Object.values(body.capabilities)) expect(typeof value).toBe('boolean');
});

test('cloud routes answer NOT_CONFIGURED without credentials', async ({ request }) => {
  const pdf = await makePdf(1);
  const convert = await request.post('/api/convert?tool=pdf-to-word', {
    multipart: { file: { name: 'a.pdf', mimeType: 'application/pdf', buffer: pdf } },
  });
  expect(convert.status()).toBe(503);
  expect((await convert.json()).error.code).toBe('NOT_CONFIGURED');

  const ocr = await request.post('/api/process/ocr', {
    multipart: { file: { name: 'a.pdf', mimeType: 'application/pdf', buffer: pdf } },
  });
  expect(ocr.status()).toBe(503);
});

test('AI routes answer NOT_CONFIGURED without a key', async ({ request }) => {
  test.skip(Boolean(process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY), 'AI provider configured');
  const ai = await request.post('/api/ai', {
    data: { tool: 'ask-pdf', documents: [{ title: 'a', pages: [{ page: 1, text: 'hi' }] }], question: 'q' },
  });
  expect(ai.status()).toBe(503);
  expect(ai.headers()['cache-control']).toBe('no-store');

  const translate = await request.post('/api/ai/translate', {
    data: { tool: 'translate-pdf', target: 'fr', source: 'auto', items: [{ id: 0, text: 'Hello' }] },
  });
  expect(translate.status()).toBe(503);
  expect((await translate.json()).error.code).toBe('NOT_CONFIGURED');
  expect(translate.headers()['cache-control']).toBe('no-store');
});

test('invalid requests get a typed 400', async ({ request }) => {
  const res = await request.post('/api/convert?tool=merge-pdf', { multipart: { file: 'x' } });
  expect(res.status()).toBe(400);
  expect((await res.json()).error.code).toBe('BAD_REQUEST');
  expect((await request.post('/api/process/format-disk')).status()).toBe(400);
});

test('conversion routes limit each client address with 429 and Retry-After', async ({ request }) => {
  // The proxy appends the client address as the last X-Forwarded-For entry; earlier ones are ignored.
  const post = (ip: string) =>
    request.post('/api/process/ocr', { headers: { 'X-Forwarded-For': `198.51.100.1, ${ip}` } });
  let res = await post('203.0.113.50');
  for (let i = 0; i < 100 && res.status() !== 429; i++) res = await post('203.0.113.50');
  expect(res.status()).toBe(429);
  const retryAfter = Number(res.headers()['retry-after']);
  expect(retryAfter).toBeGreaterThanOrEqual(1);
  expect(retryAfter).toBeLessThanOrEqual(60);
  expect(res.headers()['cache-control']).toBe('no-store');
  expect((await res.json()).error.code).toBe('RATE_LIMITED');
  expect((await post('203.0.113.51')).status()).not.toBe(429);
});

test('needs-backend tool pages stay honest and noindex', async ({ page }) => {
  // PDF → PDF/A needs Gotenberg and Translate needs an AI key; check whichever is not configured.
  const gotenberg = Boolean(process.env.GOTENBERG_URL?.trim());
  test.skip(
    gotenberg && Boolean((process.env.ANTHROPIC_API_KEY || process.env.GROQ_API_KEY)?.trim()),
    'Gotenberg and AI both configured',
  );
  await page.goto(gotenberg ? '/translate-pdf' : '/pdf-to-pdfa');
  await expect(page.getByRole('heading', { name: /is not available yet/ })).toBeVisible();
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
});
