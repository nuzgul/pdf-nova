/**
 * Image engine proof (page-images.ts). Every PDF is built here with pdf-lib and raw content streams. Each change is
 * compared with a REFERENCE: the same document written natively the way the page should look afterwards. Both are
 * rendered by pdf.js and by PDFium at 2× and compared with no tolerance (every page), their text is extracted by
 * both engines and compared, annotations, outline, form field and metadata are checked, the output reopens, and a
 * move placed back renders exactly as the original. Set PAGE_IMAGES_REPORT=<file> to write the pixel counts.
 */
import { writeFileSync } from 'node:fs';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { createCanvas } from '@napi-rs/canvas';
import {
  degrees,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFRef,
  PDFString,
  StandardFonts,
} from 'pdf-lib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { changedPixels, type Raster } from '../../../tests/support/pdf-inspect';
import {
  changeImages,
  IMAGE_ISSUE,
  IMAGE_REFUSED,
  pageImages,
  type ImageChange,
  type PageImage,
} from './page-images';
import { pageContentBytes } from './pdf-fonts';
import { encodePng } from './png';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let pdfium: PDFiumLibrary;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfium = await PDFiumLibrary.init();
});
const report: Record<string, unknown>[] = [];
afterAll(() => {
  if (process.env.PAGE_IMAGES_REPORT)
    writeFileSync(process.env.PAGE_IMAGES_REPORT, JSON.stringify(report, null, 1));
});

const SCALE = 2;
const N = PDFName.of;
const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

/* ------------------------------------------------------------------------------------------------ renders */

async function viaPdfjs(bytes: Uint8Array, index: number) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  try {
    const page = await doc.getPage(index + 1);
    const viewport = page.getViewport({ scale: SCALE });
    const [width, height] = [Math.round(viewport.width), Math.round(viewport.height)];
    const canvas = createCanvas(width, height);
    await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
    const raster: Raster = {
      width,
      height,
      data: canvas.getContext('2d').getImageData(0, 0, width, height).data,
    };
    const text = (await page.getTextContent()).items.map((i) => ('str' in i ? i.str : '')).join('|');
    const annotations = (await page.getAnnotations()).map((a) => a.subtype as string);
    const outline = ((await doc.getOutline()) ?? []).map((o) => o.title);
    return { raster, text, annotations, outline };
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function viaPdfium(bytes: Uint8Array, index: number) {
  const doc = await pdfium.loadDocument(bytes);
  try {
    const page = doc.getPage(index);
    const image = await page.render({ scale: SCALE, render: 'bitmap' });
    const raster: Raster = {
      width: image.width,
      height: image.height,
      data: new Uint8ClampedArray(image.data),
    };
    return { raster, text: page.getText() };
  } finally {
    doc.destroy();
  }
}

/** Per page: changed pixels in pdf.js and in PDFium (no tolerance), and whether both engines read the same text. */
async function compare(a: Uint8Array, b: Uint8Array) {
  const pages = (await PDFDocument.load(b)).getPageCount();
  expect((await PDFDocument.load(a)).getPageCount()).toBe(pages);
  const out: { pdfjs: number; pdfium: number; text: boolean; extras: boolean }[] = [];
  for (let i = 0; i < pages; i++) {
    const [ja, jb, fa, fb] = await Promise.all([
      viaPdfjs(a, i),
      viaPdfjs(b, i),
      viaPdfium(a, i),
      viaPdfium(b, i),
    ]);
    out.push({
      pdfjs: changedPixels(ja.raster, jb.raster, 0),
      pdfium: changedPixels(fa.raster, fb.raster, 0),
      text: ja.text === jb.text && fa.text === fb.text,
      extras: JSON.stringify([ja.annotations, ja.outline]) === JSON.stringify([jb.annotations, jb.outline]),
    });
  }
  return out;
}

/* ----------------------------------------------------------------------------------------------- fixtures */

interface Assets {
  font: PDFRef;
  img: PDFRef;
  alpha: PDFRef;
  stencil: PDFRef;
  cmyk: PDFRef;
  indexed: PDFRef;
  png: PDFRef;
}
interface PageSpec {
  content: string;
  xobjects?: Record<string, PDFRef>;
  /** Only these XObjects (none of the shared assets). */
  bare?: boolean;
  resources?: Record<string, unknown>;
  size?: [number, number];
  rotate?: number;
  crop?: [number, number, number, number];
}
type Build = (doc: PDFDocument, a: Assets, variant: string) => PageSpec[];

const RGB = [
  200, 30, 30, 30, 180, 30, 30, 30, 200, 230, 200, 40, 20, 20, 20, 240, 240, 240, 120, 60, 160, 60, 160, 160,
  250, 130, 20, 90, 90, 90, 160, 220, 90, 20, 90, 180,
];
const ALPHA = [255, 220, 160, 100, 60, 30, 255, 128, 200, 90, 10, 255];
/** The replacement picture: 4 × 2, half transparent on its right. */
let PNG: Uint8Array;
beforeAll(async () => {
  const px: number[] = [];
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < 4; x++) px.push(40 + 60 * x, 200 - 80 * y, 90, x < 2 ? 255 : 120);
  PNG = await encodePng(4, 2, 'rgba', Uint8Array.from(px));
});

