/**
 * Shape engine proof (page-shapes.ts). Every PDF is built here from raw content streams. Each change is compared
 * with a REFERENCE: the same page written natively the way it should look afterwards. Both are rendered by pdf.js
 * and by PDFium at 2× and compared with no tolerance, their text is extracted by both engines and compared, and
 * the output reopens.
 */
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFName, rgb, StandardFonts, type PDFRef } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { changedPixels, type Raster } from '../../../tests/support/pdf-inspect';
import { pageImages } from './page-images';
import { changeShapes, pageShapes, SHAPE_REFUSED, type ShapeChange } from './page-shapes';
import { pageContentBytes } from './pdf-fonts';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
let pdfjs: PdfJs;
let pdfium: PDFiumLibrary;
beforeAll(async () => {
  pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfium = await PDFiumLibrary.init();
});

const SCALE = 2;
const latin1 = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0));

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
    return { raster, text };
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function viaPdfium(bytes: Uint8Array, index: number) {
  const doc = await pdfium.loadDocument(bytes);
  try {
    const page = doc.getPage(index);
    const image = await page.render({ scale: SCALE, render: 'bitmap' });
    return {
      raster: { width: image.width, height: image.height, data: new Uint8ClampedArray(image.data) } as Raster,
      text: page.getText(),
    };
  } finally {
    doc.destroy();
  }
}

/** Changed pixels in pdf.js and in PDFium (no tolerance), and whether both engines read the same text. */
async function compare(a: Uint8Array, b: Uint8Array, index = 0) {
  const [ja, jb, fa, fb] = await Promise.all([
    viaPdfjs(a, index),
    viaPdfjs(b, index),
    viaPdfium(a, index),
    viaPdfium(b, index),
  ]);
  return {
    pdfjs: changedPixels(ja.raster, jb.raster, 0),
    pdfium: changedPixels(fa.raster, fb.raster, 0),
    text: ja.text === jb.text && fa.text === fb.text,
  };
}
const SAME = { pdfjs: 0, pdfium: 0, text: true };

interface Spec {
  content: string | string[];
  rotate?: number;
  size?: [number, number];
  resources?: (doc: PDFDocument) => Record<string, unknown>;
}

async function build(specs: Spec[]): Promise<PDFDocument> {
  const doc = await PDFDocument.create();
  const font = (await doc.embedFont(StandardFonts.Helvetica)).ref;
  for (const spec of specs) {
    const page = doc.addPage(spec.size ?? [400, 300]);
    const parts = (Array.isArray(spec.content) ? spec.content : [spec.content]).map((c) =>
      doc.context.register(doc.context.stream(latin1(c))),
    );
    page.node.set(PDFName.of('Contents'), parts.length === 1 ? parts[0] : doc.context.obj(parts));
    page.node.set(
      PDFName.of('Resources'),
      doc.context.obj({ Font: { F1: font }, ...(spec.resources?.(doc) ?? {}) } as never),
    );
    if (spec.rotate) page.node.set(PDFName.of('Rotate'), doc.context.obj(spec.rotate));
  }
  return doc;
}

const TEXT = 'BT /F1 12 Tf 0 g 60 205 Td (Total 1 234,00) Tj ET';

/** Applies the changes to page 0 of a document built from `from`, and compares it with one built from `want`. */
async function check(from: Spec, changes: ShapeChange[], want: Spec) {
  const doc = await build([from]);
  const result = changeShapes(doc, 0, changes);
  expect(result).toEqual({ ok: true });
  const out = await doc.save();
  await PDFDocument.load(out);
  expect(await compare(out, await (await build([want])).save())).toEqual(SAME);
  return out;
}

