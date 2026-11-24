import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  plan: 'free' as 'free' | 'pro',
  configured: true,
  answer: '',
  capped: false,
  tasks: 0,
}));
vi.mock('@/services/api/rate-limit', () => ({ assertRateLimit: () => {}, assertAccountRateLimit: () => {} }));
vi.mock('@/services/api/subject', () => ({
  resolveRequester: async () => ({ subject: { planId: state.plan }, userId: null }),
}));
vi.mock('@/services/api/capacity', () => ({
  AI_SLOTS_PER_CLIENT: 2,
  aiClient: () => undefined,
  withCapacity: async (_pool: string, run: () => Promise<unknown>) => run(),
}));
vi.mock('@/services/admin/usage', () => ({
  trackUsage: async (_: unknown, run: () => Promise<unknown>) => run(),
}));
vi.mock('@/services/admin/enforce', () => ({
  assertToolOpen: async () => {},
  assertAiAllowance: async () => {},
  assertAiCap: async () => {
    if (state.capped) {
      const { ApiError } = await import('@/services/api/errors');
      throw new ApiError('RATE_LIMITED', 'api.aiBusy');
    }
  },
}));
vi.mock('@/services/ai/provider', () => ({
  isAiConfigured: () => state.configured,
  runJsonTask: async () => {
    state.tasks++;
    return state.answer;
  },
}));

import { POST } from './route';

const post = (body: unknown) =>
  POST(
    new Request('http://localhost/api/ai/resume', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
const review = { mode: 'review', text: 'Jane Doe\nExperience\n• Worked on reports', locale: 'en' };

beforeEach(() => {
  Object.assign(state, { plan: 'free', configured: true, capped: false, tasks: 0 });
  state.answer = JSON.stringify({
    summary: 'Weak bullets.',
    weakPoints: [
      {
        section: 'experience',
        severity: 'high',
        issue: 'No result',
        original: 'Worked on reports',
        suggestion: 'Cut report time by [X%]',
      },
    ],
  });
});

describe('POST /api/ai/resume', () => {
  it('refuses the Free plan on the server, before any model call', async () => {
    const res = await post(review);
    expect(res.status).toBe(402);
    expect((await res.json()).error.code).toBe('UPGRADE_REQUIRED');
    expect(state.tasks).toBe(0);
  });

  it('answers 503 when no AI provider is configured', async () => {
    state.plan = 'pro';
    state.configured = false;
    expect((await post(review)).status).toBe(503);
  });

  it('returns the review for a Pro plan', async () => {
    state.plan = 'pro';
    const res = await post(review);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({
      mode: 'review',
      review: { summary: 'Weak bullets.', weakPoints: [{ severity: 'high', original: 'Worked on reports' }] },
    });
    expect(state.tasks).toBe(1);
  });

  it('imports a resume as the form schema', async () => {
    state.plan = 'pro';
    state.answer = JSON.stringify({ name: 'Jane Doe', skills: ['SQL'] });
    const res = await post({ mode: 'import', text: 'Jane Doe SQL' });
    expect(await res.json()).toMatchObject({
      mode: 'import',
      resume: { name: 'Jane Doe', skills: ['SQL'], experience: [] },
    });
  });

  it('rejects bad bodies and over-long text', async () => {
    state.plan = 'pro';
    expect((await post('{nope')).status).toBe(400);
    expect((await post({ mode: 'review', text: '' })).status).toBe(400);
    expect((await post({ mode: 'review', text: 'x'.repeat(40_001) })).status).toBe(413);
    expect(state.tasks).toBe(0);
  });

  it('reports a model that never returns JSON as a provider error', async () => {
    state.plan = 'pro';
    state.answer = 'sorry';
    expect((await post(review)).status).toBe(502);
    expect(state.tasks).toBe(2);
  });

  it('respects the daily AI cap', async () => {
    state.plan = 'pro';
    state.capped = true;
    expect((await post(review)).status).toBe(429);
  });
});
