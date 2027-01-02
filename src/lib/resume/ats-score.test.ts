import { describe, expect, it } from 'vitest';
import { scoreResume, type AtsInput } from './ats-score';
import { emptyResume, resumeToText, type Resume } from './model';

const strong: Resume = {
  ...emptyResume(),
  name: 'Daniel Price',
  headline: 'Financial Analyst',
  email: 'daniel.price@example.com',
  phone: '+1 555 0147',
  location: 'Chicago, IL',
  summary:
    'Detail-oriented financial analyst with five years of experience in budgeting, forecasting and variance analysis for manufacturing companies. Known for clear reporting and a reliable month-end close.',
  experience: [
    {
      title: 'Senior Financial Analyst',
      org: 'Granite Ridge Manufacturing',
      start: '2022',
      end: 'Present',
      bullets: [
        'Own the $48M annual budget of four plants and present monthly variance reports to the CFO',
        'Rebuilt the forecasting model, cutting forecast error from 9% to 4%',
        'Automated 30 recurring reports with Power BI and SQL, saving 20 hours a month',
        'Led a team of three analysts through two successful year-end audits',
      ],
    },
    {
      title: 'Financial Analyst',
      org: 'Alder & Finch Consulting',
      start: '2019',
      end: '2022',
      bullets: [
        'Built financial models for 15 client projects in retail and logistics',
        'Supported due diligence for two acquisitions worth $120M in total',
        'Reduced month-end close time from 9 days to 6 days with a shared checklist',
        'Presented quarterly results to 40 stakeholders across five regions',
      ],
    },
    {
      title: 'Finance Intern',
      org: 'Northwind Retail',
      start: '2018',
      end: '2019',
      bullets: [
        'Reconciled 1,200 supplier invoices and fixed 35 posting errors',
        'Created a cash-flow dashboard used by the finance director every week',
        'Analysed pricing data for 300 products and proposed 12 margin improvements',
      ],
    },
  ],
  education: [
    {
      title: 'B.Sc. Finance',
      org: 'Westbrook University',
      start: '2015',
      end: '2019',
      bullets: [],
      details:
        'Graduated with honours; president of the Investment Club and winner of the 2018 case competition.',
    },
  ],
  skills: ['Financial modelling', 'Forecasting', 'Excel', 'Power BI', 'SQL', 'SAP', 'IFRS', 'Budgeting'],
  languages: ['English (native)', 'Spanish (fluent)'],
  certifications: ['CFA Level II candidate', 'Financial Modeling & Valuation Analyst'],
};
const textOf = (r: Resume) => resumeToText(r);
const input = (over: Partial<AtsInput> = {}): AtsInput => ({
  text: textOf(strong),
  pages: 1,
  hasTextLayer: true,
  ...over,
});
const check = (res: ReturnType<typeof scoreResume>, id: string) => res.checks.find((c) => c.id === id)!;

