import { concatTransformationMatrix, degrees, PDFDocument, PDFName, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { applyEdits } from './edit';
import {
  lineLayout,
  paragraphEnds,
  TEXT_PADDING,
  textHeight,
  wrapText,
  type EditorObject,
  type LinkTarget,
  type TextObject,
} from './editor-model';

async function pdf(rotation = 0, size: [number, number] = [595, 842]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage(size);
  page.setRotation(degrees(rotation));
  return doc.save();
}

/** Text items with positions in *visual* top-left coordinates, via pdf.js (what a reader shows). */
async function visualText(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const page = await doc.getPage(1);
  const viewport = page.getViewport({ scale: 1 });
  const content = await page.getTextContent();
  const items = content.items
    .filter((i): i is typeof i & { str: string; transform: number[] } => 'str' in i && !!i.str)
    .map((i) => {
      const [x, y] = viewport.convertToViewportPoint(i.transform[4], i.transform[5]);
      return { str: i.str, x, y };
    });
  const annotations = await page.getAnnotations();
  await doc.loadingTask.destroy();
  return { items, annotations, width: viewport.width, height: viewport.height };
}

const text = (over: Partial<TextObject> = {}): TextObject => ({
  id: 't1',
  type: 'text',
  page: 0,
  x: 100,
  y: 150,
  w: 300,
  h: 40,
  text: 'Hello PDF NOVA',
  font: 'Helvetica',
  size: 20,
  color: '#1e3a8a',
  bold: false,
  italic: false,
  underline: false,
  align: 'left',
  ...over,
});

describe('wrapText', () => {
  const measure = (s: string, size: number) => s.length * size * 0.5;
  it('wraps on words, keeps newlines and splits long words', () => {
    expect(wrapText('aaa bbb ccc', 44, 10, measure)).toEqual(['aaa bbb', 'ccc']);
    expect(wrapText('one\ntwo', 200, 10, measure)).toEqual(['one', 'two']);
    expect(wrapText('abcdefghij', 34, 10, measure)).toEqual(['abcdef', 'ghij']);
    expect(textHeight(2, 10)).toBeCloseTo(29);
  });

  it('knows which wrapped lines end a paragraph', () => {
    expect(paragraphEnds('aaa bbb ccc\nddd', 44, 10, measure)).toEqual([false, true, true]);
  });
});

describe('lineLayout', () => {
  it('offsets aligned lines and spreads justified lines over their spaces', () => {
    expect(lineLayout('left', 100, 60, 'a b', false)).toEqual({ dx: 0, gap: 0 });
    expect(lineLayout('center', 100, 60, 'a b', false)).toEqual({ dx: 20, gap: 0 });
    expect(lineLayout('right', 100, 60, 'a b', false)).toEqual({ dx: 40, gap: 0 });
    expect(lineLayout('justify', 100, 60, 'a b c', false)).toEqual({ dx: 0, gap: 20 });
    // The paragraph's last line, a line without spaces and an over-wide line stay as they are.
    expect(lineLayout('justify', 100, 60, 'a b c', true)).toEqual({ dx: 0, gap: 0 });
    expect(lineLayout('justify', 100, 60, 'abc', false)).toEqual({ dx: 0, gap: 0 });
    expect(lineLayout('justify', 100, 120, 'a b', false)).toEqual({ dx: 0, gap: 0 });
    // Right-to-left lines keep their start (right) edge.
    expect(lineLayout('justify', 100, 60, 'مرحبا بالعالم', false)).toEqual({ dx: 40, gap: 0 });
  });
});

describe('applyEdits', () => {
  for (const rotation of [0, 90, 180, 270]) {
    it(`places text where it was put in the editor on a ${rotation}° page`, async () => {
      const out = await applyEdits(await pdf(rotation), [text()]);
      const { items } = await visualText(out);
      const hello = items.find((i) => i.str.includes('Hello'));
      expect(hello).toBeDefined();
      // x = box x + padding; baseline = box y + padding + size * BASELINE
      expect(hello!.x).toBeCloseTo(102, 0);
      expect(hello!.y).toBeCloseTo(172, 0);
    });
  }

  it('writes URL, email and internal page links as real annotations', async () => {
    const doc = await PDFDocument.create();
    doc.addPage([595, 842]);
    doc.addPage([595, 842]);
    const objects: EditorObject[] = [
      {
        id: 'l1',
        type: 'link',
        page: 0,
        x: 50,
        y: 50,
        w: 100,
        h: 20,
        target: { kind: 'url', url: 'https://example.com/a' },
      },
      {
        id: 'l2',
        type: 'link',
        page: 0,
        x: 50,
        y: 100,
        w: 100,
        h: 20,
        target: { kind: 'email', email: 'a@b.co' },
      },
      { id: 'l3', type: 'link', page: 0, x: 50, y: 150, w: 100, h: 20, target: { kind: 'page', page: 2 } },
      { id: 'n1', type: 'note', page: 0, x: 300, y: 300, text: 'Check this — café', color: '#f59e0b' },
    ];
    const out = await applyEdits(await doc.save(), objects);
    const { annotations } = await visualText(out);
    const links = annotations.filter((a) => a.subtype === 'Link');
    expect(links.map((l) => l.url).filter(Boolean)).toEqual(['https://example.com/a', 'mailto:a@b.co']);
    expect(links.some((l) => Array.isArray(l.dest))).toBe(true);
    const note = annotations.find((a) => a.subtype === 'Text');
    expect(note?.contentsObj?.str).toBe('Check this — café');
    // Link rectangle is in user space: x 50..150, y from the bottom = 842-70..842-50
    expect(links[0].rect.map(Math.round)).toEqual([50, 772, 150, 792]);
  });

  it('writes link URIs with an unbalanced parenthesis or non-ASCII characters intact', async () => {
    const link = (id: string, y: number, target: LinkTarget) =>
      ({ id, type: 'link', page: 0, x: 50, y, w: 100, h: 20, target }) as EditorObject;
    const out = await applyEdits(await pdf(), [
      link('a', 50, { kind: 'url', url: 'https://example.com/smile:)?q=日本' }),
      link('b', 100, { kind: 'url', url: 'https://example.com/a\\b(c' }),
    ]);
    const { annotations } = await visualText(out);
    expect(annotations.filter((a) => a.subtype === 'Link').map((l) => l.url)).toEqual([
      'https://example.com/smile:)?q=%E6%97%A5%E6%9C%AC',
      'https://example.com/a/b(c',
    ]);
  });

  it('rejects unsafe or malformed links and unsupported characters', async () => {
    await expect(
      applyEdits(await pdf(), [
        {
          id: 'x',
          type: 'link',
          page: 0,
          x: 0,
          y: 0,
          w: 10,
          h: 10,
          target: { kind: 'url', url: 'javascript:alert(1)' },
        },
      ]),
    ).rejects.toMatchObject({ code: 'INVALID_INPUT' });
    await expect(applyEdits(await pdf(), [text({ text: 'مرحبا' })])).rejects.toMatchObject({
      code: 'UNSUPPORTED',
    });
  });

  it('draws shapes, whiteout, highlight, ink, lines and images without breaking the file', async () => {
    const png = Uint8Array.from(
      atob(
        'iVBORw0KGgoAAAANSUhEUgAAAAIAAAABCAYAAAD0In+KAAAAEUlEQVR42mP8z8Dwn4GBgQEAFpgC/q5ZF4oAAAAASUVORK5CYII=',
      ),
      (c) => c.charCodeAt(0),
    );
    const out = await applyEdits(await pdf(90), [
      {
        id: 'r',
        type: 'rect',
        page: 0,
        x: 10,
        y: 10,
        w: 50,
        h: 30,
        stroke: '#ff0000',
        fill: '#00ff00',
        strokeWidth: 2,
        opacity: 0.5,
        rotation: 30,
      },
      {
        id: 'e',
        type: 'ellipse',
        page: 0,
        x: 80,
        y: 10,
        w: 50,
        h: 30,
        stroke: '#0000ff',
        fill: null,
        strokeWidth: 1,
        opacity: 1,
      },
      { id: 'w', type: 'whiteout', page: 0, x: 10, y: 60, w: 100, h: 20, color: '#ffffff' },
      { id: 'h', type: 'highlight', page: 0, x: 10, y: 90, w: 100, h: 14, color: '#fde047' },
      {
        id: 'i',
        type: 'ink',
        page: 0,
        x: 0,
        y: 0,
        w: 0,
        h: 0,
        strokes: [
          [
            { x: 10, y: 120 },
            { x: 40, y: 140 },
          ],
        ],
        stroke: '#000000',
        strokeWidth: 2,
      },
      {
        id: 'ln',
        type: 'line',
        page: 0,
        x1: 10,
        y1: 160,
        x2: 120,
        y2: 200,
        stroke: '#111111',
        strokeWidth: 2,
        arrow: true,
      },
      {
        id: 'img',
        type: 'image',
        page: 0,
        x: 150,
        y: 150,
        w: 100,
        h: 50,
        bytes: png,
        mime: 'image/png',
        rotation: 90,
      },
    ]);
    const doc = await PDFDocument.load(out);
    expect(doc.getPageCount()).toBe(1);
    const xobjects = doc.getPage(0).node.Resources()?.lookup(PDFName.of('XObject'));
    expect(xobjects?.toString()).toContain('Image');
  });

  it('keeps existing content isolated from unbalanced graphics state', async () => {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595, 842]);
    const font = await doc.embedFont(StandardFonts.Helvetica);
    page.drawText('original', { x: 50, y: 50, size: 12, font });
    // Simulate a producer that leaves a scaled transform behind (no Q).
    page.pushOperators(concatTransformationMatrix(2, 0, 0, 2, 0, 0));
    const out = await applyEdits(await doc.save(), [text({ text: 'added' })]);
    const { items } = await visualText(out);
    const added = items.find((i) => i.str === 'added')!;
    expect(added.x).toBeCloseTo(102, 0);
  });
});

