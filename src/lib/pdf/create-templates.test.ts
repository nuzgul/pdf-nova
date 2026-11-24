import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import samplesEn from '@/features/create/samples/en';
import samplesFr from '@/features/create/samples/fr';
import samplesEs from '@/features/create/samples/es';
import samplesDe from '@/features/create/samples/de';
import samplesIt from '@/features/create/samples/it';
import { applySample, type SampleSet } from '@/features/create/templates';
import en from '@/i18n/messages/en/workspaces/create';
import { PLANS } from '@/lib/entitlements/plans';
import { nodeFaces } from '../../../scripts/templates/faces';
import { createDocument, type CreateDocumentOptions } from './create';
import { TEMPLATE_DESIGNS, designOf, type TemplateDesign } from './create-designs';
import { parseBody } from './create-layout';
import { woffToSfnt } from './woff2';

const base: CreateDocumentOptions = {
  template: 'letter',
  title: '',
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: '#000000',
  invoice: { number: '1', currency: 'USD', items: [] },
};
const options = (
  d: TemplateDesign,
  samples: SampleSet = samplesEn,
  extra: Partial<CreateDocumentOptions> = {},
) => ({
  ...applySample(base, d, samples[d.id]),
  faces: nodeFaces(d),
  ...extra,
});
// 1×1 PNG.
const PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0),
);

/** Every text run of every page, with its box, read back by pdf.js. */
async function textRuns(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const pdf = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const runs: { page: number; text: string; x: number; y: number; w: number; W: number; H: number }[] = [];
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const [, , W, H] = page.view;
    for (const item of (await page.getTextContent()).items)
      if ('str' in item && item.str.trim())
        runs.push({
          page: p,
          text: item.str,
          x: item.transform[4],
          y: item.transform[5],
          w: item.width,
          W,
          H,
        });
  }
  await pdf.loadingTask.destroy();
  return runs;
}
function expectInsidePages(runs: Awaited<ReturnType<typeof textRuns>>) {
  const outside = runs.filter((r) => r.x < 0 || r.x + r.w > r.W + 0.5 || r.y < 8 || r.y > r.H - 4);
  expect(outside.map((r) => `${r.page}: ${r.text}`)).toEqual([]);
}