function raw(doc: PDFDocument, dict: Record<string, unknown>, data: ArrayLike<number>): PDFRef {
  return doc.context.register(doc.context.stream(Uint8Array.from(data), dict as never));
}
const image = (w: number, h: number, more: Record<string, unknown>) => ({
  Type: 'XObject',
  Subtype: 'Image',
  Width: w,
  Height: h,
  BitsPerComponent: 8,
  ...more,
});

async function assets(doc: PDFDocument): Promise<Assets> {
  const font = (await doc.embedFont(StandardFonts.Helvetica)).ref;
  const mask = raw(doc, image(4, 3, { ColorSpace: 'DeviceGray' }), ALPHA);
  return {
    font,
    img: raw(doc, image(4, 3, { ColorSpace: 'DeviceRGB' }), RGB),
    alpha: raw(doc, image(4, 3, { ColorSpace: 'DeviceRGB', SMask: mask }), [...RGB].reverse()),
    stencil: raw(doc, { ...image(8, 4, { ImageMask: true }), BitsPerComponent: 1 }, [0x99, 0x66, 0xf0, 0x0f]),
    cmyk: raw(
      doc,
      image(2, 2, { ColorSpace: 'DeviceCMYK' }),
      [255, 0, 0, 0, 0, 255, 0, 0, 0, 0, 255, 0, 0, 0, 0, 200],
    ),
    indexed: raw(
      doc,
      image(4, 1, {
        ColorSpace: [N('Indexed'), N('DeviceRGB'), 3, PDFHexString.of('ff000000ff000000ffffcc00')],
      }),
      [0, 1, 2, 3],
    ),
    png: (await doc.embedPng(PNG)).ref,
  };
}

function form(
  doc: PDFDocument,
  a: Assets,
  content: string,
  opts: { matrix?: number[]; bbox?: number[]; xobjects?: Record<string, PDFRef> } = {},
) {
  return raw(
    doc,
    {
      Type: 'XObject',
      Subtype: 'Form',
      BBox: opts.bbox ?? [0, 0, 300, 300],
      ...(opts.matrix ? { Matrix: opts.matrix } : {}),
      Resources: { Font: { F1: a.font }, XObject: { Im: a.img, ...opts.xobjects } },
    },
    latin1(content),
  );
}

/** A link, an outline entry, a text field and metadata, which every change must keep. */
function extras(doc: PDFDocument) {
  const page = doc.getPage(0);
  const link = doc.context.register(
    doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [10, 10, 60, 30],
      Border: [0, 0, 0],
      A: { S: 'URI', URI: PDFString.of('https://example.com/') },
    }),
  );
  page.node.set(N('Annots'), doc.context.obj([link]));
  const outlines = doc.context.nextRef();
  const item = doc.context.register(
    doc.context.obj({
      Title: PDFString.of('Chapter'),
      Parent: outlines,
      Dest: [page.ref, N('XYZ'), 0, 300, 0],
    }),
  );
  doc.context.assign(outlines, doc.context.obj({ Type: 'Outlines', First: item, Last: item, Count: 1 }));
  doc.catalog.set(N('Outlines'), outlines);
  const field = doc.getForm().createTextField('name');
  field.setText('Ada');
  field.addToPage(page, { x: 200, y: 10, width: 80, height: 20 });
  doc.setTitle('Pictures');
  doc.setAuthor('Image engine test');
}

async function build(fn: Build, variant: string, withExtras = false): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const a = await assets(doc);
  for (const spec of fn(doc, a, variant)) {
    const page = doc.addPage(spec.size ?? [300, 300]);
    const shared = { Im: a.img, Al: a.alpha, St: a.stencil, Ck: a.cmyk, Ix: a.indexed };
    page.node.set(
      N('Resources'),
      doc.context.obj({
        Font: { F1: a.font },
        XObject: { ...(spec.bare ? {} : shared), ...spec.xobjects },
        ...spec.resources,
      }),
    );
    page.node.set(N('Contents'), doc.context.register(doc.context.stream(latin1(spec.content))));
    if (spec.rotate) page.setRotation(degrees(spec.rotate));
    if (spec.crop) page.setCropBox(...spec.crop);
  }
  if (withExtras) extras(doc);
  return doc.save();
}

