import { PDFDocument, PDFName } from 'pdf-lib';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadFixtures, type LoadedFixture } from '../../../tests/fixtures/edit-text/make-fixtures';
import { PdfOpError } from './ops';
import { documentFonts, documentFontsTask, releaseDoc, scanPage, scanPageTask } from './scan-page';

let fixtures: LoadedFixture[];
beforeAll(async () => {
  fixtures = await loadFixtures();
}, 120_000);

const fixture = (name: string) => fixtures.find((f) => f.name === name)!;
const load = (name: string) => PDFDocument.load(fixture(name).bytes);

describe('scanPage', () => {
  it('keeps the colour space and components of each show', async () => {
    const { shows } = scanPage(await load('colors'), 0);
    const runs = fixture('colors').runs;
    expect(shows.map((s) => s.fill.space)).toEqual(runs.map((r) => r.color.space));
    shows.forEach((s, i) =>
      s.fill.comps.forEach((v, k) => expect(v).toBeCloseTo(runs[i].color.values[k], 6)),
    );
    expect(shows.find((s) => s.fill.space === 'cmyk')!.fill).toEqual({
      space: 'cmyk',
      comps: [0, 1, 1, 0],
      hex: '#ff2e17',
    });
    expect(shows.at(-1)!.fill).toEqual({ space: 'gray', comps: [0.5], hex: '#808080' });
  });

  it('reports Tc, Tw and Tz, and sizes through Tm and CTM scaling', async () => {
    const spacing = scanPage(await load('spacing'), 0).shows;
    expect(spacing.map((s) => [s.charSpacing, s.wordSpacing, s.hScale])).toEqual(
      fixture('spacing').runs.map((r) => [r.charSpacing, r.wordSpacing, r.hScale]),
    );
    const sizes = scanPage(await load('sizes'), 0).shows;
    sizes.forEach((s, i) => expect(s.size).toBeCloseTo(fixture('sizes').runs[i].size, 6));
  });

  it('maps origins and baseline angles to visual page points on rotated text and pages', async () => {
    const doc = await load('rotated');
    const upright = scanPage(doc, 0);
    expect(upright.box.rotation).toBe(0);
    const by = (text: string) => fixture('rotated').runs.findIndex((r) => r.str === text);
    const ninety = upright.shows[by('Rotated ninety degrees')];
    expect(ninety.visual.x).toBeCloseTo(300, 6);
    expect(ninety.visual.y).toBeCloseTo(842 - 300, 6);
    expect(ninety.visual.angle).toBeCloseTo(-90, 6); // counter-clockwise in user space
    expect(upright.shows[by('Rotated thirty degrees')].visual.angle).toBeCloseTo(-30, 2);
    expect(upright.shows[by('Upright reference')].visual).toEqual({ x: 72, y: 842 - 760, angle: 0 });

    // /Rotate 90: upright user-space text reads top to bottom on screen.
    const rotatedPage = scanPage(doc, 1);
    expect(rotatedPage.box).toMatchObject({ rotation: 90, visualWidth: 842, visualHeight: 595 });
    const [show] = rotatedPage.shows;
    expect(show.origin).toEqual([72, 760]);
    expect(show.visual.x).toBeCloseTo(760, 6);
    expect(show.visual.y).toBeCloseTo(72, 6);
    expect(show.visual.angle).toBeCloseTo(90, 6);
  });

  it('identifies each show font by its descriptor, following form XObjects', async () => {
    const scan = scanPage(await load('structures'), 0);
    const [visible, ocr, form] = scan.shows; // the form XObject is drawn last
    expect(visible.path).toEqual([]);
    expect(form.path).toHaveLength(1);
    expect(ocr.renderMode).toBe(3);
    for (const s of scan.shows) expect(scan.fonts[s.font!].baseFont.raw).toBe('Helvetica');
    // One font object under two resource names (page and form): one descriptor, keyed by its reference.
    expect(form.resource).not.toBe(visible.resource);
    expect(form.font).toBe(visible.font);
    expect(visible.font).toMatch(/^\d+ \d+ R$/);
    // Every glyph origin is listed for the item match; the descriptors carry no font program bytes.
    expect(visible.points.length).toBe(2 * 'Visible body text'.length);
    expect(JSON.stringify(Object.values(scan.fonts).map((f) => f.embedded))).not.toMatch(/bytes/);
  });

  it('gives direct font dictionaries page-scoped ids', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([200, 200]);
    const direct = doc.context.obj({ F9: { Type: 'Font', Subtype: 'Type1', BaseFont: 'Helvetica' } });
    page.node.normalizedEntries().Resources.set(PDFName.of('Font'), direct);
    const content = doc.context.stream('BT /F9 10 Tf 20 100 Td (Hi) Tj ET');
    page.node.set(PDFName.of('Contents'), doc.context.register(content));
    const scan = scanPage(await PDFDocument.load(await doc.save()), 0);
    expect(scan.shows[0].font).toBe('p0:[]:F9');
    expect(scan.fonts['p0:[]:F9'].baseFont.raw).toBe('Helvetica');
  });
});

