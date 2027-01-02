/**
 * Style fidelity of Edit Text on hard cases: each PDF is edited the editor's way (detect, lift, change a few
 * letters, export), then compared pixel by pixel with a reference PDF that draws the edited text natively in the
 * original style (outlined text, colours per word, superscripts, letter spacing, slanted text, form XObjects,
 * Type3 fonts…). The original must be gone from the page content, and the app's own after-save check must pass.
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFName, StandardFonts, type PDFRef } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';
import { changedPixels, inspectPdf, renderPage } from '../../../tests/support/pdf-inspect';
import { chromiumType3 } from '../../../tests/support/type3-font';
import { FONT_REGISTRY, libraryFontUrl } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { liftRun, normalizeObject, sourceChoices } from './lift';
import { textRunsFromPage } from './text-runs';
import { verifyTextExportBytes } from './verify-export';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
});
const opts = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});

function face(choice: FontChoice): EmbeddedFont | undefined {
  if (choice.source !== 'library') return undefined;
  const f = FONT_REGISTRY.find((entry) => entry.name === choice.family)!;
  const file = `public/fonts/library/${libraryFontUrl(f, choice.weight, choice.italic).split('/fonts/library/')[1]}`;
  return {
    id: `${f.name}-${choice.weight}-${choice.italic}`,
    name: f.name,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: choice.weight >= 600,
    italic: choice.italic,
    library: true,
    weight: choice.weight,
  };
}

interface Built {
  content: (t: string) => string;
  form?: (t: string) => string;
}
type Fonts = Record<string, PDFRef>;

async function build(
  make: (fonts: Fonts) => Built,
  text: string,
  extra?: (doc: PDFDocument) => Promise<Fonts>,
) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const fonts: Fonts = {
    F1: (await doc.embedFont(StandardFonts.Helvetica)).ref,
    F2: (await doc.embedFont(StandardFonts.HelveticaBold)).ref,
    F3: (await doc.embedFont(StandardFonts.TimesRoman)).ref,
    ...(extra ? await extra(doc) : {}),
  };
  const page = doc.addPage([400, 300]);
  const b = make(fonts);
  const xobj: Record<string, PDFRef> = {};
  if (b.form) {
    const form = doc.context.flateStream(b.form(text), {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: [0, 0, 400, 300],
      Resources: { Font: fonts },
    });
    xobj.X1 = doc.context.register(form);
  }
  page.node.set(PDFName.of('Resources'), doc.context.obj({ Font: fonts, XObject: xobj }));
  page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(b.content(text))));
  return doc.save();
}

async function type3(doc: PDFDocument): Promise<Fonts> {
  const glyph = (w: number, body: string) =>
    doc.context.register(doc.context.flateStream(`${w} 0 0 0 ${w} 700 d1 ${body}`));
  const procs = {
    a: glyph(600, '50 0 500 500 re f'),
    b: glyph(600, '50 0 100 700 re f 50 0 500 300 re f'),
    c: glyph(550, '50 0 450 100 re f 50 0 100 500 re f 50 400 450 100 re f'),
    space: doc.context.register(doc.context.flateStream('300 0 d0')),
  };
  const dict = doc.context.obj({
    Type: 'Font',
    Subtype: 'Type3',
    FontBBox: [0, 0, 700, 700],
    FontMatrix: [0.001, 0, 0, 0.001, 0, 0],
    CharProcs: procs,
    Encoding: { Type: 'Encoding', Differences: [32, 'space', 97, 'a', 'b', 'c'] },
    FirstChar: 32,
    LastChar: 99,
    Widths: [300, ...Array(64).fill(0), 600, 600, 550],
    Resources: {},
  });
  return { T3: doc.context.register(dict) };
}

const esc = (t: string) => t.replace(/[()\\]/g, (c) => `\\${c}`);

interface Case {
  name: string;
  from: string;
  to: string;
  make: (f: Fonts) => Built;
  extra?: (doc: PDFDocument) => Promise<Fonts>;
  edit?: [string, string];
  /** Changed pixels allowed against the reference at 2×: anti-aliasing of rotated glyphs. */
  tolerance?: number;
}

