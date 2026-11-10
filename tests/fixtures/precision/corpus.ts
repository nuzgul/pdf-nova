/**
 * Precision corpus for Edit Text (owner master prompt 2026-11-10): ~60 PDFs built in code, each with ONE target
 * line to edit and, for every case, a REFERENCE PDF that draws the edited line natively. The reference follows the
 * width policy of local-edit.ts (a different-width replacement moves the rest of its word; the next word gap
 * absorbs the difference when it stays between half and twice its width, else the rest of the line moves), worked
 * out here independently from the fonts' own metrics, never from the editor's code.
 *
 * Scenarios follow the prompt: A single letters, B numbers, C bold, D colours, E small/large sizes, F typography
 * (kerning, ligatures, custom encodings, symbols, Tc/Tw/Tz, rise, Type3), G accents and Arabic, H rotated/slanted,
 * I tables, J 30 pages with outline/link/form field/metadata, K scanned pages, Z drawing order and graphics state
 * (watermarks, opacity, clipping, images over text, tags, form XObjects). L (save, reopen, edit back) is in the test.
 */
import fontkit from '@pdf-lib/fontkit';
import {
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFString,
  StandardFonts,
  type PDFFont,
  type PDFRef,
} from 'pdf-lib';
import { fontSet, FONTS, measure, type FontId } from '../edit-text/make-fixtures';

/** A font of the corpus: a fixture font, or Helvetica with a custom encoding (A and B swapped). */
type CorpusFont = FontId | 'swapAB';

export interface Line {
  font: CorpusFont;
  size: number;
  x: number;
  y: number;
  text: string;
  /** TJ numbers before character index i (kerning, positioned gaps). */
  kern?: Record<number, number>;
  /** Paint and text state ops before the show (colour, Tr, w, Ts). Default `0 g`. */
  paint?: string;
  tc?: number;
  tw?: number;
  tz?: number;
  /** Text matrix a b c d (rotation, slant, scale); identity by default. */
  tm?: [number, number, number, number];
  /** Wrapped in `/P <</MCID n>> BDC … EMC` (tagged PDF). */
  mcid?: number;
  /** Drawn in a form XObject the page draws once. */
  inForm?: boolean;
}

interface PageDef {
  size?: [number, number];
  rotate?: number;
  /** Ops before the text object (cell backgrounds, borders) and after it (watermark, highlight, image). */
  before?: string;
  after?: string;
  /** Ops around the text object (clip path, opacity). */
  wrap?: [string, string];
  lines: Line[];
  /** A grey test image covering [x, y, w, h], drawn with `after` (`/Im1 Do` placed by the ops). */
  image?: boolean;
}

type Extra = 'outline' | 'link' | 'field' | 'tags' | 'info';

export interface Case {
  name: string;
  scenario: string;
  pages: PageDef[];
  /** Page (0-based) and line index on it; null for cases with nothing to edit (scans). */
  target: { page: number; line: number } | null;
  /** First occurrence of [0] in the target line becomes [1]. */
  edit: [string, string];
  /**
   * exact: renders exactly as the reference. standin: a letter the font's subset lacks (look-alike face, so only
   * the outside of the edited word and the text are checked). reflow: a paragraph the editor lays out again (RTL,
   * rotated): only the rest of the page and the text are checked. none: no editable text must be found.
   */
  expect?: 'exact' | 'standin' | 'reflow' | 'none';
  extras?: Extra[];
  /** ExtGState / ColorSpace resources for the page ops (GSa, GSm, CS0…). */
  resources?: 'gs' | 'separation';
}

/* ------------------------------------------------------------------------------------------- metrics */

const standard = new Map<string, PDFFont>();
let scratch: PDFDocument | undefined;
/** Width of one character in 1/1000 em, as a viewer reads it from the font. */
async function charWidth(font: CorpusFont, ch: string): Promise<number> {
  const id: FontId = font === 'swapAB' ? 'helvetica' : font;
  const def = FONTS[id];
  if (def.kind !== 'standard') return measure(id, ch, 1000);
  let f = standard.get(def.baseFont);
  if (!f) {
    scratch ??= await PDFDocument.create();
    standard.set(def.baseFont, (f = await scratch.embedFont(def.baseFont as StandardFonts)));
  }
  return f.widthOfTextAtSize(ch, 1000);
}

/** Whether Tw applies to a space in this font (single-byte codes only). */
const singleByte = (font: CorpusFont) => font === 'swapAB' || FONTS[font].kind !== 'type0';

/* ------------------------------------------------------------------------------------------- the edit */

/** Characters two strings share at the start and, after that, at the end (as local-edit.ts cuts a change). */
function common(a: string, b: string): [number, number] {
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a.at(-1 - s) === b.at(-1 - s)) s++;
  return [p, s];
}

/**
 * The edited line as the policy lays it out natively: the new text, its kerning moved with the text, and the TJ
 * number that makes the next word gap absorb the change of width when it can (0.5 to 2 times its width).
 */
