import { describe, expect, it } from 'vitest';
import { isBlank, parseDraft, sanitizeResume } from './draft';
import { emptyResume } from './model';

describe('resume draft', () => {
  it('reads a saved draft back and fills defaults', () => {
    const raw = JSON.stringify({
      resume: {
        ...emptyResume(),
        name: 'Jane',
        experience: [{ title: 'Analyst', org: 'Acme', bullets: ['a'], start: '2020' }],
      },
      design: 'resume-ats',
      accent: '#112233',
      pageSize: 'Letter',
    });
    expect(parseDraft(raw)).toMatchObject({ design: 'resume-ats', accent: '#112233', pageSize: 'Letter' });
    expect(parseDraft(raw)!.resume.experience[0]).toEqual({
      title: 'Analyst',
      org: 'Acme',
      bullets: ['a'],
      start: '2020',
    });
    expect(parseDraft(JSON.stringify({ resume: {} }))).toMatchObject({
      design: 'resume-classic',
      pageSize: 'A4',
    });
  });

  it('survives garbage without throwing', () => {
    expect(parseDraft(null)).toBeNull();
    expect(parseDraft('{nope')).toBeNull();
    expect(parseDraft('[]')).toBeNull();
    expect(
      sanitizeResume({ name: 5, skills: ['a', 3], experience: 'x', links: ['1', '2', '3', '4'] }),
    ).toMatchObject({
      name: '',
      skills: ['a'],
      experience: [],
      links: ['1', '2', '3'],
    });
  });

  it('tells a blank form from a filled one', () => {
    expect(isBlank(emptyResume())).toBe(true);
    expect(isBlank({ ...emptyResume(), skills: ['', ' '] })).toBe(true);
    expect(isBlank({ ...emptyResume(), skills: ['SQL'] })).toBe(false);
  });
});