describe('documentFonts', () => {
  it('lists every font resource once, by display name, without reading content', async () => {
    const fonts = documentFonts(await load('custom-subset'));
    expect(fonts.map((f) => [f.display, f.weight, f.embedded, f.subsetTag])).toEqual([
      ['Arial Bold', 700, true, 'ABCDEF'],
      ['Calibri Light', 300, true, 'BCDFEE'],
      ['Montserrat Bold', 700, true, 'HIJKLM'],
      ['Myriad Pro', 400, true, 'IJKLMN'],
    ]);
    const structures = documentFonts(await load('structures'));
    // The page's Helvetica and the form XObject's Helvetica are the same object.
    expect(structures.map((f) => f.display)).toEqual(['Helvetica']);
    expect(structures[0]).toMatchObject({ embedded: false, subtype: 'Type1' });
  });
});

describe('worker tasks', () => {
  const bytes = () => fixture('colors').bytes.slice();

  it('asks for the bytes once, then scans from the cached document until it is released', async () => {
    releaseDoc();
    await expect(scanPageTask('doc-a', 0, null)).rejects.toMatchObject({ code: 'NEED_BYTES' });
    expect((await scanPageTask('doc-a', 0, bytes()))!.shows).toHaveLength(6);
    expect((await scanPageTask('doc-a', 0, null))!.shows).toHaveLength(6);
    expect(await scanPageTask('doc-a', 5, null)).toBeNull();
    expect(await scanPageTask('doc-a', -1, null)).toBeNull();
    expect((await documentFontsTask('doc-a', null)).map((f) => f.display)).toEqual(['Arial']);
    releaseDoc('doc-a');
    await expect(scanPageTask('doc-a', 0, null)).rejects.toBeInstanceOf(PdfOpError);
  });

  it('keeps at most two documents', async () => {
    releaseDoc();
    for (const token of ['one', 'two', 'three']) await scanPageTask(token, 0, bytes());
    await expect(scanPageTask('one', 0, null)).rejects.toMatchObject({ code: 'NEED_BYTES' });
    expect(await scanPageTask('three', 0, null)).not.toBeNull();
    releaseDoc();
  });

  it('rejects malformed bytes without keeping them, and skips encrypted files', async () => {
    releaseDoc();
    await expect(scanPageTask('junk', 0, new TextEncoder().encode('%PDF-1.7 not really'))).rejects.toThrow();
    await expect(scanPageTask('junk', 0, null)).rejects.toMatchObject({ code: 'NEED_BYTES' });

    const doc = await PDFDocument.load(fixture('colors').bytes);
    doc.context.trailerInfo.Encrypt = doc.context.obj({ Filter: 'Standard', V: 1, R: 2 });
    const encrypted = await doc.save();
    expect(await scanPageTask('locked', 0, encrypted)).toBeNull();
    expect(await documentFontsTask('locked', null)).toEqual([]);
    releaseDoc();
  });
});