export async function editedLine(
  line: Line,
  edit: [string, string],
): Promise<{ line: Line; absorbed: boolean }> {
  const before = line.text;
  const at = before.indexOf(edit[0]);
  if (at < 0) throw new Error(`"${edit[0]}" not in "${before}"`);
  const after = before.slice(0, at) + edit[1] + before.slice(at + edit[0].length);
  const [p, s] = common(before, after);
  const d = before.length - s;
  const removed = before.slice(p, d);
  const added = after.slice(p, after.length - s);
  const th = (line.tz ?? 100) / 100;
  const tc = line.tc ?? 0;
  const tw = singleByte(line.font) ? (line.tw ?? 0) : 0;
  // Text-space advance of characters and the displacement of TJ numbers.
  const adv = async (t: string) => {
    let w = 0;
    for (const ch of t)
      w += ((await charWidth(line.font, ch)) / 1000) * line.size + tc + (ch === ' ' ? tw : 0);
    return w * th;
  };
  const kernAt = (k: number) => (-(line.kern?.[k] ?? 0) / 1000) * line.size * th;
  const delta = (await adv(added)) - (await adv(removed));
  // Kerning keeps its place in the text.
  const kern: Record<number, number> = {};
  for (const [k, n] of Object.entries(line.kern ?? {})) {
    const i = Number(k);
    if (i <= p) kern[i] = n;
    else if (i >= d) kern[i + added.length - removed.length] = n;
  }
  let absorbed = false;
  const j = before.indexOf(' ', d);
  if (j >= 0 && Math.abs(delta) > 1e-9) {
    let m = j;
    while (m < before.length && before[m] === ' ') m++;
    if (m < before.length) {
      let gap = 0;
      for (let k = j; k < m; k++) gap += (await adv(' ')) + kernAt(k);
      gap += kernAt(m);
      const now = gap - delta;
      if (gap > 0 && now >= 0.5 * gap && now <= 2 * gap) {
        const i = m + added.length - removed.length;
        kern[i] = (kern[i] ?? 0) + (delta * 1000) / (line.size * th);
        absorbed = true;
      }
    }
  }
  return { line: { ...line, text: after, kern }, absorbed };
}

/* ------------------------------------------------------------------------------------------- building */

const esc = (n: number) => {
  const s = n.toFixed(4).replace(/\.?0+$/, '');
  return s === '-0' ? '0' : s;
};

/** Helvetica with A and B swapped in its encoding (code 65 shows "B"): a non-standard /Differences encoding. */
function swapFont(doc: PDFDocument): PDFRef {
  return doc.context.register(
    doc.context.obj({
      Type: 'Font',
      Subtype: 'Type1',
      BaseFont: 'Helvetica',
      Encoding: { Type: 'Encoding', BaseEncoding: 'WinAnsiEncoding', Differences: [65, 'B', 'A'] },
    }),
  );
}
const swapEncode = (t: string) =>
  PDFHexString.of(
    [...t]
      .map((ch) => (ch === 'A' ? 66 : ch === 'B' ? 65 : ch.charCodeAt(0)).toString(16).padStart(2, '0'))
      .join(''),
  );

