import { beforeEach, describe, expect, it, vi } from 'vitest';

const answers: string[] = [];
const calls: { system: string; user: string; maxTokens: number }[] = [];
vi.mock('./provider', () => ({
  runJsonTask: async (task: { system: string; user: string; maxTokens: number }) => {
    calls.push(task);
    return answers.shift() ?? '';
  },
}));

import { parseFix, parseImport, parseResumeRequest, parseReview, runResumeTask } from './resume';

const point = (over: Record<string, unknown> = {}) => ({
  section: 'experience',
  severity: 'high',
  issue: 'No result',
  original: 'Worked on reports',
  suggestion: 'Cut report time by [X%]',
  ...over,
});

beforeEach(() => {
  answers.length = 0;
  calls.length = 0;
});

describe('parseReview', () => {
  it('reads good JSON, also inside a code fence, and strips extra fields', () => {
    const json = JSON.stringify({ summary: 'Solid.', weakPoints: [{ ...point(), extra: 'x' }], other: 1 });
    for (const text of [json, '```json\n' + json + '\n```']) {
      expect(parseReview(text)).toEqual({ summary: 'Solid.', weakPoints: [point()] });
    }
  });

  it('cuts at 12 weak points, skips invalid ones and maps unknown sections to other', () => {
    const many = Array.from({ length: 15 }, (_, i) => point({ issue: `Issue ${i}` }));
    const review = parseReview(
      JSON.stringify({
        summary: '',
        weakPoints: [
          point({ severity: 'urgent' }),
          point({ suggestion: '' }),
          point({ section: 'hobbies' }),
          ...many,
        ],
      }),
    );
    expect(review.weakPoints).toHaveLength(12);
    expect(review.weakPoints[0].section).toBe('other');
  });

  it('throws on bad JSON or the wrong shape', () => {
    expect(() => parseReview('not json')).toThrow();
    expect(() => parseReview('{"summary":"x"}')).toThrow();
    expect(() => parseReview('{"weakPoints": [')).toThrow();
  });
});

describe('parseImport', () => {
  it('returns only the form schema, capped', () => {
    const r = parseImport(
      JSON.stringify({
        name: ' Jane Doe ',
        email: 'jane@example.com',
        links: ['a', 'b', 'c', 'd'],
        skills: ['SQL', '', 5, 'Excel'],
        experience: [
          { title: 'Analyst', org: 'Acme', start: '2020', end: 'Present', bullets: ['Cut costs'], evil: 1 },
          { title: '', org: '' },
        ],
        unknown: true,
      }),
    );
    expect(r.name).toBe('Jane Doe');
    expect(r.links).toHaveLength(3);
    expect(r.skills).toEqual(['SQL', 'Excel']);
    expect(r.experience).toEqual([
      { title: 'Analyst', org: 'Acme', start: '2020', end: 'Present', bullets: ['Cut costs'] },
    ]);
    expect(r).not.toHaveProperty('unknown');
  });

  it('throws on an answer with nothing in it', () => {
    expect(() => parseImport('{}')).toThrow();
    expect(() => parseImport('nope')).toThrow();
  });
});

describe('parseResumeRequest', () => {
  it('accepts review and import and drops the job ad for import', () => {
    expect(parseResumeRequest({ mode: 'review', text: 'x', jobAd: ' ad ', locale: 'fr' })).toMatchObject({
      jobAd: ' ad ',
      locale: 'fr',
    });
    expect(parseResumeRequest({ mode: 'import', text: 'x', jobAd: 'ad' }).jobAd).toBeUndefined();
    expect(parseResumeRequest({ mode: 'fix', text: 'x', jobAd: 'ad' }).jobAd).toBe('ad');
  });

  it('rejects other modes, empty or over-long text and a long job ad', () => {
    expect(() => parseResumeRequest({ mode: 'ask', text: 'x' })).toThrow();
    expect(() => parseResumeRequest({ mode: 'review', text: '  ' })).toThrow();
    expect(() => parseResumeRequest({ mode: 'review', text: 'x'.repeat(40_001) })).toThrow();
    expect(() => parseResumeRequest({ mode: 'review', text: 'x', jobAd: 'x'.repeat(8_001) })).toThrow();
    expect(() => parseResumeRequest(null)).toThrow();
  });
});

describe('runResumeTask', () => {
  it('trims the resume for the prompt and retries once on bad JSON', async () => {
    answers.push('oops', JSON.stringify({ summary: 'ok', weakPoints: [point()] }));
    const result = await runResumeTask({
      mode: 'review',
      text: 'R'.repeat(20_000),
      jobAd: 'J'.repeat(5_000),
    });
    expect(result).toMatchObject({ mode: 'review', review: { weakPoints: [{ issue: 'No result' }] } });
    expect(calls).toHaveLength(2);
    expect(calls[0].user.match(/R/g)).toHaveLength(12_000);
    expect(calls[0].user.match(/J/g)).toHaveLength(3_000);
  });

  it('gives up after one retry', async () => {
    answers.push('oops', 'still not json');
    await expect(runResumeTask({ mode: 'import', text: 'Jane' })).rejects.toMatchObject({
      code: 'PROVIDER_ERROR',
    });
    expect(calls).toHaveLength(2);
  });
});

describe('quick fix', () => {
  it('reads the rewritten resume and at most 12 change lines', () => {
    const fixed = parseFix(
      JSON.stringify({
        name: 'Jane Doe',
        experience: [{ title: 'Analyst', org: 'Acme', bullets: ['Cut report time by [X%]'] }],
        changes: ['Rewrote bullets', '', 7, ...Array.from({ length: 20 }, (_, i) => `Change ${i}`)],
      }),
    );
    expect(fixed.resume.experience[0].bullets).toEqual(['Cut report time by [X%]']);
    expect(fixed.changes[0]).toBe('Rewrote bullets');
    expect(fixed.changes).toHaveLength(12);
  });

  it('sends the job ad, forbids invented facts and returns mode fix', async () => {
    answers.push(JSON.stringify({ name: 'Jane', skills: ['SQL'], changes: ['Shorter summary'] }));
    const result = await runResumeTask({ mode: 'fix', text: 'Jane, SQL', jobAd: 'Needs SQL', locale: 'fr' });
    expect(result).toMatchObject({ mode: 'fix', resume: { name: 'Jane' }, changes: ['Shorter summary'] });
    expect(calls[0].user).toContain('<job_ad>');
    expect(calls[0].system).toContain('Never invent');
    expect(calls[0].system).toContain('page language: fr');
    expect(calls[0].maxTokens).toBe(4000);
  });
});