/* --------------------------------------------------------------------------------------------------- cases */

const TEXT = 'BT /F1 14 Tf 20 270 Td (Hello images) Tj ET\n';
const draw = (m: string, name = 'Im') => `q ${m} cm /${name} Do Q\n`;
const INLINE_DATA = String.fromCharCode(...RGB);
const inline = (m: string) => `q ${m} cm BI /W 4 /H 3 /CS /RGB /BPC 8 ID ${INLINE_DATA}\nEI Q\n`;
const pick = <T>(variant: string, map: Record<string, T>) => map[variant] ?? map.o;

interface Check {
  label: string;
  ref: string;
  change: (o: PageImage[], r: PageImage[]) => ImageChange[];
  raised?: number[];
  /** Placing the moved pictures back gives the original render. */
  inverse?: boolean;
}
interface Case {
  name: string;
  page?: number;
  extras?: boolean;
  build: Build;
  checks: Check[];
}

const place =
  (...pairs: [number, number?][]) =>
  (_o: PageImage[], r: PageImage[]): ImageChange[] =>
    pairs.map(([i, j = i]) => ({ index: i, action: 'place', box: r[j].frame, rotation: r[j].rotation }));
const remove = (i: number) => (): ImageChange[] => [{ index: i, action: 'remove' }];
const replace = (i: number, box?: PageImage['box'], rotation?: number) => (): ImageChange[] => [
  { index: i, action: 'replace', bytes: PNG, mime: 'image/png', box, rotation },
];

