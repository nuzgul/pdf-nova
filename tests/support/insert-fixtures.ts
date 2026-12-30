/**
 * PDFs built in code for insert-anywhere.test.ts: each writes text a structurally different way. `lines` is the
 * target paragraph's text line by line, as the page shows it.
 */
import { readFileSync } from 'node:fs';
import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFName, StandardFonts, degrees, type PDFFont, type PDFPage } from 'pdf-lib';
import { chromiumType3 } from './type3-font';

export interface InsertFixture {
  name: string;
  /** The target paragraph, line by line. */
  lines: string[];
  /** Characters typed into it (all in the page's own font), besides the neighbour of the place typed at. */
  letters: string[];
  build(): Promise<Uint8Array>;
}

type Put = (font: PDFFont, text: string) => string;
/** A string as the font's own codes, ready for Tj / TJ. */
const put: Put = (font, text) => font.encodeText(text).toString();

/** A page whose content is written by hand with the given fonts. */
function raw(page: PDFPage, fonts: Record<string, PDFFont['ref']>, content: string) {
  const { context } = page.doc;
  page.node.set(PDFName.of('Resources'), context.obj({ Font: fonts }));
  page.node.set(PDFName.of('Contents'), context.register(context.flateStream(content)));
}

async function create() {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  return doc;
}

/** Lines centred on `mid`, each its own BT…ET. `tm` maps the upright position into the page. */
function centred(
  font: PDFFont,
  size: number,
  lines: string[],
  mid: number,
  top: number,
  tm: (x: number, y: number) => string = (x, y) => `1 0 0 1 ${x} ${y} Tm`,
) {
  return lines
    .map((text, i) => {
      const x = mid - font.widthOfTextAtSize(text, size) / 2;
      return `BT /F1 ${size} Tf ${tm(x, top - i * size * 1.25)} ${put(font, text)} Tj ET`;
    })
    .join('\n');
}

const HEADING = ["Avis d'Opéré", "d'achat de Titres en Bourse"];
const WINANSI = ['O', '7', 'é'];

/** The heading (or another centred block) alone on a page. */
const heading = (name: string, lines: string[]): InsertFixture => ({
  name,
  lines,
  letters: WINANSI,
  async build() {
    const doc = await create();
    const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
    const page = doc.addPage([420, 300]);
    raw(page, { F1: bold.ref }, centred(bold, 18, lines, 210, 230));
    return doc.save();
  },
});

/**
 * A label column and numeric cells flush right at `right` (11 pt Helvetica: at [195, 254, 313] the cells are about
 * 4 pt apart, at [195, 252, 309] about 2 pt), each cell its own BT…ET.
 */
export async function table(right: number[]) {
  const doc = await create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([420, 300]);
  const size = 11;
  const rows = [
    ['Actions', '11 384,601', '22 915,007', '34 299,608'],
    ['Obligations', '10 002,450', '98 761,300', '18 763,750'],
  ];
  const content = rows
    .flatMap(([label, ...cells], r) => {
      const y = 200 - r * 16;
      return [
        `BT /F1 ${size} Tf 40 ${y} Td ${put(font, label)} Tj ET`,
        ...cells.map((t, k) => {
          const x = right[k] - font.widthOfTextAtSize(t, size);
          return `BT /F1 ${size} Tf ${x} ${y} Td ${put(font, t)} Tj ET`;
        }),
      ];
    })
    .join('\n');
  raw(page, { F1: font.ref }, content);
  return doc.save();
}

/** A centred heading of the given lines, alone on a page. */
export const headingPdf = (lines: string[]) => heading('heading', lines).build();