describe('Create PDF template catalogue', () => {
  it('has 5 Free and 7 Pro designs per type (8 Pro resumes), each with a name, sample and thumbnail', () => {
    for (const kind of ['letter', 'resume', 'report', 'invoice'] as const) {
      const designs = TEMPLATE_DESIGNS.filter((d) => d.kind === kind);
      expect(designs.filter((d) => d.tier === 'free')).toHaveLength(5);
      expect(designs.filter((d) => d.tier === 'pro')).toHaveLength(kind === 'resume' ? 8 : 7);
    }
    expect(new Set(TEMPLATE_DESIGNS.map((d) => d.id)).size).toBe(49);
    for (const d of TEMPLATE_DESIGNS) {
      expect((en.templates.names as Record<string, string>)[d.id], d.id).toBeTruthy();
      expect(samplesEn[d.id], d.id).toBeTruthy();
      expect(existsSync(`public/templates/${d.id}.webp`), d.id).toBe(true);
    }
    for (const set of [samplesFr, samplesEs, samplesDe, samplesIt])
      expect(Object.keys(set).sort()).toEqual(Object.keys(samplesEn).sort());
  });

  it('unlocks Pro templates only in the paid plans', () => {
    expect(PLANS.free.features).not.toContain('create.templates-pro');
    expect(PLANS.pro.features).toContain('create.templates-pro');
    expect(PLANS.enterprise.features).toContain('create.templates-pro');
  });

  it('creates every template as a valid PDF with all text inside the pages', async () => {
    for (const d of TEMPLATE_DESIGNS) {
      const bytes = await createDocument(options(d));
      const doc = await PDFDocument.load(bytes);
      expect(doc.getPageCount(), d.id).toBeGreaterThanOrEqual(d.cover ? 2 : 1);
      const runs = await textRuns(bytes);
      expect(runs.length, d.id).toBeGreaterThan(10);
      expectInsidePages(runs);
    }
  }, 240_000);

  it.each([
    ['fr', samplesFr],
    ['es', samplesEs],
    ['de', samplesDe],
    ['it', samplesIt],
  ])(
    'creates every template with the %s sample text (all characters in the fonts)',
    async (locale, samples) => {
      for (const d of TEMPLATE_DESIGNS) {
        const bytes = await createDocument(options(d, samples, { locale }));
        expect((await PDFDocument.load(bytes)).getPageCount(), d.id).toBeGreaterThanOrEqual(1);
      }
    },
    240_000,
  );

  it('falls back to the standard fonts when the library faces are not given', async () => {
    const d = designOf('resume-executive')!;
    const bytes = await createDocument({ ...options(d), faces: undefined });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });

  it('paginates long content in one- and two-column designs without leaving the page', async () => {
    const section = [
      '# Section',
      '## Entry title that is fairly long | 2020 – 2026',
      'A paragraph with a very-long-unbreakable-token-' + 'x'.repeat(300) + ' and more words. '.repeat(20),
      '- A bullet point that wraps over more than one line because it is long enough to wrap twice.',
      '- Skill [70%]',
      '1. Numbered',
      '> A callout. '.repeat(40),
      '| Name | Value | Note |',
      '| Row | 1,200 | ' + 'Long cell text '.repeat(200) + '|',
      '| Row | 3% | short |',
      '! 42% | Growth',
      '! $1.2M | Revenue',
      '',
    ].join('\n');
    for (const id of [
      'report-annual',
      'resume-executive',
      'resume-elegant',
      'letter-sidebar',
      'report-kpi',
    ]) {
      const d = designOf(id)!;
      const body = `# Side\n- Skill [50%]\n${'Side text line\n'.repeat(120)}---\n${section.repeat(12)}`;
      const bytes = await createDocument(options(d, samplesEn, { body }));
      expect((await PDFDocument.load(bytes)).getPageCount(), id).toBeGreaterThan(4);
      expectInsidePages(await textRuns(bytes));
    }
  }, 120_000);

  it('computes invoice totals with discount and tax in the page language', async () => {
    const d = designOf('invoice-product')!;
    const text = (await textRuns(await createDocument(options(d)))).map((r) => r.text).join(' ');
    // 1,536.00 − 5% (76.80) = 1,459.20; + 8% tax (116.74) = 1,575.94
    expect(text).toContain('1,536.00');
    expect(text).toContain('-76.80');
    expect(text).toContain('116.74');
    expect(text).toContain('1,575.94 USD');
    const fr = (
      await textRuns(
        await createDocument(options(d, samplesFr, { locale: 'fr', labels: { total: 'Total TTC' } })),
      )
    )
      .map((r) => r.text)
      .join(' ');
    expect(fr).toMatch(/1\s575,94 EUR/);
    await expect(
      createDocument(options(d, samplesEn, { invoice: { ...samplesEn[d.id].invoice!, taxRate: 101 } })),
    ).rejects.toThrow(/numbers/i);
  });

  it('prints per-line rates, a breakdown per rate, shipping, tax IDs, payment, signature and stamp', async () => {
    const d = designOf('invoice-classic')!;
    const invoice = {
      number: '7',
      currency: 'EUR',
      issueDate: '2026-11-24',
      billTo: 'Client SA',
      items: [
        { description: 'Design', quantity: 2, price: 10, taxRate: 20 },
        { description: 'Book', quantity: 1, price: 5.5, taxRate: 5.5 },
      ],
      shipping: 5,
      taxName: 'TVA',
      seller: { email: 'me@example.test', taxId: 'FR123' },
      clientTaxId: 'FR999',
      payment: 'IBAN FR76 0000',
      exemptNote: 'Reverse charge',
      signature: { png: PNG, width: 1, height: 1 },
      stamp: { bytes: PNG, size: 80 },
    };
    const bytes = await createDocument(options(d, samplesEn, { invoice, locale: 'en' }));
    const text = (await textRuns(bytes)).map((r) => r.text).join(' ');
    // 25.50 + shipping 5.00 at 20 % → TVA 20 %: (20 + 5) × 20 % = 5.00; TVA 5.5 %: 0.30; total 35.80
    for (const part of [
      'TVA (20%)',
      'TVA (5.5%)',
      'Shipping',
      'FR123',
      'FR999',
      'IBAN FR76 0000',
      'Reverse charge',
    ])
      expect(text, part).toContain(part);
    expect(text).toContain('35.80 EUR');
    expectInsidePages(await textRuns(bytes));
    await expect(
      createDocument(
        options(d, samplesEn, { invoice: { ...invoice, stamp: { bytes: new Uint8Array(9), size: 80 } } }),
      ),
    ).rejects.toThrow();
    await expect(
      createDocument(
        options(d, samplesEn, {
          invoice: { ...invoice, items: [{ description: 'x', quantity: 1, price: 1, taxRate: 101 }] },
        }),
      ),
    ).rejects.toThrow(/numbers/i);
  });

  it('embeds PNG pictures and rejects anything that is not a PNG or JPG under 5 MB', async () => {
    for (const id of ['resume-executive', 'letter-executive', 'invoice-agency', 'report-annual']) {
      const bytes = await createDocument(options(designOf(id)!, samplesEn, { image: PNG }));
      expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(1);
    }
    const d = designOf('resume-designer')!;
    await expect(
      createDocument(options(d, samplesEn, { image: new TextEncoder().encode('<svg/>') })),
    ).rejects.toThrow(/PNG or JPG|createImage/);
    const broken = PNG.slice(0, 20);
    await expect(createDocument(options(d, samplesEn, { image: broken }))).rejects.toThrow(
      /PNG or JPG|createImage/,
    );
    const huge = new Uint8Array(5 * 1024 * 1024 + 1);
    huge.set(PNG);
    await expect(createDocument(options(d, samplesEn, { image: huge }))).rejects.toThrow(
      /PNG or JPG|createImage/,
    );
  });
});