describe('scoreResume', () => {
  it('rates a strong resume at 80 or more with weights summing to 100', () => {
    const res = scoreResume(input());
    expect(res.checks.map((c) => c.max).reduce((a, b) => a + b, 0)).toBe(100);
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.checks.filter((c) => c.status === 'fail')).toEqual([]);
  });

  it('fails a picture-only file and caps the score at 30', () => {
    const res = scoreResume(input({ hasTextLayer: false, text: '' }));
    expect(check(res, 'readable').status).toBe('fail');
    expect(res.score).toBeLessThanOrEqual(30);
    expect(scoreResume(input({ hasTextLayer: false })).score).toBeLessThanOrEqual(30);
  });

  it('warns about two columns side by side, not about a single column', () => {
    const single = Array.from({ length: 12 }, (_, i) => ({
      x: 56,
      y: 100 + i * 14,
      page: 1,
      text: 'A line of resume text here',
    }));
    expect(check(scoreResume(input({ lines: single })), 'columns').status).toBe('pass');
    const two = single.flatMap((l) => [l, { ...l, x: 330 }]);
    expect(check(scoreResume(input({ lines: two })), 'columns').status).toBe('warn');
    expect(check(scoreResume(input({ twoColumns: true })), 'columns').status).toBe('warn');
    expect(check(scoreResume(input({ tables: 2 })), 'columns').status).toBe('warn');
  });

  it('fails the contact check without an email and points at the email field', () => {
    const res = scoreResume(input({ text: textOf({ ...strong, email: '' }) }));
    expect(check(res, 'contact')).toMatchObject({ status: 'fail', field: 'email' });
  });

  it('does not take a year range for a phone number', () => {
    const res = scoreResume(input({ text: textOf({ ...strong, phone: '' }) }));
    expect(check(res, 'contact')).toMatchObject({ key: 'contact.missing' });
    expect(String(check(res, 'contact').params?.list)).toContain('phone');
  });

  it('lists job-ad keywords the resume lacks', () => {
    const res = scoreResume(
      input({ jobAd: 'We need a Kubernetes and SQL expert. Kubernetes experience is a must; SQL too.' }),
    );
    expect(res.missing).toContain('kubernetes');
    expect(res.matched).toContain('sql');
    expect(check(res, 'keywords').key).toBe('keywords.foundMissing');
    expect(String(check(res, 'keywords').params?.missing)).toMatch(/kubernetes/);
  });

  it('flags missing headings, weak bullets, mixed dates, gaps and length', () => {
    expect(check(scoreResume(input({ text: 'Daniel Price\nHello world' })), 'sections').status).toBe('fail');
    const weak = textOf({
      ...strong,
      experience: [
        {
          title: 'Analyst',
          org: 'Acme',
          start: '2020',
          end: '2022',
          bullets: ['Responsible for many things', 'Worked on reports'],
        },
      ],
    });
    expect(check(scoreResume(input({ text: weak })), 'bullets').status).not.toBe('pass');
    expect(check(scoreResume(input({ text: 'Jobs\nAnalyst Jan 2019 – 2021' })), 'dates').status).toBe('warn');
    expect(
      check(scoreResume(input({ text: 'Analyst 2012 – 2013\nManager 2018 – 2020' })), 'dates').status,
    ).toBe('warn');
    expect(check(scoreResume(input({ text: 'Analyst 2021 – 2018' })), 'dates').status).toBe('fail');
    expect(check(scoreResume(input({ pages: 4 })), 'length').points).toBeLessThan(10);
  });

  it('reads French headings and dates', () => {
    const fr =
      'Jeanne Martin\njeanne@example.fr | 06 12 34 56 78 | Lyon, France\nExpérience professionnelle\nChef de projet, Acme janvier 2020 – Présent\n• Dirigé une équipe de 5 personnes\nFormation\nMaster, Université de Lyon 2016 – 2018\nCompétences\nGestion, Excel';
    const res = scoreResume(input({ text: fr }));
    expect(check(res, 'sections').status).toBe('pass');
    expect(check(res, 'dates').status).not.toBe('fail');
  });
});

describe('headings as text readers see them', () => {
  const text = [
    'Jane Doe',
    'jane@example.com · +1 555 0100 · Austin, TX',
    'S U M M A R Y',
    'Data analyst with five years of experience.',
    'About me SKILLS',
    'Teaching experience',
    'Analyst, Acme 2020 – Present',
    'Education LANGUAGES',
    'B.Sc. Statistics, Westbrook University 2014 – 2018',
  ].join('\n');

  it('reads letter-spaced headings, two headings on one row and "<something> experience"', () => {
    const res = scoreResume({ text, pages: 1, hasTextLayer: true });
    expect(check(res, 'sections').status).toBe('pass');
    expect(check(res, 'length').key).not.toBe('length.noSummary');
  });

  it('does not take an ordinary sentence for a heading', () => {
    const res = scoreResume({
      text: 'Jane Doe\nLooking for experience in data.\nGood skills',
      pages: 1,
      hasTextLayer: true,
    });
    expect(check(res, 'sections').key).toBe('sections.missing');
  });
});
