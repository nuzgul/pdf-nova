import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// The provider is replaced at the SDK boundary: these tests check what PDF NOVA asks Claude for.
const calls: Record<string, unknown>[] = [];
let reply: { content: unknown[]; stop_reason: string } = { content: [], stop_reason: 'end_turn' };
vi.mock('@anthropic-ai/sdk', () => ({
  default: class {
    beta = {
      messages: {
        stream: (params: Record<string, unknown>) => {
          calls.push(params);
          return { finalMessage: async () => reply };
        },
      },
    };
  },
}));

beforeEach(() => {
  calls.length = 0;
  vi.stubEnv('ANTHROPIC_API_KEY', 'test-only');
  vi.stubEnv('AI_MODEL', undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe('Claude models (owner choice 2026-10-16)', () => {
  it('answers with Sonnet 5.5 and the server-side refusal fallback', async () => {
    const { runDocumentTask } = await import('./anthropic');
    reply = { content: [{ type: 'text', text: 'Overview.', citations: [] }], stop_reason: 'end_turn' };
    const result = await runDocumentTask({
      documents: [{ title: 'a.pdf', pages: [{ page: 1, text: 'Hello' }] }],
      task: 'summarize',
    });
    expect(result.segments[0].text).toBe('Overview.');
    expect(calls[0]).toMatchObject({ model: 'claude-sonnet-5-5', fallbacks: 'default' });
  }, 30_000); // the first import of the Anthropic SDK takes ~5 s on a busy Windows machine

  it('translates with Haiku 5.5, without the fallback Haiku does not support', async () => {
    const { translateItems } = await import('./anthropic');
    reply = {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ sourceLanguage: 'English', items: [{ id: 1, text: 'Bonjour' }] }),
        },
      ],
      stop_reason: 'end_turn',
    };
    const result = await translateItems({
      target: { code: 'fr', name: 'French', native: 'Français' },
      source: null,
      items: [{ id: 1, text: 'Hello' }],
    });
    expect(result.items).toEqual([{ id: 1, text: 'Bonjour' }]);
    expect(calls[0]).toMatchObject({ model: 'claude-haiku-5-5' });
    expect(calls[0]).not.toHaveProperty('fallbacks');
    expect(calls[0]).not.toHaveProperty('betas');
  });

  it('lets AI_MODEL override both', async () => {
    vi.stubEnv('AI_MODEL', 'claude-opus-5-5');
    const { runDocumentTask } = await import('./anthropic');
    reply = { content: [], stop_reason: 'end_turn' };
    await runDocumentTask({
      documents: [{ title: 'a.pdf', pages: [{ page: 1, text: 'x' }] }],
      task: 'study',
    });
    expect(calls[0]).toMatchObject({ model: 'claude-opus-5-5' });
  });
});
