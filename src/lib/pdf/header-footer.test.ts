import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createCanvas } from '@napi-rs/canvas';
import { PDFDocument, PDFName, PDFDict } from 'pdf-lib';
import { emptyZones, headerFooterObjects, addHeaderFooter, type HeaderFooterSettings } from './header-footer';
import { validateUploadedFont } from './font-validation';
import { applyEdits } from './edit';
import type { TextObject } from './editor-model';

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
  it('embeds every bundled library font style into a PDF that reopens', async () => {
    const manifest = JSON.parse(readFileSync('public/fonts/library/manifest.json', 'utf8')) as {
      id: string;
      files: string[];
    }[];
    const doc = await PDFDocument.create();
    const objects: TextObject[] = [];
    for (const family of manifest)
      for (const file of family.files.filter((name) => name.endsWith('.woff'))) {
        const page = doc.addPage([595, 842]);
        const bold = file.includes('-700-'),
          italic = file.includes('-italic.');
        objects.push({
          id: file,
          page: doc.getPages().indexOf(page),
          type: 'text',
          text: 'Invoice Reference 123',
          x: 50,
          y: 50,
          w: 400,
          h: 40,
          font: 'Helvetica',
          size: 20,
          bold,
          italic,
          underline: false,
          color: '#123456',
          align: 'left',
          embeddedFont: {
            id: file,
            name: family.id,
            bytes: new Uint8Array(readFileSync(`public/fonts/library/${family.id}/${file}`)),
            bold,
            italic,
            subset: true,
            library: true,
          },
        });
      }
    const output = await applyEdits(await doc.save(), objects);
    const reopened = await PDFDocument.load(output);
    expect(reopened.getPageCount()).toBe(objects.length);
    expect(objects.length).toBeGreaterThan(60);
    for (const page of reopened.getPages())
      expect(page.node.Resources()!.lookup(PDFName.of('Font'), PDFDict).keys().length).toBe(1);
  });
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
    expect(() => validateUploadedFont(new Uint8Array(20))).toThrow(/TTF or OTF/);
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