describe('applyEdits justified text', () => {
  it('stretches every line but the last to the box width, word by word', async () => {
    const o = text({
      align: 'justify',
      w: 260,
      size: 12,
      text: 'Justified paragraphs spread their words so that both edges of the column line up neatly.',
    });
    const out = await applyEdits(await pdf(), [o]);
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: out.slice() }).promise;
    const page = await doc.getPage(1);
    const { height } = page.getViewport({ scale: 1 });
    const words = (await page.getTextContent()).items
      .filter((i): i is typeof i & { str: string; transform: number[]; width: number } => 'str' in i)
      .filter((i) => i.str.trim())
      .map((i) => ({
        str: i.str,
        x: i.transform[4],
        right: i.transform[4] + i.width,
        y: height - i.transform[5],
      }));
    await doc.loadingTask.destroy();
    const lines = [...new Set(words.map((w) => Math.round(w.y)))].map((y) =>
      words.filter((w) => Math.round(w.y) === y),
    );
    expect(lines.length).toBeGreaterThanOrEqual(2);
    const left = o.x + TEXT_PADDING;
    const right = o.x + o.w - TEXT_PADDING;
    for (const line of lines.slice(0, -1)) {
      expect(line[0].x).toBeCloseTo(left, 1);
      expect(line.at(-1)!.right).toBeCloseTo(right, 1);
    }
    expect(lines.at(-1)![0].x).toBeCloseTo(left, 1);
    expect(lines.at(-1)!.at(-1)!.right).toBeLessThan(right - 20);
  });
});