/** Build a case: the original, or (edited) its reference with the target line drawn natively in the new text. */
export async function buildCase(c: Case, edited = false): Promise<{ bytes: Uint8Array; absorbed: boolean }> {
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.registerFontkit(fontkit);
  const fonts = fontSet(doc);
  let swap: PDFRef | undefined;
  let absorbed = false;
  const pages: ReturnType<PDFDocument['addPage']>[] = [];
  for (const [pi, def] of c.pages.entries()) {
    const [W, H] = def.size ?? [400, 300];
    const page = doc.addPage([W, H]);
    pages.push(page);
    if (def.rotate) page.node.set(PDFName.of('Rotate'), doc.context.obj(def.rotate));
    const names = new Map<PDFRef, string>();
    const formNames = new Map<PDFRef, string>();
    const key = async (font: CorpusFont, inForm: boolean) => {
      const ref = font === 'swapAB' ? (swap ??= swapFont(doc)) : (await fonts.get(font)).ref;
      const map = inForm ? formNames : names;
      if (!map.has(ref)) map.set(ref, `F${map.size + 1}`);
      return map.get(ref)!;
    };
    const encode = async (font: CorpusFont, t: string) =>
      font === 'swapAB' ? swapEncode(t) : await fonts.encode(font, t);
    const show = async (line: Line, inForm: boolean) => {
      const parts: string[] = [];
      let from = 0;
      const cuts = [...Object.keys(line.kern ?? {}).map(Number), line.text.length].sort((a, b) => a - b);
      for (const cut of cuts) {
        if (cut > from) parts.push((await encode(line.font, line.text.slice(from, cut))).toString());
        if (cut < line.text.length && line.kern?.[cut]) parts.push(esc(line.kern[cut]));
        from = Math.max(from, cut);
      }
      const [a, b, cc, d] = line.tm ?? [1, 0, 0, 1];
      const body =
        `/${await key(line.font, inForm)} ${esc(line.size)} Tf ${esc(line.tc ?? 0)} Tc ${esc(line.tw ?? 0)} Tw ` +
        `${esc(line.tz ?? 100)} Tz ${line.paint ?? '0 g'} ${a} ${b} ${cc} ${d} ${line.x} ${line.y} Tm [${parts.join(' ')}] TJ`;
      return line.mcid !== undefined ? `/P <</MCID ${line.mcid}>> BDC ${body} EMC` : body;
    };
    const page_lines: string[] = [];
    const form_lines: string[] = [];
    for (const [li, original] of def.lines.entries()) {
      let line = original;
      if (edited && c.target && c.target.page === pi && c.target.line === li) {
        const e = await editedLine(original, c.edit);
        line = e.line;
        absorbed = e.absorbed;
      }
      (line.inForm ? form_lines : page_lines).push(await show(line, !!line.inForm));
    }
    const [pre, post] = def.wrap ?? ['', ''];
    const text = page_lines.length ? `${pre} BT ${page_lines.join(' ')} ET ${post}` : '';
    const content = `${def.before ?? ''} ${text} ${form_lines.length ? 'q /X1 Do Q' : ''} ${def.after ?? ''}`;
    const fontDict = (map: Map<PDFRef, string>) =>
      Object.fromEntries([...map].map(([ref, name]) => [name, ref]));
    const xobjects: Record<string, PDFRef> = {};
    if (form_lines.length)
      xobjects.X1 = doc.context.register(
        doc.context.flateStream(`BT ${form_lines.join(' ')} ET`, {
          Type: 'XObject',
          Subtype: 'Form',
          BBox: [0, 0, W, H],
          Resources: { Font: fontDict(formNames) },
        }),
      );
    if (def.image) {
      const pixels = Uint8Array.from({ length: 32 * 8 }, (_, i) => 90 + (i % 32) * 4);
      xobjects.Im1 = doc.context.register(
        doc.context.flateStream(pixels, {
          Type: 'XObject',
          Subtype: 'Image',
          Width: 32,
          Height: 8,
          ColorSpace: 'DeviceGray',
          BitsPerComponent: 8,
        }),
      );
    }
    const resources: Record<string, unknown> = { Font: fontDict(names), XObject: xobjects };
    if (c.resources === 'gs')
      resources.ExtGState = {
        GSa: { Type: 'ExtGState', ca: 0.35, CA: 0.35 },
        GSh: { Type: 'ExtGState', ca: 0.5, CA: 0.5 },
        GSm: { Type: 'ExtGState', BM: 'Multiply' },
      };
    if (c.resources === 'separation') {
      const tint = doc.context.obj({
        FunctionType: 2,
        Domain: [0, 1],
        C0: [0, 0, 0, 0],
        C1: [0.9, 0.2, 0, 0.1],
        N: 1,
      });
      resources.ColorSpace = { CS0: ['Separation', 'SpotBlue', 'DeviceCMYK', doc.context.register(tint)] };
    }
    page.node.set(PDFName.of('Resources'), doc.context.obj(resources as never));
    page.node.set(PDFName.of('Contents'), doc.context.register(doc.context.flateStream(content)));
  }

  const target = c.target?.page ?? 0;
  if (c.extras?.includes('info')) {
    doc.setTitle('Precision corpus');
    doc.setAuthor('PDF NOVA tests');
    doc.setProducer('Corpus Producer 1.0');
  }
  if (c.extras?.includes('outline')) {
    const outlines = doc.context.nextRef();
    const item = doc.context.register(
      doc.context.obj({
        Title: PDFString.of('Target page'),
        Parent: outlines,
        Dest: [pages[target].ref, 'Fit'],
      }),
    );
    doc.context.assign(outlines, doc.context.obj({ Type: 'Outlines', First: item, Last: item, Count: 1 }));
    doc.catalog.set(PDFName.of('Outlines'), outlines);
  }
  if (c.extras?.includes('link'))
    pages[target].node.addAnnot(
      doc.context.register(
        doc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [40, 20, 160, 40],
          Border: [0, 0, 1],
          C: [0, 0, 1],
          A: { Type: 'Action', S: 'URI', URI: PDFString.of('https://example.com/terms') },
        }),
      ),
    );
  if (c.extras?.includes('field')) {
    const ap = doc.context.register(
      doc.context.flateStream('0.9 0.95 1 rg 0 0 120 20 re f 0 0 0.6 RG 0 0 120 20 re S', {
        Type: 'XObject',
        Subtype: 'Form',
        BBox: [0, 0, 120, 20],
      }),
    );
    const field = doc.context.register(
      doc.context.obj({
        Type: 'Annot',
        Subtype: 'Widget',
        FT: 'Tx',
        T: PDFString.of('customer'),
        V: PDFString.of('ACME'),
        Rect: [240, 20, 360, 40],
        F: 4,
        P: pages[target].ref,
        AP: { N: ap },
      }),
    );
    pages[target].node.addAnnot(field);
    doc.catalog.set(PDFName.of('AcroForm'), doc.context.obj({ Fields: [field] }));
  }
  if (c.extras?.includes('tags')) {
    const mcids = c.pages[target].lines.flatMap((l) => (l.mcid !== undefined ? [l.mcid] : []));
    const root = doc.context.nextRef();
    const elems = mcids.map((mcid) =>
      doc.context.register(
        doc.context.obj({ Type: 'StructElem', S: 'P', P: root, Pg: pages[target].ref, K: mcid }),
      ),
    );
    const parentTree = doc.context.obj({ Nums: [0, doc.context.obj(elems)] });
    doc.context.assign(
      root,
      doc.context.obj({ Type: 'StructTreeRoot', K: elems, ParentTree: parentTree, ParentTreeNextKey: 1 }),
    );
    doc.catalog.set(PDFName.of('StructTreeRoot'), root);
    doc.catalog.set(PDFName.of('MarkInfo'), doc.context.obj({ Marked: true }));
    pages[target].node.set(PDFName.of('StructParents'), doc.context.obj(0));
  }
  return { bytes: await doc.save({ useObjectStreams: false }), absorbed };
}