const CASES: Case[] = [
  {
    name: 'page-level image (2 pages, annotation, outline, field, metadata)',
    extras: true,
    build: (_d, a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: draw('120 0 0 90 40 60'),
            rm: '',
            mv: draw('100 0 0 75 150 150'),
            rp: draw('120 0 0 60 40 75', 'Nw'),
            rp90: draw('0 -100 50 0 175 200', 'Nw'),
          }),
        xobjects: { Nw: a.png },
      },
      { content: TEXT + draw('50 0 0 40 100 100') },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
      { label: 'replace (PNG with alpha, fitted)', ref: 'rp', change: replace(0) },
      {
        label: 'replace into a box, turned 90°',
        ref: 'rp90',
        change: replace(0, { x: 150, y: 100, w: 100, h: 100 }, 90),
      },
    ],
  },
  {
    name: 'nested q/cm',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: 'q 1 0 0 1 30 40 cm q 2 0 0 2 0 0 cm q 50 0 0 40 10 10 cm /Im Do Q Q Q\n',
            rm: '',
            mv: draw('60 0 0 45 170 190'),
          }),
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
    ],
  },
  {
    // No `cm … Do Q` of its own: the move is a second matrix in a q … Q around the draw.
    name: 'draw sharing its matrix with later content',
    build: (_d, a, v) => {
      const square = (m: string) =>
        `q 2 0 0 2 0 0 cm q 30 0 0 22.5 10 15 cm ${m}0 0 1 rg 0 0 0.1 0.1 re f Q Q\n`;
      return [
        {
          content:
            TEXT +
            pick(v, {
              o: square('/Im Do '),
              mv: draw('80 0 0 60 150 150') + square(''),
              rp: draw('60 0 0 30 20 37.5', 'Nw') + square(''),
            }),
          xobjects: { Nw: a.png },
        },
      ];
    },
    checks: [
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
      { label: 'replace', ref: 'rp', change: replace(0) },
    ],
  },
  {
    name: 'scaled and mirrored CTM',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: 'q 0.5 0 0 0.5 0 0 cm q -200 0 0 160 300 100 cm /Im Do Q Q\n',
            mv: draw('-100 0 0 80 260 150'),
          }),
      },
    ],
    checks: [{ label: 'place (keeps the mirror)', ref: 'mv', change: place([0]), inverse: true }],
  },
  {
    name: 'turned picture',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: draw('100 0 0 80 40 60'),
            mv: draw('86.6025403784 50 -40 69.2820323028 150 100'),
          }),
      },
    ],
    checks: [{ label: 'place turned 30° counter-clockwise', ref: 'mv', change: place([0]), inverse: true }],
  },
  {
    name: 'rectangular clip',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: 'q 30 30 200 200 re W n q 100 0 0 80 50 50 cm /Im Do Q Q\n',
            in: 'q 30 30 200 200 re W n q 80 0 0 60 120 140 cm /Im Do Q Q\n',
            out: 'q 30 30 200 200 re W n Q\n' + draw('100 0 0 80 180 180'),
          }),
      },
    ],
    checks: [
      { label: 'place inside the clip (in place)', ref: 'in', change: place([0]), inverse: true },
      { label: 'place outside the clip (raised)', ref: 'out', change: place([0]), raised: [0] },
    ],
  },
  {
    name: 'non-rectangular clip',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          'q 20 20 m 280 20 l 150 280 l h W n ' +
          pick(v, {
            o: 'q 100 0 0 80 100 60 cm /Im Do Q Q\n',
            rm: 'Q\n',
            mv: 'Q\n' + draw('60 0 0 48 120 100'),
          }),
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place (raised)', ref: 'mv', change: place([0]), raised: [0] },
    ],
  },
  {
    name: 'form drawn once',
    build: (doc, a, v) => [
      {
        content: TEXT + 'q /Fm Do Q\n',
        xobjects: {
          Fm: form(
            doc,
            a,
            pick(v, { o: draw('100 0 0 80 30 40'), rm: '', mv: draw('90 0 0 60 150 150') }) +
              'BT /F1 10 Tf 30 20 Td (In form) Tj ET',
            { matrix: [1, 0, 0, 1, 10, 20] },
          ),
        },
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
    ],
  },
  {
    name: 'form drawn twice on the page',
    build: (doc, a, v) => {
      const body = (m: string) => `${m ? draw(m) : ''}BT /F1 10 Tf 20 150 Td (Twice) Tj ET`;
      const twice = form(doc, a, body('60 0 0 40 20 160'));
      return [
        {
          content: TEXT + '/A Do q 1 0 0 1 150 0 cm /B Do Q\n',
          xobjects: pick(v, {
            o: { A: twice, B: twice },
            rm0: { A: form(doc, a, body('')), B: twice },
            mv1: { A: twice, B: form(doc, a, body('50 0 0 35 30 60')) },
          }),
        },
      ];
    },
    checks: [
      { label: 'remove in the first drawing', ref: 'rm0', change: remove(0) },
      { label: 'place in the second drawing', ref: 'mv1', change: place([1]), inverse: true },
    ],
  },
  {
    name: 'form shared by two pages',
    build: (doc, a, v) => {
      const shared = form(doc, a, draw('100 0 0 80 30 40') + 'BT /F1 10 Tf 30 20 Td (Shared) Tj ET');
      const first = pick(v, {
        o: shared,
        rm: form(doc, a, 'BT /F1 10 Tf 30 20 Td (Shared) Tj ET'),
        mv: form(doc, a, draw('70 0 0 56 180 150') + 'BT /F1 10 Tf 30 20 Td (Shared) Tj ET'),
      });
      return [
        { content: TEXT + '/Fm Do\n', xobjects: { Fm: first } },
        { content: TEXT + '/Fm Do\n', xobjects: { Fm: shared } },
      ];
    },
    checks: [
      { label: 'remove on page 1', ref: 'rm', change: remove(0) },
      { label: 'place on page 1', ref: 'mv', change: place([0]), inverse: true },
    ],
  },
  {
    name: 'same XObject drawn twice',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: draw('60 0 0 45 30 60') + draw('60 0 0 45 180 60'),
            rm1: draw('60 0 0 45 30 60'),
            mv0: draw('60 0 0 45 100 150') + draw('60 0 0 45 180 60'),
          }),
      },
    ],
    checks: [
      { label: 'remove the second draw', ref: 'rm1', change: remove(1) },
      { label: 'place the first draw', ref: 'mv0', change: place([0]), inverse: true },
    ],
  },
  {
    name: 'inline image',
    build: (_d, a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: inline('80 0 0 60 50 50'),
            rm: '',
            mv: inline('100 0 0 75 150 150'),
            rp: draw('80 0 0 40 50 60', 'Nw'),
          }),
        xobjects: { Nw: a.png },
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
      { label: 'replace', ref: 'rp', change: replace(0) },
    ],
  },
  {
    name: 'soft mask (alpha)',
    build: (_d, _a, v) => [
      {
        content:
          'q 1 1 0 rg 0 0 300 300 re f Q\n' +
          TEXT +
          pick(v, { o: draw('120 0 0 90 40 60', 'Al'), rm: '', mv: draw('120 0 0 90 150 160', 'Al') }),
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
    ],
  },
  {
    name: 'stencil mask',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: 'q 0.8 0.1 0.1 rg 80 0 0 40 40 60 cm /St Do Q\n',
            rm: '',
            mv: 'q 0.8 0.1 0.1 rg 100 0 0 50 150 150 cm /St Do Q\n',
          }),
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
    ],
  },
  {
    name: 'stencil mask under a clip',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: 'q 30 30 150 150 re W n 0.8 0.1 0.1 rg q 80 0 0 40 40 60 cm /St Do Q Q\n',
            up: 'q 30 30 150 150 re W n 0.8 0.1 0.1 rg Q\nq 0.8 0.1 0.1 rg 80 0 0 40 200 220 cm /St Do Q\n',
          }),
      },
    ],
    checks: [
      { label: 'place outside the clip (raised, fill kept)', ref: 'up', change: place([0]), raised: [0] },
    ],
  },
  {
    name: 'CMYK and indexed images',
    build: (_d, _a, v) => [
      {
        content:
          TEXT +
          pick(v, {
            o: draw('60 0 0 60 30 60', 'Ck') + draw('120 0 0 30 120 60', 'Ix'),
            mv: draw('50 0 0 50 200 180', 'Ck') + draw('100 0 0 25 40 150', 'Ix'),
          }),
      },
    ],
    checks: [{ label: 'place both', ref: 'mv', change: place([0], [1]), inverse: true }],
  },
  ...[90, 270].map((rotate): Case => ({
    name: `/Rotate ${rotate} with a shifted crop box`,
    build: (_d, _a, v) => [
      {
        size: [400, 300],
        crop: [20, 30, 300, 250],
        rotate,
        content:
          'BT /F1 14 Tf 40 250 Td (Turned page) Tj ET\n' +
          pick(v, { o: draw('100 0 0 80 60 60'), rm: '', mv: draw('80 0 0 50 200 150') }),
      },
    ],
    checks: [
      { label: 'remove', ref: 'rm', change: remove(0) },
      { label: 'place', ref: 'mv', change: place([0]), inverse: true },
    ],
  })),
  {
    name: 'image under text and image over text',
    build: (_d, _a, v) => [
      {
        content:
          pick(v, {
            o: draw('200 0 0 60 10 250', 'Ck'),
            mv0: draw('150 0 0 50 30 245', 'Ck'),
            mv1: draw('200 0 0 60 10 250', 'Ck'),
          }) +
          TEXT +
          pick(v, {
            o: draw('50 0 0 40 60 255'),
            mv0: draw('50 0 0 40 60 255'),
            mv1: draw('60 0 0 45 120 250'),
          }),
      },
    ],
    checks: [
      { label: 'place the one under the text', ref: 'mv0', change: place([0]), inverse: true },
      { label: 'place the one over the text', ref: 'mv1', change: place([1]), inverse: true },
    ],
  },
];

