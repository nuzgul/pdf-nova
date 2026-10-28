import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFName, PDFDict } from 'pdf-lib';
import { emptyZones, headerFooterObjects, addHeaderFooter, type HeaderFooterSettings } from './header-footer';
import { validateUploadedFont } from './font-validation';

const settings = (): HeaderFooterSettings => ({
  zones: emptyZones(),
  firstZones: emptyZones(),
  differentFirst: false,
  margin: 28,
  range: '',
  parity: 'all',
  divider: false,
  filename: 'report.pdf',
  title: 'Quarterly report',
  date: '2026-09-30',
  time: '12:00',
});
describe('header/footer layout and embedded fonts', () => {
  // Every library face is embedded, exported and reopened in src/features/editor/font-library.test.ts.
  it('positions six independent zones, expands tokens, filters ranges and gives first page its own layout', () => {
    const s = settings();
    s.zones.forEach((z, i) => {
      z.content = 'text';
      z.text = `${i} {n}/{total}`;
    });
    const objects = headerFooterObjects(s, 1, 150, 595, 842);
    expect(objects).toHaveLength(6);
    expect(objects[1]).toMatchObject({ text: '1 2/150', align: 'center', y: 28 });
    expect(objects[5]).toMatchObject({ text: '5 2/150', align: 'right', y: 796.25 });
    s.parity = 'odd';
    expect(headerFooterObjects(s, 1, 150, 595, 842)).toEqual([]);
    s.parity = 'all';
    s.range = '3-5';
    expect(headerFooterObjects(s, 1, 150, 595, 842)).toEqual([]);
    s.range = '';
    s.differentFirst = true;
    expect(headerFooterObjects(s, 0, 150, 595, 842)).toEqual([]);
  });
  it('reopens a 150-page export with embedded library fonts and bounded repeated image resources', async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 150; i++) doc.addPage([595, 842]);
    const s = settings();
    s.zones[1] = {
      ...s.zones[1],
      content: 'text',
      text: 'CONFIDENTIAL',
      font: {
        id: 'lato',
        name: 'Lato',
        bytes: new Uint8Array(readFileSync('public/fonts/library/lato/lato-latin-400-normal.woff')),
        bold: false,
        italic: false,
        subset: true,
        library: true,
      },
    };
    s.zones[4].content = 'page';
    const logo = createCanvas(120, 60);
    logo.getContext('2d').fillRect(0, 0, 120, 60);
    s.zones[0] = {
      ...s.zones[0],
      content: 'logo',
      image: { bytes: new Uint8Array(logo.toBuffer('image/png')), mime: 'image/png', width: 120, height: 60 },
    };
    const progress: number[] = [];
    const bytes = await addHeaderFooter(await doc.save(), s, (done) => progress.push(done));
    const reopened = await PDFDocument.load(bytes);
    expect(reopened.getPageCount()).toBe(150);
    const images = (page: number) =>
      reopened
        .getPage(page)
        .node.Resources()!
        .lookup(PDFName.of('XObject'), PDFDict)
        .values()
        .map((value) => value.toString());
    expect(images(0)).toEqual(images(149));
    expect(progress).toContain(75);
    expect(progress.at(-1)).toBe(150);
    expect(bytes.length).toBeLessThan(200000);
  });
  it('rejects malformed/restricted fonts and accepts an embeddable TTF', () => {
    expect(() => validateUploadedFont(new Uint8Array(20))).toThrow(/TTF, OTF, WOFF or WOFF2/);
    const bytes = new Uint8Array(
      readFileSync('node_modules/pdfjs-dist/standard_fonts/LiberationSans-Regular.ttf'),
    );
    expect(validateUploadedFont(bytes).subset).toBe(true);
    const view = new DataView(bytes.buffer);
    for (let i = 0; i < view.getUint16(4); i++) {
      const at = 12 + i * 16;
      if (view.getUint32(at) === 0x4f532f32) view.setUint16(view.getUint32(at + 8) + 8, 2);
    }
    expect(() => validateUploadedFont(bytes)).toThrow(/prohibits/);
  });
});
