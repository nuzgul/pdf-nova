import { describe, expect, it } from 'vitest';
import samples from '@/features/create/samples/en';
import { fromCreateBody, resumeToText, toCreateFields } from './model';
import { sectionOf, startsWithActionVerb } from './keywords';

const classic = samples['resume-classic'];
const parsed = () => fromCreateBody(classic.title, classic.subtitle, classic.body);

describe('resume model', () => {
  it('reads the resume-classic sample into the form fields', () => {
    const r = parsed();
    expect(r).toMatchObject({
      name: 'Daniel Price',
      headline: 'Financial Analyst',
      email: 'daniel.price@example.com',
      phone: '+1 555 0147',
      location: 'Chicago, IL',
    });
    expect(r.experience).toHaveLength(2);
    expect(r.experience[0]).toMatchObject({
      title: 'Senior Financial Analyst',
      org: 'Granite Ridge Manufacturing',
      start: '2022',
      end: 'Present',
    });
    expect(r.experience[0].bullets).toHaveLength(3);
    expect(r.education[0].details).toMatch(/^Graduated with honours/);
    expect(r.skills).toHaveLength(7);
    expect(r.certifications).toHaveLength(2);
  });

  it('round-trips: form → create fields → form', () => {
    const r = parsed();
    for (const side of [false, true]) {
      const f = toCreateFields(r, undefined, { side });
      expect(fromCreateBody(f.title, f.subtitle, f.body)).toEqual(r);
    }
  });

  it('puts skills, languages and certifications above --- for two-column designs', () => {
    const body = toCreateFields(parsed(), undefined, { side: true }).body;
    expect(body.indexOf('# Skills')).toBeLessThan(body.indexOf('---'));
    expect(body.indexOf('---')).toBeLessThan(body.indexOf('# Experience'));
    expect(toCreateFields(parsed()).body).not.toContain('---');
  });

  it('keeps location and one-line text safe for the design syntax', () => {
    const r = parsed();
    r.experience[0].location = 'Chicago, IL';
    r.experience[0].bullets = ['Cut costs\nby 10%'];
    r.summary = '- not a bullet\n# not a heading';
    const f = toCreateFields(r);
    expect(f.body).toContain('Granite Ridge Manufacturing (Chicago, IL) | 2022 – Present');
    expect(f.body).toContain('- Cut costs by 10%');
    expect(f.body).toContain('# Summary\nnot a bullet\nnot a heading');
    expect(fromCreateBody(f.title, f.subtitle, f.body).experience[0].location).toBe('Chicago, IL');
  });

  it('writes plain text with the headings and bullets', () => {
    const text = resumeToText(parsed());
    expect(text).toMatch(/^Daniel Price\nFinancial Analyst\n/);
    expect(text).toContain('\nExperience\n');
    expect(text).toContain('• Rebuilt the forecasting model');
  });
});

describe('resume word lists', () => {
  it('knows section headings in six languages', () => {
    expect(sectionOf('Work Experience:')).toBe('experience');
    expect(sectionOf('Expérience professionnelle')).toBe('experience');
    expect(sectionOf('Berufserfahrung')).toBe('experience');
    expect(sectionOf('Formazione')).toBe('education');
    expect(sectionOf('Habilidades')).toBe('skills');
    expect(sectionOf('الخبرة العملية')).toBe('experience');
    expect(sectionOf('Hobbies')).toBeNull();
  });

  it('spots action verbs', () => {
    expect(startsWithActionVerb('Led a team of five')).toBe(true);
    expect(startsWithActionVerb('• Développé une API')).toBe(true);
    expect(startsWithActionVerb('Responsible for sales')).toBe(false);
  });
});