const CASES: Case[] = [
  {
    name: 'plain',
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({ content: (t) => `BT /F1 14 Tf 40 200 Td (${esc(t)}) Tj ET` }),
  },
  {
    name: 'form-xobject',
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({
      content: () => `q /X1 Do Q`,
      form: (t) => `BT /F1 14 Tf 40 200 Td (${esc(t)}) Tj ET`,
    }),
  },
  {
    name: 'form-xobject-scaled',
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({
      content: () => `q 0.8 0 0 0.8 20 10 cm /X1 Do Q`,
      form: (t) => `BT /F1 14 Tf 40 200 Td (${esc(t)}) Tj ET BT /F2 10 Tf 40 150 Td (Other text) Tj ET`,
    }),
  },
  {
    name: 'skewed',
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({ content: (t) => `BT /F1 14 Tf 1 0 0.21 1 40 200 Tm (${esc(t)}) Tj ET` }),
  },
  {
    name: 'rotated30',
    tolerance: 40,
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({ content: (t) => `BT /F1 14 Tf 0.866 0.5 -0.5 0.866 60 120 Tm (${esc(t)}) Tj ET` }),
  },
  {
    name: 'mixed-colour',
    from: 'Total due',
    to: 'Totla due',
    make: () => ({
      content: (t) =>
        `BT /F1 14 Tf 40 200 Td 0 0 1 rg (${esc(t.split(' ')[0])} ) Tj 1 0 0 rg (${esc(t.split(' ')[1])}) Tj ET`,
    }),
  },
  {
    name: 'mixed-colour-edit-red',
    from: 'Total due',
    to: 'Total deu',
    make: () => ({
      content: (t) =>
        `BT /F1 14 Tf 40 200 Td 0 0 1 rg (${esc(t.split(' ')[0])} ) Tj 1 0 0 rg (${esc(t.split(' ')[1])}) Tj ET`,
    }),
  },
  {
    name: 'mixed-tz',
    from: 'Name Value',
    to: 'Name Vlaue',
    make: () => ({
      content: (t) =>
        `BT /F2 14 Tf 40 200 Td (${esc(t.split(' ')[0])} ) Tj /F1 14 Tf 80 Tz (${esc(t.split(' ')[1])}) Tj ET`,
    }),
  },
  {
    name: 'rise',
    from: 'E = mc2 here',
    to: 'E = cm2 here',
    edit: ['E = mc', 'E = cm'],
    make: () => ({
      content: (t) => {
        const [a, b] = [t.slice(0, 6), t.slice(7)];
        return `BT /F3 14 Tf 40 200 Td (${esc(a)}) Tj /F3 9 Tf 5 Ts (2) Tj 0 Ts /F3 14 Tf (${esc(b)}) Tj ET`;
      },
    }),
  },
  {
    name: 'stroke-text',
    from: 'Outline title',
    to: 'Outlien title',
    make: () => ({ content: (t) => `BT /F2 20 Tf 1 Tr 0.8 w 0 0.5 0 RG 40 200 Td (${esc(t)}) Tj ET` }),
  },
  {
    name: 'fill-stroke-text',
    from: 'Outline title',
    to: 'Outlien title',
    make: () => ({
      content: (t) => `BT /F2 20 Tf 2 Tr 1.2 w 1 0 0 RG 0 0 1 rg 40 200 Td (${esc(t)}) Tj ET`,
    }),
  },
  {
    name: 'scaled-ctm',
    from: 'Quarterly report',
    to: 'Quartelry report',
    make: () => ({ content: (t) => `q 2 0 0 2 0 0 cm BT /F1 7 Tf 20 100 Td (${esc(t)}) Tj ET Q` }),
  },
  {
    name: 'tc-tw',
    from: 'Spaced out words',
    to: 'Spaced otu words',
    make: () => ({ content: (t) => `BT /F1 12 Tf 1.5 Tc 4 Tw 40 200 Td (${esc(t)}) Tj ET` }),
  },
  {
    name: 'type3',
    from: 'abc cab',
    to: 'acb cab',
    make: () => ({ content: (t) => `BT /T3 20 Tf 40 200 Td (${esc(t)}) Tj ET` }),
    extra: type3,
  },
  {
    // A letter the line does not hold is written with the font's own glyph for it.
    name: 'type3-chromium',
    from: 'abc cab',
    to: 'abd cadb',
    make: () => ({ content: (t) => `BT /T3 20 Tf 40 200 Td (${esc(t)}) Tj ET` }),
    extra: async (doc) => ({ T3: chromiumType3(doc) }),
  },
  {
    name: 'rise-small',
    from: 'Item 1 note here',
    to: 'Item 1 ntoe here',
    edit: ['note', 'ntoe'],
    make: () => ({
      content: (t) =>
        `BT /F1 12 Tf 40 200 Td (${esc(t.slice(0, 4))}) Tj /F1 8 Tf 3 Ts (1) Tj 0 Ts /F1 12 Tf (${esc(t.slice(6))}) Tj ET`,
    }),
  },
  {
    name: 'sub-small',
    from: 'H2O is water',
    to: 'H2O si water',
    edit: ['is', 'si'],
    make: () => ({
      content: (t) =>
        `BT /F1 12 Tf 40 200 Td (H) Tj /F1 8 Tf -2 Ts (2) Tj 0 Ts /F1 12 Tf (${esc(t.slice(2))}) Tj ET`,
    }),
  },
  {
    name: 'rise-edit-before',
    from: 'Item 1 note here',
    to: 'Itme 1 note here',
    edit: ['Item', 'Itme'],
    make: () => ({
      content: (t) =>
        `BT /F1 12 Tf 40 200 Td (${esc(t.slice(0, 4))}) Tj /F1 8 Tf 3 Ts (1) Tj 0 Ts /F1 12 Tf (${esc(t.slice(6))}) Tj ET`,
    }),
  },
];