/* ---------------------------------------------------------------------------------------------- the proof */

describe('changeImages against natively built references', () => {
  for (const c of CASES)
    for (const check of c.checks)
      it(`${c.name}: ${check.label}`, async () => {
        const pageIndex = c.page ?? 0;
        const original = await build(c.build, 'o', c.extras);
        const reference = await build(c.build, check.ref, c.extras);
        const doc = await PDFDocument.load(original);
        const before = pageImages(doc, pageIndex);
        const refImages = pageImages(await PDFDocument.load(reference), pageIndex);
        const changes = check.change(before, refImages);
        const result = await changeImages(doc, pageIndex, changes);
        expect(result).toEqual({ ok: true, raised: check.raised ?? [] });
        const out = await doc.save();

        const pages = await compare(out, reference);
        const row: Record<string, unknown> = { case: c.name, check: check.label, pages };
        report.push(row);
        expect(pages.every((p) => p.text && p.extras)).toBe(true);
        expect(pages.map((p) => [p.pdfjs, p.pdfium])).toEqual(pages.map(() => [0, 0]));

        // It reopens and lists what the reference lists, at the same places.
        const reopened = await PDFDocument.load(out);
        const listed = pageImages(reopened, pageIndex);
        // Boxes to 1e-6 pt: a turned picture's corners are irrational.
        const seen = (list: PageImage[]) =>
          list.map((i) => [i.kind, i.issue, ...Object.values(i.box).map((v) => Math.round(v * 1e6))]);
        expect(seen(listed)).toEqual(seen(refImages));
        if (c.extras) {
          expect(reopened.getTitle()).toBe('Pictures');
          expect(reopened.getAuthor()).toBe('Image engine test');
          expect(reopened.getForm().getTextField('name').getText()).toBe('Ada');
        }

        if (check.inverse) {
          const back = changes.map((ch) => ({
            index: ch.index,
            action: 'place' as const,
            box: before[ch.index].frame,
            rotation: before[ch.index].rotation,
          }));
          expect(await changeImages(reopened, pageIndex, back)).toEqual({ ok: true, raised: [] });
          const restored = await compare(await reopened.save(), original);
          row.inverse = restored;
          expect(restored.map((p) => [p.pdfjs, p.pdfium, p.text])).toEqual(restored.map(() => [0, 0, true]));
        }
      });
});