/* ------------------------------------------------------------------------------------------- the cases */

const L = (
  font: CorpusFont,
  size: number,
  x: number,
  y: number,
  text: string,
  more: Partial<Line> = {},
): Line => ({
  font,
  size,
  x,
  y,
  text,
  ...more,
});
/** A paragraph of lines 1.3 em apart. */
const para = (
  font: CorpusFont,
  size: number,
  x: number,
  top: number,
  texts: string[],
  more: Partial<Line> = {},
) => texts.map((t, i) => L(font, size, x, top - i * size * 1.3, t, more));
const one = (lines: Line[], more: Partial<PageDef> = {}): PageDef[] => [{ lines, ...more }];

const TABLE_GRID =
  '0.92 0.92 0.92 rg 40 200 320 22 re f 0 0 0 RG 0.6 w 40 134 320 88 re S 40 178 m 360 178 l S 40 156 m 360 156 l S 200 134 m 200 222 l S 280 134 m 280 222 l S';

export const CASES: Case[] = [
  // A — one letter in a paragraph.
  {
    name: 'A1-helvetica-equal-width',
    scenario: 'A single letter, equal width',
    pages: one(
      para('helvetica', 12, 40, 240, [
        'The quick brown fox jumps',
        'over the lazy dog near',
        'the old river bank.',
      ]),
    ),
    target: { page: 0, line: 1 },
    edit: ['lazy', 'lezy'],
  },
  {
    name: 'A2-helvetica-wider-absorbed',
    scenario: 'A single letter, wider (gap absorbs)',
    pages: one(
      para('helvetica', 12, 40, 240, ['Please check the light switch', 'in the meeting room today.']),
    ),
    target: { page: 0, line: 0 },
    edit: ['light', 'tight'],
  },
  {
    name: 'A3-helvetica-much-wider-shifts',
    scenario: 'A single letter, much wider (rest of line moves)',
    pages: one(para('helvetica', 12, 40, 240, ['Mind this item first, then', 'read the next line.'])),
    target: { page: 0, line: 0 },
    edit: ['this', 'thms'],
  },
  {
    name: 'A4-times-narrower',
    scenario: 'A single letter, narrower',
    pages: one(para('times', 11, 40, 240, ['The committee approved the plan', 'after a short debate.'])),
    target: { page: 0, line: 0 },
    edit: ['approved', 'approves'],
  },
  {
    name: 'A5-arial-truetype-end',
    scenario: 'A simple TrueType font, last character',
    pages: one([
      L('arialTT', 12, 40, 220, 'Document Reference: ABC123'),
      L('arialTT', 12, 40, 200, 'Issued for internal use 4'),
    ]),
    target: { page: 0, line: 0 },
    edit: ['ABC123', 'ABC124'],
  },
  {
    name: 'A6-calibri-type0-subset',
    scenario: 'A subset Type0 font (letter in the subset)',
    pages: one([
      L('calibriLight0', 13, 40, 220, 'Hello World'),
      L('calibriLight0', 13, 40, 200, 'Greetings from the team'),
    ]),
    target: { page: 0, line: 0 },
    edit: ['World', 'Worle'],
  },
  {
    name: 'A7-myriad-type1c',
    scenario: 'A CFF (Type1C) font',
    pages: one([L('myriadType1C', 12, 40, 220, 'Quarterly figures look good')]),
    target: { page: 0, line: 0 },
    edit: ['figures', 'fogures'],
  },
  {
    name: 'A8-first-letter-of-line',
    scenario: 'A first letter of a line',
    pages: one(para('helvetica', 12, 40, 240, ['Monday report is ready', 'for review.'])),
    target: { page: 0, line: 0 },
    edit: ['Monday', 'Sonday'],
  },
  {
    name: 'A9-courier-monospace',
    scenario: 'A monospaced font',
    pages: one([L('courier', 11, 40, 220, 'Total 001 units shipped')]),
    target: { page: 0, line: 0 },
    edit: ['001', '002'],
  },
  {
    name: 'A10-arial-bold-type0',
    scenario: 'A Type0 Identity-H font',
    pages: one([L('arialBold0', 12, 40, 220, 'Payment Terms: net 30 days')]),
    target: { page: 0, line: 0 },
    edit: ['Terms', 'Tarms'],
  },
  // B — numbers.
  {
    name: 'B1-total-amount',
    scenario: 'B amount in a sentence',
    pages: one(
      para('helvetica', 12, 40, 240, [
        'Invoice summary',
        'The total amount is 1500 euros.',
        'Payable within 30 days.',
      ]),
    ),
    target: { page: 0, line: 1 },
    edit: ['1500', '1800'],
  },
  {
    name: 'B2-invoice-number-tt',
    scenario: 'B invoice number, TrueType',
    pages: one([
      L('arialTT', 11, 40, 230, 'Invoice No. 2026-0198'),
      L('arialTT', 11, 40, 212, 'Date: 12 March 2026'),
    ]),
    target: { page: 0, line: 0 },
    edit: ['0198', '0199'],
  },
  {
    name: 'B3-table-amount',
    scenario: 'B amount in a table cell',
    pages: one(
      [
        L('helveticaBold', 10, 46, 206, 'Item'),
        L('helveticaBold', 10, 206, 206, 'Qty'),
        L('helveticaBold', 10, 286, 206, 'Amount'),
        L('helvetica', 10, 46, 184, 'Consulting'),
        L('helvetica', 10, 206, 184, '3'),
        L('helvetica', 10, 286, 184, '1,250.00'),
        L('helvetica', 10, 46, 162, 'Licence'),
        L('helvetica', 10, 206, 162, '1'),
        L('helvetica', 10, 286, 162, '480.00'),
      ],
      { before: TABLE_GRID },
    ),
    target: { page: 0, line: 5 },
    edit: ['1,250.00', '1,850.00'],
  },
  {
    name: 'B4-date-times',
    scenario: 'B date digit',
    pages: one([L('times', 12, 40, 220, 'Signed on 12 March 2026 in Tunis')]),
    target: { page: 0, line: 0 },
    edit: ['12 March', '13 March'],
  },
  {
    name: 'B5-phone-positioned-gaps',
    scenario: 'B digits between positioned gaps',
    pages: one([L('helvetica', 11, 40, 220, 'Tel : +216 71 000 111', { kern: { 3: -400, 5: -300 } })]),
    target: { page: 0, line: 0 },
    edit: ['000', '090'],
  },
  // C — bold.
  {
    name: 'C1-helvetica-bold-title',
    scenario: 'C bold title',
    pages: one([
      L('helveticaBold', 18, 40, 230, 'Annual Report 2025'),
      L('helvetica', 11, 40, 205, 'Prepared by finance'),
    ]),
    target: { page: 0, line: 0 },
    edit: ['2025', '2026'],
  },
  {
    name: 'C2-calibri-bold-label-regular-value',
    scenario: 'C bold label + regular value on one line',
    pages: one([
      L('calibriBold0', 12, 40, 220, 'Location:'),
      L('calibriTT', 11.04, 92, 220, 'Tunisia'),
      L('calibriTT', 11.04, 40, 200, 'available: yes'),
    ]),
    target: { page: 0, line: 1 },
    edit: ['Tunisia', 'Tunisie'],
  },
  {
    name: 'C3-times-bold',
    scenario: 'C bold serif',
    pages: one([L('timesBold', 13, 40, 220, 'Section 4.2 Scope')]),
    target: { page: 0, line: 0 },
    edit: ['4.2', '4.3'],
  },
  {
    name: 'C4-arial-bold-tt-inside-word',
    scenario: 'C bold TrueType, letter inside a word',
    pages: one([L('arialBoldTT', 12, 40, 220, 'Maintenance Schedule')]),
    target: { page: 0, line: 0 },
    edit: ['Schedule', 'Schadule'],
  },
  // D — colours.
  {
    name: 'D1-red-rgb',
    scenario: 'D red text',
    pages: one([
      L('helvetica', 12, 40, 220, 'Overdue: 3 days', { paint: '0.85 0.1 0.1 rg' }),
      L('helvetica', 12, 40, 200, 'Contact us'),
    ]),
    target: { page: 0, line: 0 },
    edit: ['3 days', '5 days'],
  },
  {
    name: 'D2-blue-cmyk',
    scenario: 'D CMYK blue text',
    pages: one([L('helvetica', 12, 40, 220, 'Reference code 77', { paint: '1 0.6 0 0.1 k' })]),
    target: { page: 0, line: 0 },
    edit: ['code', 'node'],
  },
  {
    name: 'D3-gray',
    scenario: 'D grey text',
    pages: one([L('times', 12, 40, 220, 'Draft version 3 of the memo', { paint: '0.45 g' })]),
    target: { page: 0, line: 0 },
    edit: ['version 3', 'version 4'],
  },
  {
    name: 'D4-custom-green',
    scenario: 'D custom RGB colour',
    pages: one([L('arialTT', 12, 40, 220, 'Status: approved today', { paint: '0.13 0.55 0.13 rg' })]),
    target: { page: 0, line: 0 },
    edit: ['approved', 'approves'],
  },
  {
    name: 'D5-separation-spot',
    scenario: 'D spot colour (Separation)',
    resources: 'separation',
    pages: one([L('helveticaBold', 14, 40, 220, 'Spot colour 2026', { paint: '/CS0 cs 0.8 scn' })]),
    target: { page: 0, line: 0 },
    edit: ['2026', '2027'],
  },
  {
    name: 'D6-two-colours-one-line',
    scenario: 'D two colours on one line',
    pages: one([
      L('helvetica', 14, 40, 220, 'Total ', { paint: '0 0 1 rg' }),
      L('helvetica', 14, 75.014, 220, 'due 40', { paint: '1 0 0 rg' }),
    ]),
    target: { page: 0, line: 1 },
    edit: ['40', '45'],
  },
  // E — sizes.
  {
    name: 'E1-footnote-7.5pt',
    scenario: 'E 7.5 pt text',
    pages: one(
      para('helvetica', 7.5, 40, 120, [
        '1. Prices exclude VAT at 19 percent.',
        '2. Offer valid until 30 June.',
      ]),
    ),
    target: { page: 0, line: 0 },
    edit: ['19 percent', '18 percent'],
  },
  {
    name: 'E2-tiny-5pt',
    scenario: 'E 5 pt text',
    pages: one([L('arialTT', 5, 40, 100, 'Terms and conditions apply, ref 2026')]),
    target: { page: 0, line: 0 },
    edit: ['2026', '2027'],
  },
  {
    name: 'E3-large-36pt',
    scenario: 'E 36 pt heading',
    pages: one([L('timesBold', 36, 30, 200, 'Chapter 7')]),
    target: { page: 0, line: 0 },
    edit: ['7', '8'],
  },
  // F — typography.
  {
    name: 'F1-tj-kerning',
    scenario: 'F TJ kerning numbers',
    pages: one([L('helvetica', 16, 40, 220, 'AVATAR WAVE 12', { kern: { 1: -70, 2: -70, 3: -60, 9: -50 } })]),
    target: { page: 0, line: 0 },
    edit: ['12', '13'],
  },
  {
    name: 'F2-kerned-word-letter',
    scenario: 'F letter inside a kerned word',
    pages: one([L('times', 16, 40, 220, 'Toward a new era', { kern: { 1: -80, 3: -40 } })]),
    target: { page: 0, line: 0 },
    edit: ['new', 'now'],
  },
  {
    name: 'F3-custom-encoding-swapped',
    scenario: 'F non-standard encoding (Differences)',
    pages: one([L('swapAB', 12, 40, 220, 'CAB 2026 ABBA')]),
    target: { page: 0, line: 0 },
    edit: ['CAB', 'CBB'],
  },
  {
    name: 'F4-symbols',
    scenario: 'F symbols (degree, plus-minus, euro)',
    pages: one([L('helvetica', 12, 40, 220, 'Temp 25°C ± 2, fee 15 €')]),
    target: { page: 0, line: 0 },
    edit: ['25°', '26°'],
  },
  {
    name: 'F5-letter-and-word-spacing',
    scenario: 'F Tc and Tw',
    pages: one([L('helvetica', 12, 40, 220, 'Spaced out words here', { tc: 1.5, tw: 4 })]),
    target: { page: 0, line: 0 },
    edit: ['out', 'oat'],
  },
  {
    name: 'F6-condensed-tz',
    scenario: 'F horizontal scaling (Tz 80)',
    pages: one([L('arialTT', 12, 40, 220, 'Condensed line 4 of 9', { tz: 80 })]),
    target: { page: 0, line: 0 },
    edit: ['4 of', '5 of'],
  },
  {
    name: 'F7-ligatures',
    scenario: 'F ligatures elsewhere in the line',
    pages: one([L('calibriTT', 14, 40, 220, 'office fixed costs 12')]),
    target: { page: 0, line: 0 },
    edit: ['12', '21'],
  },
  {
    name: 'F8-render-mode-outline',
    scenario: 'F outlined text (Tr 1)',
    pages: one([L('helveticaBold', 22, 40, 210, 'OUTLINE 2024', { paint: '1 Tr 0.8 w 0 0.4 0 RG' })]),
    target: { page: 0, line: 0 },
    edit: ['2024', '2025'],
  },
  // G — languages.
  {
    name: 'G1-french-accent',
    scenario: 'G French accent',
    pages: one([L('helvetica', 12, 40, 220, 'Le prix était élevé hier')]),
    target: { page: 0, line: 0 },
    edit: ['élevé', 'élevè'],
  },
  {
    name: 'G2-spanish',
    scenario: 'G Spanish',
    pages: one([L('times', 12, 40, 220, 'Señor García llegó mañana')]),
    target: { page: 0, line: 0 },
    edit: ['García', 'Garcío'],
  },
  {
    name: 'G3-german',
    scenario: 'G German umlaut and sharp s',
    pages: one([L('arialTT', 12, 40, 220, 'Größe und Maße 12')]),
    target: { page: 0, line: 0 },
    edit: ['Größe', 'Grüße'],
  },
  {
    name: 'G4-italian',
    scenario: 'G Italian',
    pages: one([L('helvetica', 12, 40, 220, 'Città più bella del mondo')]),
    target: { page: 0, line: 0 },
    edit: ['bella', 'belle'],
  },
  {
    name: 'G5-french-type0',
    scenario: 'G accents in a subset font',
    pages: one([L('calibriBold0', 12, 40, 220, 'Référence été 2026 résumé')]),
    target: { page: 0, line: 0 },
    edit: ['été', 'étés'],
  },
  // H — rotated and slanted.
  {
    name: 'H1-slanted',
    scenario: 'H slanted text (synthetic italic)',
    pages: one([L('helvetica', 14, 40, 220, 'Slanted caption 3', { tm: [1, 0, 0.21, 1] })]),
    target: { page: 0, line: 0 },
    edit: ['3', '4'],
  },
  {
    name: 'H2-page-rotate-90',
    scenario: 'H page /Rotate 90, text upright on screen',
    pages: [
      {
        size: [300, 400],
        rotate: 90,
        lines: [L('helvetica', 12, 80, 60, 'Rotated page note 5', { tm: [0, 1, -1, 0] })],
      },
    ],
    target: { page: 0, line: 0 },
    edit: ['5', '6'],
  },
  {
    name: 'H3-rotated-90',
    scenario: 'H text rotated 90 degrees',
    pages: one([L('helvetica', 12, 60, 60, 'Vertical label 7', { tm: [0, 1, -1, 0] })]),
    target: { page: 0, line: 0 },
    edit: ['7', '8'],
  },
  {
    name: 'H4-rotated-30',
    scenario: 'H text rotated 30 degrees',
    pages: one([L('helvetica', 14, 60, 120, 'Angled stamp 9', { tm: [0.866, 0.5, -0.5, 0.866] })]),
    target: { page: 0, line: 0 },
    edit: ['9', '6'],
  },
  // I — tables.
  {
    name: 'I1-table-cell-letter',
    scenario: 'I letter in a cell with borders and header fill',
    pages: one(
      [
        L('helveticaBold', 10, 46, 206, 'Name'),
        L('helveticaBold', 10, 206, 206, 'Code'),
        L('helvetica', 10, 46, 184, 'Alpha Systems'),
        L('helvetica', 10, 206, 184, 'AS-77'),
        L('helvetica', 10, 46, 162, 'Beta Works'),
        L('helvetica', 10, 206, 162, 'BW-12'),
      ],
      { before: TABLE_GRID },
    ),
    target: { page: 0, line: 4 },
    edit: ['Beta', 'Bete'],
  },
  {
    name: 'I2-cell-under-highlight',
    scenario: 'I cell under a multiply highlight drawn after it',
    resources: 'gs',
    pages: one([L('helvetica', 11, 46, 184, 'Balance 2,300.00 due')], {
      before: TABLE_GRID,
      after: 'q /GSm gs 1 0.9 0.2 rg 44 180 150 14 re f Q',
    }),
    target: { page: 0, line: 0 },
    edit: ['2,300', '2,800'],
  },
  {
    name: 'I3-cell-clipped',
    scenario: 'I text clipped to its cell',
    pages: one([L('helvetica', 11, 206, 184, 'Cell 42 overflowing text continues')], {
      before: TABLE_GRID,
      wrap: ['q 200 178 80 22 re W n', 'Q'],
    }),
    target: { page: 0, line: 0 },
    edit: ['42', '47'],
  },
  // J — many pages with document furniture.
  {
    name: 'J1-page-15-of-30',
    scenario: 'J one letter on page 15 of 30, outline, link, form field, metadata',
    extras: ['outline', 'link', 'field', 'info'],
    pages: Array.from({ length: 30 }, (_, i) => ({
      size: [300, 200] as [number, number],
      lines: [
        L('times', 12, 30, 160, `Page ${i + 1} heading`),
        L('helvetica', 10, 30, 140, `Clause ${i + 1}: delivery within 10 days.`),
      ],
    })),
    target: { page: 14, line: 1 },
    edit: ['10 days', '12 days'],
  },
  // K — scanned pages: nothing must be offered as native text.
  {
    name: 'K1-scan-image-only',
    scenario: 'K scanned page (image only)',
    expect: 'none',
    pages: one([], { image: true, after: 'q 360 0 0 260 20 20 cm /Im1 Do Q' }),
    target: null,
    edit: ['', ''],
  },
  {
    name: 'K2-scan-with-ocr-layer',
    scenario: 'K scanned page with an invisible OCR layer',
    expect: 'none',
    pages: one([L('helvetica', 12, 40, 200, 'Recognised text 2026', { paint: '3 Tr' })], {
      image: true,
      before: 'q 360 0 0 260 20 20 cm /Im1 Do Q',
    }),
    target: null,
    edit: ['', ''],
  },
  // Z — drawing order and graphics state.
  {
    name: 'Z1-watermark-over-text',
    scenario: 'Z semi-transparent watermark drawn over the text',
    resources: 'gs',
    pages: one(para('helvetica', 12, 40, 200, ['Confidential figures for 2025', 'are listed below.']), {
      after: 'q /GSa gs 0.8 0.1 0.1 rg BT /F1 60 Tf 0.9 0.4 -0.4 0.9 60 120 Tm (DRAFT) Tj ET Q',
    }),
    target: { page: 0, line: 0 },
    edit: ['2025', '2026'],
  },
  {
    name: 'Z2-text-opacity',
    scenario: 'Z text drawn at 50 % opacity (ExtGState)',
    resources: 'gs',
    pages: one([L('helveticaBold', 16, 40, 220, 'Faded label 300')], { wrap: ['q /GSh gs', 'Q'] }),
    target: { page: 0, line: 0 },
    edit: ['300', '800'],
  },
  {
    name: 'Z3-tagged-pdf',
    scenario: 'Z tagged PDF (marked content, structure tree)',
    extras: ['tags'],
    pages: one([
      L('helvetica', 12, 40, 230, 'First tagged paragraph 1', { mcid: 0 }),
      L('helvetica', 12, 40, 200, 'Second tagged paragraph 2', { mcid: 1 }),
    ]),
    target: { page: 0, line: 0 },
    edit: ['paragraph 1', 'paragraph 7'],
  },
  {
    name: 'Z4-form-xobject',
    scenario: 'Z text in a form XObject drawn once',
    pages: one([L('helvetica', 12, 40, 220, 'Header from a form 2026', { inForm: true })]),
    target: { page: 0, line: 0 },
    edit: ['2026', '2029'],
  },
  {
    name: 'Z5-image-over-text',
    scenario: 'Z opaque image drawn over the end of the line',
    pages: one([L('helvetica', 12, 40, 220, 'Partly hidden reference 4471 behind a logo')], {
      image: true,
      after: 'q 90 0 0 30 250 210 cm /Im1 Do Q',
    }),
    target: { page: 0, line: 0 },
    edit: ['4471', '4478'],
  },
  {
    name: 'Z6-multi-line-paragraph-middle',
    scenario: 'Z middle line of a long paragraph, other lines untouched',
    pages: one(
      para('times', 11, 40, 260, [
        'Lorem ipsum dolor sit amet, consectetur',
        'adipiscing elit, sed do eiusmod tempor',
        'incididunt ut labore et dolore magna 2026',
        'aliqua. Ut enim ad minim veniam, quis',
        'nostrud exercitation ullamco laboris.',
      ]),
    ),
    target: { page: 0, line: 2 },
    edit: ['2026', '2027'],
  },
  {
    name: 'Z7-two-edits-same-word-length',
    scenario: 'Z two letters swapped in one word',
    pages: one([L('helvetica', 12, 40, 220, 'Quarterly report for Q3')]),
    target: { page: 0, line: 0 },
    edit: ['Quarterly', 'Quartelry'],
  },
  // S — a letter the embedded subset lacks: written in the font's look-alike face (the Inspector says so).
  {
    name: 'S1-digit-missing-from-bold-subset',
    scenario: 'S letter the subset lacks (look-alike face)',
    expect: 'standin',
    pages: one([L('arialBold0', 12, 40, 220, 'Payment Terms: net 30 days')]),
    target: { page: 0, line: 0 },
    edit: ['net 30', 'net 36'],
  },
  {
    name: 'S2-letter-missing-from-subset',
    scenario: 'S letter the subset lacks, mid-line',
    expect: 'standin',
    pages: one([L('calibriLight0', 13, 40, 220, 'Hello World and team')]),
    target: { page: 0, line: 0 },
    edit: ['World', 'Wzrld'],
  },
];