const squash = (t: string) => t.replace(/\s+/g, '');

describe('Edit Text keeps the original style on hard cases', () => {
  for (const c of CASES)
    it(c.name, async () => {
      const [from, to] = c.edit ?? [c.from, c.to];
      const original = await build(c.make, c.from, c.extra);
      const reference = await build(c.make, c.to, c.extra);
      const doc = await pdfjs.getDocument({ data: new Uint8Array(original), ...opts() }).promise;
      const runs = await textRunsFromPage(
        await doc.getPage(1),
        scanPage(await PDFDocument.load(original), 0),
        async () => pdfjs.OPS,
      );
      await doc.loadingTask.destroy();
      const run = runs.find((r) => r.text.includes(from));
      expect(run, runs.map((r) => r.text).join(' | ')).toBeDefined();
      expect(run!.removal?.method).toBe('content');
      const choice = resolveFont({
        sourceFont: run!.sourceFont,
        weight: run!.weight ?? 400,
        italic: run!.italic,
        font: run!.font,
        text: run!.text,
      });
      const lifted = liftRun(run!, {
        ids: { cover: 'c', text: 't' },
        page: 0,
        background: '#ffffff',
        choice,
        face: face(choice),
        pageRuns: runs,
        pageWidth: 400,
        sourceFaces: sourceChoices(run!).map((ch) => (ch ? face(ch) : undefined)),
      });
      const edited = normalizeObject({
        ...lifted.text,
        text: lifted.text.text.replace(from, to),
      }) as TextObject;
      const { pdf, kept } = await exportEdits(original, [lifted.cover, edited]);
      expect(kept).toEqual([]);

      // The new text is there and the original is gone from the page.
      const text = squash((await inspectPdf(pdf)).map((i) => i.str).join(''));
      expect(text).toContain(squash(to));
      expect(text).not.toContain(squash(from));
      // Drawn exactly as the reference draws the edited text in the original style.
      const diff = changedPixels(await renderPage(reference, 1, 2), await renderPage(pdf, 1, 2), 40);
      expect(diff).toBeLessThanOrEqual(c.tolerance ?? 0);
      const report = await verifyTextExportBytes(pdfjs, { output: pdf, original }, [edited], {}, opts());
      expect(report.problems, JSON.stringify(report.problems)).toEqual([]);
    });
});
