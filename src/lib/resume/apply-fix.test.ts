import { describe, expect, it } from 'vitest';
import { applyFix } from './apply-fix';
import { emptyResume, type Resume } from './model';

const r: Resume = {
  ...emptyResume(),
  name: 'Jane Doe',
  summary: 'Hard working person who likes teams.',
  experience: [
    { title: 'Analyst', org: 'Acme', bullets: ['Worked on reports', 'Led a team of 3'] },
    { title: 'Intern', org: 'Beta', bullets: ['Worked on reports'] },
  ],
  skills: ['Excel', 'SQL'],
};

describe('applyFix', () => {
  it('replaces a bullet, the first match only', () => {
    const next = applyFix(r, 'Worked on reports', 'Cut report time by [X%]')!;
    expect(next.experience[0].bullets[0]).toBe('Cut report time by [X%]');
    expect(next.experience[1].bullets[0]).toBe('Worked on reports');
    expect(r.experience[0].bullets[0]).toBe('Worked on reports'); // input untouched
  });

  it('replaces text inside the summary, a title or a list item', () => {
    expect(applyFix(r, 'Hard working person', 'Finance analyst')!.summary).toBe(
      'Finance analyst who likes teams.',
    );
    expect(applyFix(r, 'Intern', 'Analyst Intern')!.experience[1].title).toBe('Analyst Intern');
    expect(applyFix(r, 'SQL', 'SQL (advanced)')!.skills).toEqual(['Excel', 'SQL (advanced)']);
  });

  it('undoes a fix by swapping the texts back', () => {
    const fixed = applyFix(r, 'Worked on reports', 'Cut report time by [X%]')!;
    expect(applyFix(fixed, 'Cut report time by [X%]', 'Worked on reports')).toEqual(r);
  });

  it('returns null when the text is not in the form or is empty', () => {
    expect(applyFix(r, 'Not there', 'x')).toBeNull();
    expect(applyFix(r, '  ', 'x')).toBeNull();
  });
});