/* ---------------------------------------------------------------------------------------- what it reports */

async function load(fn: Build, variant = 'o') {
  return PDFDocument.load(await build(fn, variant));
}
const caseNamed = (name: string) => CASES.find((c) => c.name.startsWith(name))!;

describe('pageImages', () => {
  it('reports visual boxes, turn and frame on /Rotate 90 and 270 pages with a shifted crop box', async () => {
    const [r90] = pageImages(await load(caseNamed('/Rotate 90').build), 0);
    // User x 60–160, y 60–140; crop (20, 30, 300 × 250); turned 90°: visual x = y − 30, y = x − 20.
    expect(r90.box).toEqual({ x: 30, y: 40, w: 80, h: 100 });
    expect(r90.rotation).toBe(90);
    expect(r90.frame).toEqual({ x: 20, y: 50, w: 100, h: 80 });
    expect(r90.quad).toEqual([
      [110, 40],
      [110, 140],
      [30, 140],
      [30, 40],
    ]);
    expect(r90.coverage).toBeCloseTo(8000 / (300 * 250), 9);
    const [r270] = pageImages(await load(caseNamed('/Rotate 270').build), 0);
    // Visual x = 280 − y, y = 320 − x.
    expect(r270.box).toEqual({ x: 140, y: 160, w: 80, h: 100 });
    expect(r270.rotation).toBe(270);
  });

  it('reports names, references, sizes, mirror, turn, stencil, inline and clips', async () => {
    const [img] = pageImages(await load(caseNamed('page-level').build), 0);
    expect(img).toMatchObject({ name: 'Im', kind: 'xobject', pixelWidth: 4, pixelHeight: 3, stencil: false });
    expect(img.ref).toMatch(/^\d+ 0 R$/);
    expect(img.box).toEqual({ x: 40, y: 150, w: 120, h: 90 });
    expect([img.rotation, img.flipped, img.skewed, img.clipped, img.inForm, img.issue]).toEqual([
      0,
      false,
      false,
      false,
      false,
      null,
    ]);
    expect(pageImages(await load(caseNamed('scaled and mirrored').build), 0)[0].flipped).toBe(true);
    expect(pageImages(await load(caseNamed('turned').build, 'mv'), 0)[0].rotation).toBeCloseTo(330, 6);
    expect(pageImages(await load(caseNamed('stencil mask').build), 0)[0].stencil).toBe(true);
    const [inl] = pageImages(await load(caseNamed('inline').build), 0);
    expect(inl).toMatchObject({
      kind: 'inline',
      name: null,
      ref: null,
      pixelWidth: 4,
      pixelHeight: 3,
      issue: null,
    });
    expect(pageImages(await load(caseNamed('rectangular').build), 0)[0].clipped).toBe(false);
    expect(pageImages(await load(caseNamed('non-rectangular').build), 0)[0].clipped).toBe(true);
    const cropped = await load(() => [{ content: 'q 60 60 50 50 re W n ' + draw('100 0 0 80 40 40') + 'Q' }]);
    expect(pageImages(cropped, 0)[0].clipped).toBe(true);
    const full = await load(() => [{ content: draw('300 0 0 300 0 0') }]);
    expect(pageImages(full, 0)[0].coverage).toBe(1);
  });

  it('tells form drawings apart and says when a form is shared', async () => {
    expect(pageImages(await load(caseNamed('form drawn once').build), 0)[0]).toMatchObject({
      inForm: true,
      formShared: false,
    });
    const twice = pageImages(await load(caseNamed('form drawn twice').build), 0);
    expect(twice.map((i) => [i.inForm, i.formShared, i.box.x])).toEqual([
      [true, true, 20],
      [true, true, 170],
    ]);
    expect(pageImages(await load(caseNamed('form shared by two pages').build), 0)[0].formShared).toBe(true);
  });
});

/* ------------------------------------------------------------------------------- files, refusals, issues */

