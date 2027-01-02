import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Groq is called with fetch: these tests replace fetch and check what PDF NOVA sends and how it reads answers.
const sent: { url: string; headers: Record<string, string>; body: Record<string, unknown> }[] = [];
let replies: Response[] = [];

beforeEach(() => {
  sent.length = 0;
  vi.stubEnv('ANTHROPIC_API_KEY', undefined);
  vi.stubEnv('GROQ_API_KEY', 'test-only');
  vi.stubEnv('GROQ_MODEL', undefined);
  vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
    sent.push({ url, headers: init.headers as Record<string, string>, body: JSON.parse(String(init.body)) });
    return replies.shift()!;
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const answer = (content: unknown, finish = 'stop') =>
  Response.json({ choices: [{ message: { content: JSON.stringify(content) }, finish_reason: finish }] });
const docs = [
  {
    title: 'contract.pdf',
    pages: [
      { page: 1, text: 'Service contract' },
      { page: 2, text: 'Notice period: 30 days' },
    ],
  },
];

describe('Groq engine', () => {
  it('is used when no Claude key is set, with strict JSON output and page citations', async () => {
    const { runDocumentTask, isAiConfigured } = await import('./provider');
    expect(isAiConfigured()).toBe(true);
    replies = [
      answer({
        segments: [
          {
            text: 'The notice period is 30 days.',
            citations: [
              { document: 0, page: 2, quote: 'Notice period: 30 days' },
              { document: 0, page: 9, quote: 'invented page' },
              { document: 3, page: 1, quote: 'invented document' },
            ],
          },
        ],
      }),
    ];
    const result = await runDocumentTask({ documents: docs, task: 'ask', question: 'Notice period?' });
    expect(result.segments).toEqual([
      {
        text: 'The notice period is 30 days.',
        citations: [{ document: 0, page: 2, endPage: 2, quote: 'Notice period: 30 days' }],
      },
    ]);
    expect(sent[0].url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(sent[0].headers.authorization).toBe('Bearer test-only');
    expect(sent[0].body).toMatchObject({
      model: 'openai/gpt-oss-120b',
      response_format: { type: 'json_schema', json_schema: { strict: true } },
    });
    const user = (sent[0].body.messages as { content: string }[])[1].content;
    expect(user).toContain('<document index="0" title="contract.pdf">');
    expect(user).toContain('<page number="2">\nNotice period: 30 days\n</page>');
  }, 30_000); // the first import of the providers (Anthropic SDK) takes ~5 s on a busy Windows machine

  it('waits out a short per-minute limit, then reports a busy service', async () => {
    const { runDocumentTask } = await import('./groq');
    const limited = () => new Response('{}', { status: 429, headers: { 'retry-after': '0.01' } });
    replies = [limited(), answer({ segments: [{ text: 'OK', citations: [] }] })];
    expect((await runDocumentTask({ documents: docs, task: 'summarize' })).segments[0].text).toBe('OK');
    expect(sent).toHaveLength(2);
    replies = [limited(), limited(), limited()];
    await expect(runDocumentTask({ documents: docs, task: 'summarize' })).rejects.toMatchObject({
      code: 'RATE_LIMITED',
    });
  });

  it('reports documents over the request limit as too long, and bad keys as misconfigured', async () => {
    const { runDocumentTask, translateItems } = await import('./groq');
    const tooLarge = () =>
      Response.json(
        { error: { message: 'Request too large for model on tokens per minute (TPM)' } },
        { status: 413 },
      );
    replies = [tooLarge()];
    await expect(runDocumentTask({ documents: docs, task: 'study' })).rejects.toMatchObject({
      code: 'PAYLOAD_TOO_LARGE',
      key: 'api.aiTooLong',
    });
    replies = [tooLarge()];
    await expect(
      translateItems({
        target: { code: 'fr', name: 'French', native: 'Français' },
        source: null,
        items: [{ id: 1, text: 'Hi' }],
      }),
    ).rejects.toMatchObject({ key: 'api.translateTooLong' });
    replies = [Response.json({ error: { message: 'Invalid API Key' } }, { status: 401 })];
    await expect(runDocumentTask({ documents: docs, task: 'study' })).rejects.toMatchObject({
      key: 'api.aiMisconfigured',
    });
    replies = [answer({ segments: [] }, 'length')];
    await expect(runDocumentTask({ documents: docs, task: 'study' })).rejects.toMatchObject({
      key: 'api.aiTooLong',
    });
  });

  it('translates every item and passes empty ones through', async () => {
    const { translateItems } = await import('./groq');
    replies = [answer({ sourceLanguage: 'English', items: [{ id: 1, text: 'Bonjour' }] })];
    const result = await translateItems({
      target: { code: 'fr', name: 'French', native: 'Français' },
      source: null,
      items: [
        { id: 1, text: 'Hello' },
        { id: 2, text: '  ' },
      ],
    });
    expect(result).toEqual({
      sourceLanguage: 'English',
      items: [
        { id: 1, text: 'Bonjour' },
        { id: 2, text: '  ' },
      ],
    });
    expect(
      JSON.parse((sent[0].body.messages as { content: string }[])[1].content.split('\n').at(-1)!),
    ).toEqual([{ id: 1, text: 'Hello' }]);
  });

  it('prefers Claude when its key is set', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
    vi.resetModules();
    vi.doMock('./anthropic', async (original) => ({
      ...(await original<typeof import('./anthropic')>()),
      runDocumentTask: async () => ({ segments: [{ text: 'from Claude', citations: [] }], truncated: false }),
    }));
    const { runDocumentTask } = await import('./provider');
    expect((await runDocumentTask({ documents: docs, task: 'study' })).segments[0].text).toBe('from Claude');
    expect(sent).toHaveLength(0);
    vi.doUnmock('./anthropic');
  });
});