describe('pageShapes', () => {
  it('lists fills, strokes and lines of the page content with their colours and boxes', async () => {
    const doc = await build([
      {
        content: `1 1 0 rg 50 200 300 20 re f ${TEXT} 0 0 1 RG 2 w 50 100 m 350 100 l S 0.5 g 0 0 0 1 K 60 20 80 40 re B`,
      },
    ]);
    const shapes = pageShapes(doc, 0);
    expect(shapes.map((s) => [s.index, s.kind, s.fill, s.stroke, s.strokeWidth])).toEqual([
      [0, 'rect', '#ffff00', null, 0],
      [1, 'line', null, '#0000ff', 2],
      [2, 'rect', '#808080', expect.stringMatching(/^#[0-9a-f]{6}$/), 2],
    ]);
    expect(shapes[0].box).toEqual({ x: 50, y: 80, w: 300, h: 20 });
    expect(shapes[1].box).toEqual({ x: 50, y: 200, w: 300, h: 0 });
    expect(shapes[0].d).toBe('M50 100L350 100L350 80L50 80Z');
  });

  it('reads a band drawn as lines inside its own clip, in scaled units', async () => {
    const doc = await build([{ content: BAND }]);
    const shapes = pageShapes(doc, 0);
    expect(shapes.map((s) => [s.kind, s.fill, s.stroke])).toEqual([
      ['rect', '#ffff00', null],
      ['line', null, '#000000'],
      ['line', null, '#000000'],
    ]);
    expect(shapes[0].box.x).toBeCloseTo(50, 9);
    expect(shapes[0].box.y).toBeCloseTo(80, 9);
    expect(shapes[0].box.w).toBeCloseTo(300, 9);
    expect(shapes[0].box.h).toBeCloseTo(20, 9);
  });

  it('follows the page rotation and a flipped page matrix', async () => {
    const doc = await build([{ content: '1 0 0 -1 0 300 cm 1 0 0 rg 10 20 100 30 re f', rotate: 90 }]);
    const [shape] = pageShapes(doc, 0);
    // User space (10, 250)-(110, 280) on a page turned a quarter: x from the bottom edge, y from the left.
    expect(shape.box).toEqual({ x: 250, y: 10, w: 30, h: 100 });
    expect(shape.kind).toBe('rect');
  });

  it('leaves out what it cannot change', async () => {
    const doc = await build([
      {
        content: [
          '1 g 0 0 400 300 re f', // the page's background
          'q 10 10 50 50 re W n Q', // only a clip
          'q 0 1 0 rg 20 20 30 30 re W f Q', // a fill that is also a clip
          '/Pattern cs /P1 scn 100 100 40 40 re f', // a pattern
          '/Fm Do', // inside a form
          '1 0 0 rg 200 200 20 20 re f', // the one shape
        ].join('\n'),
        resources: (d) => ({
          XObject: {
            Fm: d.context.register(
              d.context.stream(latin1('0 0 1 rg 0 0 10 10 re f'), {
                Type: 'XObject',
                Subtype: 'Form',
                BBox: [0, 0, 10, 10],
              } as never),
            ),
          },
        }),
      },
    ]);
    expect(pageShapes(doc, 0).map((s) => [s.index, s.fill])).toEqual([[3, '#ff0000']]);
    expect(changeShapes(doc, 0, [{ index: 1, remove: true }])).toEqual({
      ok: false,
      reason: SHAPE_REFUSED.index,
    });
  });
});

/** A band as a print driver writes it: units of 1/20 pt, the band inside its own clip, borders after it. */
const BAND = [
  '0.05 0 0 0.05 0 0 cm /DeviceRGB cs /DeviceRGB CS 2 J',
  'q 1000 4400 m 7000 4400 l 7000 4000 l 1000 4000 l h W n',
  '1.000 1.000 0.000 sc',
  'q 1000 4400 m 7000 4400 l 7000 4000 l 1000 4000 l 1000 4400 l q f Q n Q',
  'q 0.000 0.000 0.000 SC 0 w 1000 4400 m 7000 4400 l S Q',
  'q 0.000 0.000 0.000 SC 0 w 1000 4000 m 7000 4000 l S Q',
  'Q',
  'q 20 0 0 20 0 0 cm BT /F1 12 Tf 0 g 60 205 Td (Total 1 234,00) Tj ET Q',
].join('\n');

describe('paint order', () => {
  it('says which of a shape and a picture the page paints last', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([300, 300]);
    const png = createCanvas(4, 4).toBuffer('image/png');
    page.drawRectangle({ x: 20, y: 20, width: 200, height: 200, color: rgb(1, 0.9, 0.6) });
    page.drawImage(await doc.embedPng(png), { x: 60, y: 60, width: 100, height: 100 });
    page.drawRectangle({ x: 80, y: 80, width: 30, height: 30, color: rgb(0, 0, 1) });
    const saved = await PDFDocument.load(await doc.save());
    const [under, over] = pageShapes(saved, 0);
    const [picture] = pageImages(saved, 0);
    expect(picture.at).not.toBeNull();
    expect(under.at).toBeLessThan(picture.at!);
    expect(over.at).toBeGreaterThan(picture.at!);
  });
});

describe('changeShapes', () => {
  const plain = (rect: string, colour = '1 1 0 rg') => ({ content: `${colour} ${rect} re f ${TEXT}` });

  it('moves a band under its text, where it was in the drawing order', async () => {
    await check(
      plain('50 200 300 20'),
      [{ index: 0, box: { x: 50, y: 120, w: 300, h: 20 } }],
      plain('50 160 300 20'),
    );
  });

  it('resizes it', async () => {
    await check(
      plain('50 200 300 20'),
      [{ index: 0, box: { x: 60, y: 70, w: 150, h: 40 } }],
      plain('60 190 150 40'),
    );
  });

  it('recolours it without changing the colour of what follows', async () => {
    await check(
      { content: `1 1 0 rg 50 200 300 20 re f 50 100 30 30 re f ${TEXT}` },
      [{ index: 0, fill: '#00FF00' }],
      { content: `0 1 0 rg 50 200 300 20 re f 1 1 0 rg 50 100 30 30 re f ${TEXT}` },
    );
  });

  it('removes it and keeps the text', async () => {
    const out = await check(plain('50 200 300 20'), [{ index: 0, remove: true }], { content: TEXT });
    expect(pageShapes(await PDFDocument.load(out), 0)).toEqual([]);
  });

  it('adds and removes a border, and changes its width', async () => {
    await check(plain('50 200 300 20'), [{ index: 0, stroke: '#ff0000', strokeWidth: 3 }], {
      content: `q 1 0 0 RG 3 w 1 1 0 rg 50 200 300 20 re B Q ${TEXT}`,
    });
    await check(
      { content: `1 1 0 rg 0 0 1 RG 4 w 50 200 300 20 re B ${TEXT}` },
      [{ index: 0, stroke: null }],
      plain('50 200 300 20'),
    );
    await check(
      { content: `1 1 0 rg 0 0 1 RG 4 w 50 200 300 20 re B ${TEXT}` },
      [{ index: 0, fill: null, strokeWidth: 1 }],
      { content: `0 0 1 RG 1 w 50 200 300 20 re S ${TEXT}` },
    );
  });

  it('moves a line and a curved outline', async () => {
    await check(
      { content: `0 0 1 RG 2 w 50 100 m 350 100 l S ${TEXT}` },
      [{ index: 0, box: { x: 20, y: 250, w: 150, h: 0 } }],
      { content: `0 0 1 RG 2 w 20 50 m 170 50 l S ${TEXT}` },
    );
    await check(
      {
        content: `0 0.5 0 rg 100 100 m 100 150 200 150 200 100 c 200 60 150 60 v 100 60 100 100 y h f ${TEXT}`,
      },
      [{ index: 0, box: { x: 50, y: 60, w: 200, h: 180 } }],
      // Twice the size: x' = 2x - 150, y' = 2y - 60 in user space.
      { content: `0 0.5 0 rg 50 140 m 50 240 250 240 250 140 c 250 60 150 60 v 50 60 50 140 y h f ${TEXT}` },
    );
  });

  it('moves a band out of its own clip: drawn before the clip, in the state it was painted in', async () => {
    const out = await check({ content: BAND }, [{ index: 0, box: { x: 50, y: 120, w: 300, h: 20 } }], {
      content: [
        '0.05 0 0 0.05 0 0 cm /DeviceRGB cs /DeviceRGB CS 2 J',
        'q 1 1 0 sc 1000 3600 m 7000 3600 l 7000 3200 l 1000 3200 l h f Q',
        'q 1000 4400 m 7000 4400 l 7000 4000 l 1000 4000 l h W n',
        'q 0.000 0.000 0.000 SC 0 w 1000 4400 m 7000 4400 l S Q',
        'q 0.000 0.000 0.000 SC 0 w 1000 4000 m 7000 4000 l S Q',
        'Q',
        'q 20 0 0 20 0 0 cm BT /F1 12 Tf 0 g 60 205 Td (Total 1 234,00) Tj ET Q',
      ].join('\n'),
    });
    const [band] = pageShapes(await PDFDocument.load(out), 0);
    expect(band.fill).toBe('#ffff00');
    expect(band.box.y).toBeCloseTo(120, 6);
  });

  it('recolours that band in place and keeps it under the text', async () => {
    await check({ content: BAND }, [{ index: 0, fill: '#00ffff' }], {
      content: BAND.replace('1.000 1.000 0.000 sc', '0 1 1 sc'),
    });
  });

  it('changes several shapes at once, on a turned page', async () => {
    await check(
      { content: '1 0 0 rg 10 20 100 30 re f 0 0 1 rg 200 200 50 50 re f', rotate: 90 },
      [
        { index: 0, box: { x: 20, y: 10, w: 30, h: 100 } },
        { index: 1, remove: true },
      ],
      { content: '1 0 0 -1 0 300 cm 1 0 0 rg 10 250 100 30 re f', rotate: 90 },
    );
  });

  it('changes a page whose content is in several streams, and not another page sharing them', async () => {
    const doc = await build([{ content: ['1 1 0 rg 50 200', '300 20 re f', TEXT] }]);
    const shared = doc.getPage(0).node.get(PDFName.of('Contents')) as PDFRef;
    const second = doc.addPage([400, 300]);
    second.node.set(PDFName.of('Contents'), shared);
    second.node.set(PDFName.of('Resources'), doc.getPage(0).node.get(PDFName.of('Resources'))!);
    const before = await doc.save();
    expect(changeShapes(doc, 0, [{ index: 0, box: { x: 50, y: 120, w: 300, h: 20 } }])).toEqual({ ok: true });
    const out = await doc.save();
    expect(await compare(out, await (await build([plain('50 160 300 20')])).save())).toEqual(SAME);
    expect(await compare(out, before, 1)).toEqual(SAME);
  });

  it('refuses what it cannot do and leaves the page as it was', async () => {
    const doc = await build([plain('50 200 300 20')]);
    const before = pageContentBytes(doc.getPage(0));
    expect(changeShapes(doc, 0, [{ index: 5, remove: true }]).ok).toBe(false);
    expect(changeShapes(doc, 0, [{ index: 0, box: { x: NaN, y: 0, w: 1, h: 1 } }]).ok).toBe(false);
    expect(changeShapes(doc, 3, [{ index: 0, remove: true }]).ok).toBe(false);
    expect(pageContentBytes(doc.getPage(0))).toEqual(before);
    expect(changeShapes(doc, 0, [])).toEqual({ ok: true });
  });
});