/** The file is exactly as it was: same objects, same page content. */
function unchanged(doc: PDFDocument, page: number, objects: number, content: Uint8Array) {
  expect(doc.context.enumerateIndirectObjects().length).toBe(objects);
  expect(pageContentBytes(doc.getPage(page))).toEqual(content);
}
async function refused(doc: PDFDocument, changes: ImageChange[], reason: string) {
  const objects = doc.context.enumerateIndirectObjects().length;
  const content = pageContentBytes(doc.getPage(0));
  expect(await changeImages(doc, 0, changes)).toEqual({ ok: false, raised: [], reason });
  unchanged(doc, 0, objects, content);
}
const xobjectNames = (doc: PDFDocument, page = 0) =>
  doc
    .getPage(page)
    .node.Resources()!
    .lookupMaybe(N('XObject'), PDFDict)!
    .keys()
    .map((k) => k.decodeText());

describe('the file after a change', () => {
  it('drops a removed picture from the page resources and from the file when nothing else uses it', async () => {
    const doc = await load((_d, a) => [
      { content: TEXT + draw('120 0 0 90 40 60'), bare: true, xobjects: { Im: a.img } },
    ]);
    const ref = doc.getPage(0).node.Resources()!.lookupMaybe(N('XObject'), PDFDict)!.get(N('Im')) as PDFRef;
    expect(await changeImages(doc, 0, [{ index: 0, action: 'remove' }])).toEqual({ ok: true, raised: [] });
    const out = await PDFDocument.load(await doc.save());
    expect(xobjectNames(out)).toEqual([]);
    expect(out.context.lookup(ref)).toBeUndefined();
  });

  it('keeps a removed picture that another page uses, and its other draw on the same page', async () => {
    const doc = await load(caseNamed('page-level').build);
    expect(await changeImages(doc, 0, [{ index: 0, action: 'remove' }])).toEqual({ ok: true, raised: [] });
    const out = await PDFDocument.load(await doc.save());
    expect(xobjectNames(out)).not.toContain('Im');
    expect(xobjectNames(out, 1)).toContain('Im');
    const twice = await load(caseNamed('same XObject').build);
    expect(await changeImages(twice, 0, [{ index: 1, action: 'remove' }])).toEqual({ ok: true, raised: [] });
    expect(xobjectNames(twice)).toContain('Im');
    expect(pageImages(twice, 0).map((i) => i.box.x)).toEqual([30]);
  });

  it('never changes a shared form: the other page keeps it byte for byte, an unshared original leaves the file', async () => {
    const doc = await load(caseNamed('form shared by two pages').build);
    const formRef = (p: number) =>
      doc.getPage(p).node.Resources()!.lookupMaybe(N('XObject'), PDFDict)!.get(N('Fm')) as PDFRef;
    const shared = formRef(1);
    const bytes = (doc.context.lookup(shared) as unknown as { getContents(): Uint8Array })
      .getContents()
      .slice();
    expect(await changeImages(doc, 0, [{ index: 0, action: 'remove' }])).toEqual({ ok: true, raised: [] });
    expect(formRef(1)).toBe(shared);
    expect(formRef(0)).not.toBe(shared);
    expect((doc.context.lookup(shared) as unknown as { getContents(): Uint8Array }).getContents()).toEqual(
      bytes,
    );

    const once = await load(caseNamed('form drawn once').build);
    const original = once
      .getPage(0)
      .node.Resources()!
      .lookupMaybe(N('XObject'), PDFDict)!
      .get(N('Fm')) as PDFRef;
    expect(await changeImages(once, 0, [{ index: 0, action: 'remove' }])).toEqual({ ok: true, raised: [] });
    expect(once.context.lookup(original)).toBeUndefined();
  });

  it('keeps the page content when nothing is asked', async () => {
    const doc = await load(caseNamed('page-level').build);
    expect(await changeImages(doc, 0, [])).toEqual({ ok: true, raised: [] });
  });
});