describe('Create PDF body syntax', () => {
  it('parses headings, entries, bullets, meters, callouts, tables, figures and the column split', () => {
    const { side, main } = parseBody(
      [
        '# Skills',
        '- TypeScript [90%]',
        '---',
        '# Experience',
        '## Engineer, Lumen | 2022 – Present',
        '- Built things',
        '2. Second',
        '> First line',
        '> second line',
        '| A | B |',
        '|---|---|',
        '| 1 | 2 |',
        '! 42% | Growth',
        '! 3 | Teams',
        '',
        '',
        'Text',
        '---',
      ].join('\n'),
      true,
    );
    expect(side).toEqual([
      { t: 'heading', text: 'Skills' },
      { t: 'meter', label: 'TypeScript', value: 0.9 },
    ]);
    expect(main).toEqual([
      { t: 'heading', text: 'Experience' },
      { t: 'entry', title: 'Engineer, Lumen', meta: '2022 – Present' },
      { t: 'bullet', text: 'Built things' },
      { t: 'bullet', text: 'Second', n: '2.' },
      { t: 'callout', text: 'First line\nsecond line' },
      {
        t: 'table',
        rows: [
          ['A', 'B'],
          ['1', '2'],
        ],
      },
      {
        t: 'stats',
        items: [
          { value: '42%', label: 'Growth' },
          { value: '3', label: 'Teams' },
        ],
      },
      { t: 'gap' },
      { t: 'text', text: 'Text' },
      { t: 'rule' },
    ]);
    expect(parseBody('---\nA').main).toEqual([{ t: 'rule' }, { t: 'text', text: 'A' }]);
  });

  it('turns a WOFF face into an equivalent plain font program', () => {
    const woff = new Uint8Array(readFileSync('public/fonts/library/lora/lora-400-normal.woff'));
    const sfnt = woffToSfnt(woff);
    expect(new DataView(sfnt.buffer).getUint32(0)).toBe(0x00010000);
    expect(woffToSfnt(sfnt)).toBe(sfnt);
    expect(() => woffToSfnt(woff.slice(0, 200))).toThrow();
  });
});