export const INSERT_FIXTURES: InsertFixture[] = [
  heading('heading-2-lines', HEADING),
  heading('heading-3-lines', [
    'Relevé de compte',
    'Titres et Espèces détenus en portefeuille',
    'Exercice 2026',
  ]),

  {
    name: 'paragraph-TL-Tstar',
    lines: [
      'The committee met in October and agreed',
      'that all books would be kept in the office',
      'until the accounts of the year are closed,',
      'and then filed with the annual report.',
    ],
    letters: ['O', '7', 'e'],
    async build() {
      const doc = await create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const page = doc.addPage([420, 300]);
      const [first, ...rest] = this.lines;
      raw(
        page,
        { F1: font.ref },
        `BT /F1 12 Tf 15 TL 50 230 Td ${put(font, first)} Tj ${rest.map((l) => `T* ${put(font, l)} Tj`).join(' ')} ET`,
      );
      return doc.save();
    },
  },
  {
    name: 'fragmented-line',
    lines: ['Total amount payable before Tuesday noon'],
    letters: ['O', '7', 'a'],
    async build() {
      const doc = await create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const page = doc.addPage([420, 300]);
      const w = (t: string) => font.widthOfTextAtSize(t, 13);
      const p = (t: string) => put(font, t);
      // "Total " + "amount " (Tj), a kerned TJ, three glyphs each moved by Td from the line start, then a last Tj.
      const [a, b, c] = ['Total ', 'amount ', 'payable '];
      const singles = ['b', 'e', 'f'];
      let content = `BT /F1 13 Tf 40 200 Td ${p(a)} Tj ${p(b)} Tj [${p('pay')} -20 ${p('ab')} 15 ${p('le ')}] TJ `;
      let moved = w(a) + w(b) + w(c) - ((-20 + 15) / 1000) * 13;
      content += `${moved} 0 Td ${p(singles[0])} Tj `;
      for (let i = 1; i < singles.length; i++) {
        content += `${w(singles[i - 1])} 0 Td ${p(singles[i])} Tj `;
        moved += w(singles[i - 1]);
      }
      content += `${w(singles[2])} 0 Td ${p('ore Tuesday noon')} Tj ET`;
      raw(page, { F1: font.ref }, content);
      return doc.save();
    },
  },
  {
    name: 'mixed-regular-bold',
    lines: ['Reference number ABC 4821 confirmed'],
    letters: ['O', '7', 'e'],
    async build() {
      const doc = await create();
      const regular = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const page = doc.addPage([420, 300]);
      raw(
        page,
        { F1: regular.ref, F2: bold.ref },
        `BT /F1 13 Tf 40 200 Td ${put(regular, 'Reference number ')} Tj /F2 13 Tf ${put(bold, 'ABC 4821')} Tj /F1 13 Tf ${put(regular, ' confirmed')} Tj ET`,
      );
      return doc.save();
    },
  },
  {
    name: 'table-cell',
    // The column of two cells: right-aligned, detected as one two-line text beside its neighbours.
    lines: ['11 384,601', '10 002,450'],
    letters: ['0', '7', '1'],
    build: () => table([195, 254, 313]),
  },
  {
    name: 'table-cell-roomy',
    // The column of two cells: right-aligned, detected as one two-line text beside its neighbours.
    lines: ['11 384,601', '10 002,450'],
    letters: ['0', '7', '1'],
    build: () => table([195, 290, 385]),
  },
  {
    name: 'embedded-truetype-subset',
    lines: ["L'été à Œuvre d'art", 'déjà créée à côté'],
    letters: ['é', 'r', 'a'],
    async build() {
      const doc = await create();
      const font = await doc.embedFont(readFileSync('public/fonts/library/lora/lora-400-normal.woff'), {
        subset: true,
      });
      const page = doc.addPage([420, 300]);
      raw(
        page,
        { F1: font.ref },
        this.lines.map((l, i) => `BT /F1 16 Tf 50 ${220 - i * 20} Td ${put(font, l)} Tj ET`).join('\n'),
      );
      return doc.save();
    },
  },
  {
    name: 'type3-chromium',
    lines: ['abba cad dab', 'dcab bad abc'],
    letters: ['a', 'b', 'd'],
    async build() {
      const doc = await create();
      const font = chromiumType3(doc);
      const page = doc.addPage([420, 300]);
      raw(
        page,
        { F1: font },
        this.lines.map((l, i) => `BT /F1 16 Tf 40 ${220 - i * 22} Td (${l}) Tj ET`).join('\n'),
      );
      return doc.save();
    },
  },
  {
    name: 'page-rotate-90',
    lines: HEADING,
    letters: WINANSI,
    async build() {
      const doc = await create();
      const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
      // Portrait media shown as landscape 420 × 300, the text matrix turned so the heading reads upright.
      const page = doc.addPage([300, 420]);
      page.setRotation(degrees(90));
      raw(
        page,
        { F1: bold.ref },
        centred(bold, 18, HEADING, 210, 230, (x, y) => `0 1 -1 0 ${300 - y} ${x} Tm`),
      );
      return doc.save();
    },
  },
  {
    name: 'text-matrix-90',
    lines: HEADING,
    letters: WINANSI,
    async build() {
      const doc = await create();
      const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
      const page = doc.addPage([300, 420]);
      raw(
        page,
        { F1: bold.ref },
        centred(bold, 18, HEADING, 210, 230, (x, y) => `0 1 -1 0 ${300 - y} ${x} Tm`),
      );
      return doc.save();
    },
  },
  {
    name: 'two-identical-pages',
    lines: HEADING,
    letters: WINANSI,
    async build() {
      const doc = await create();
      const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
      for (let p = 0; p < 2; p++)
        raw(doc.addPage([420, 300]), { F1: bold.ref }, centred(bold, 18, HEADING, 210, 230));
      return doc.save();
    },
  },
  {
    name: 'offset-cropbox',
    lines: HEADING,
    letters: WINANSI,
    async build() {
      const doc = await create();
      const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
      const page = doc.addPage([520, 400]);
      page.setMediaBox(60, 90, 520, 400);
      page.setCropBox(90, 120, 440, 320);
      raw(page, { F1: bold.ref }, centred(bold, 18, HEADING, 310, 340));
      return doc.save();
    },
  },
];