describe('what is refused', () => {
  it('an annotation appearance, a tiling pattern and a Type 3 glyph are listed with an issue and refused', async () => {
    const doc = await load((d, a) => {
      const stamp = d.context.register(
        d.context.obj({
          Type: 'Annot',
          Subtype: 'Stamp',
          Rect: [200, 200, 280, 260],
          AP: { N: form(d, a, draw('40 0 0 30 0 0'), { bbox: [0, 0, 40, 30] }) },
        }),
      );
      const pattern = raw(
        d,
        {
          PatternType: 1,
          PaintType: 1,
          TilingType: 1,
          BBox: [0, 0, 20, 20],
          XStep: 20,
          YStep: 20,
          Resources: { XObject: { Im: a.img } },
        },
        latin1('20 0 0 20 0 0 cm /Im Do'),
      );
      const glyph = raw(d, {}, latin1('1000 0 d0 1000 0 0 1000 0 0 cm /Im Do'));
      const type3 = d.context.register(
        d.context.obj({
          Type: 'Font',
          Subtype: 'Type3',
          FontBBox: [0, 0, 1000, 1000],
          FontMatrix: [0.001, 0, 0, 0.001, 0, 0],
          CharProcs: { a: glyph },
          Encoding: { Type: 'Encoding', Differences: [97, N('a')] },
          FirstChar: 97,
          LastChar: 97,
          Widths: [1000],
          Resources: { XObject: { Im: a.img } },
        }),
      );
      stampRef = stamp;
      return [
        {
          content: '/Pattern cs /P1 scn 0 0 100 100 re f BT /T3 40 Tf 150 40 Td (a) Tj ET\n',
          resources: { Pattern: { P1: pattern }, Font: { F1: a.font, T3: type3 } },
        },
      ];
    }, 'o');
    // The stamp is attached after the build (pages are made by build()).
    doc.getPage(0).node.set(N('Annots'), doc.context.obj([stampRef]));
    const images = pageImages(doc, 0);
    expect(images.map((i) => [i.where, i.issue])).toEqual([
      ['annotation', IMAGE_ISSUE.annotation],
      ['pattern', IMAGE_ISSUE.pattern],
      ['type3', IMAGE_ISSUE.type3],
    ]);
    expect(images[0].box).toEqual({ x: 200, y: 40, w: 80, h: 60 });
    for (const index of [0, 1, 2]) await refused(doc, [{ index, action: 'remove' }], images[index].issue!);
  });

  it('forms nested deeper than the text scan follows make the whole page unchangeable', async () => {
    const doc = await load((d, a) => {
      let inner = form(d, a, draw('50 0 0 40 10 10'));
      for (let i = 0; i < 3; i++) inner = form(d, a, '/Fx Do', { xobjects: { Fx: inner } });
      return [{ content: TEXT + draw('60 0 0 45 150 150') + '/Fx Do\n', xobjects: { Fx: inner } }];
    });
    const images = pageImages(doc, 0);
    expect(images.map((i) => i.issue)).toEqual([IMAGE_ISSUE.page]);
    await refused(
      doc,
      [{ index: 0, action: 'place', box: { x: 10, y: 10, w: 20, h: 20 } }],
      IMAGE_ISSUE.page,
    );
  });

  it('a raise that would lose binary inline data, an ExtGState or a non-device stencil colour', async () => {
    const binary = await load(() => [
      { content: 'q 30 30 100 100 re W n ' + inline('40 0 0 30 40 40') + 'Q' },
    ]);
    await refused(
      binary,
      [{ index: 0, action: 'place', box: { x: 200, y: 20, w: 40, h: 30 } }],
      IMAGE_REFUSED.raise,
    );
    const alpha = await load(() => [
      {
        content: 'q /G1 gs 30 30 100 100 re W n ' + draw('40 0 0 30 40 40') + 'Q',
        resources: { ExtGState: { G1: { Type: 'ExtGState', ca: 0.5 } } },
      },
    ]);
    await refused(
      alpha,
      [{ index: 0, action: 'place', box: { x: 200, y: 20, w: 40, h: 30 } }],
      IMAGE_REFUSED.raise,
    );
    // Inside its clip the same picture moves in place, transparency kept.
    expect(
      await changeImages(alpha, 0, [{ index: 0, action: 'place', box: { x: 50, y: 200, w: 40, h: 30 } }]),
    ).toEqual({
      ok: true,
      raised: [],
    });
  });

  it('bad requests', async () => {
    const doc = await load(caseNamed('page-level').build);
    await refused(doc, [{ index: 9, action: 'remove' }], IMAGE_REFUSED.index);
    await refused(doc, [{ index: 0, action: 'place', box: { x: 0, y: 0, w: 0, h: 10 } }], IMAGE_REFUSED.box);
    await refused(
      doc,
      [{ index: 0, action: 'place', box: { x: NaN, y: 0, w: 5, h: 10 } }],
      IMAGE_REFUSED.box,
    );
    await refused(
      doc,
      [
        { index: 0, action: 'remove' },
        { index: 0, action: 'remove' },
      ],
      IMAGE_REFUSED.twice,
    );
    await refused(
      doc,
      [{ index: 0, action: 'replace', bytes: Uint8Array.of(1, 2, 3), mime: 'image/png' }],
      IMAGE_REFUSED.image,
    );
  });
});

let stampRef: PDFRef;
