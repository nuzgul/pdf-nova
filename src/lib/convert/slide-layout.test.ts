import { describe, expect, it } from 'vitest';
import { buildLines, type TextPiece } from './pdf-structure';
import {
  groupLines,
  inkColor,
  officeFont,
  rotatedTextBox,
  textBoxFor,
  uniformColor,
  type RotatedText,
} from './slide-layout';

const piece = (str: string, x: number, y: number, over: Partial<TextPiece> = {}): TextPiece => ({
  str,
  x,
  y,
  width: str.length * (over.size ?? 10) * 0.5,
  size: 10,
  bold: false,
  italic: false,
  font: 'Helvetica',
  ...over,
});
/** Centred on `mid`. */
const mid = (str: string, m: number, y: number, over: Partial<TextPiece> = {}) =>
  piece(str, m - (str.length * (over.size ?? 10) * 0.5) / 2, y, over);

const texts = (lines: ReturnType<typeof groupLines>) =>
  lines.map((b) => b.lines.map((l) => l.runs.map((r) => r.text).join('')));

describe('slide text layout', () => {
  it('keeps a title, a bullet list and a two-column body as separate editable boxes', () => {
    const lines = buildLines(
      [
        piece('Quarterly review', 50, 60, { size: 28, bold: true, width: 230 }),
        piece('• Revenue up 12%', 50, 120, { size: 16 }),
        piece('• Costs flat', 50, 142, { size: 16 }),
        piece('• Hiring paused', 50, 164, { size: 16 }),
        piece('Left column text', 50, 240),
        piece('Right column text', 320, 240),
        piece('continues here', 50, 253),
        piece('and here', 320, 253),
      ],
      1.5,
    );
    const blocks = groupLines(lines);
    expect(texts(blocks)).toEqual([
      ['Quarterly review'],
      ['• Revenue up 12%', '• Costs flat', '• Hiring paused'],
      ['Left column text', 'continues here'],
      ['Right column text', 'and here'],
    ]);
    expect(blocks[1]).toMatchObject({ align: 'left', pitch: 22 });
  });

  it('recognises centred and right-aligned blocks and splits uneven spacing', () => {
    const blocks = groupLines(
      buildLines([
        mid('Thank you', 300, 200, { size: 24 }),
        mid('Questions welcome', 300, 230, { size: 24 }),
        piece('Page 3', 500, 400, { width: 30 }),
        piece('Confidential', 470, 412, { width: 60 }),
        piece('Note one', 50, 500),
        piece('Note two', 50, 530), // three line-heights below: a new block
      ]),
    );
    expect(texts(blocks)).toEqual([
      ['Thank you', 'Questions welcome'],
      ['Page 3', 'Confidential'],
      ['Note one'],
      ['Note two'],
    ]);
    expect(blocks.map((b) => b.align)).toEqual(['center', 'right', 'left', 'left']);
  });

  it('places boxes on the slide with exact line spacing and mapped fonts', () => {
    const [block] = groupLines(
      buildLines([
        piece('First line', 100, 200, { size: 20, color: 'C9201D' }),
        piece('Second line', 100, 230, { size: 20, bold: true, font: 'Times' }),
      ]),
    );
    const box = textBoxFor(block, { scale: 0.5, dx: 10, dy: 20 });
    expect(box.x).toBeCloseTo(10 + 100 * 0.5);
    // First baseline (200) sits one pitch minus the descent below the box top.
    expect(box.y).toBeCloseTo(20 + (200 - (30 - 0.21 * 20)) * 0.5);
    expect(box.lineSpacing).toBeCloseTo(15);
    expect(box.height).toBeCloseTo(30);
    expect(box.lines).toEqual([
      [{ text: 'First line', size: 10, bold: false, italic: false, font: 'Arial', color: 'C9201D' }],
      [
        {
          text: 'Second line',
          size: 10,
          bold: true,
          italic: false,
          font: 'Times New Roman',
          color: undefined,
        },
      ],
    ]);
    expect(officeFont('Courier')).toBe('Courier New');
    expect(officeFont('Calibri')).toBe('Calibri');
    expect(officeFont('Carlito')).toBe('Calibri');
    expect(officeFont('DejaVu Sans')).toBe('Verdana');
    expect(officeFont('DejaVu Sans Mono')).toBe('DejaVu Sans Mono');
  });

  it('rotates a side label around its centre so its baseline starts where it did', () => {
    const t: RotatedText = {
      text: 'Revenue (k$)',
      x: 40,
      y: 300,
      width: 60,
      size: 10,
      angle: -90,
      bold: false,
      italic: false,
      font: 'Arial',
    };
    const box = rotatedTextBox(t, { scale: 1, dx: 0, dy: 0 });
    expect(box.rotation).toBe(-90);
    // Undo the rotation: the baseline start (box-local (0, pitch − descent)) maps back to (40, 300).
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const vx = -box.width / 2;
    const vy = 12 - 2.1 - box.height / 2;
    const rad = (-90 * Math.PI) / 180;
    expect(cx + vx * Math.cos(rad) - vy * Math.sin(rad)).toBeCloseTo(40);
    expect(cy + vx * Math.sin(rad) + vy * Math.cos(rad)).toBeCloseTo(300);
  });

  it('reads the ink colour from what the text changed, and nothing for invisible text', () => {
    const w = 4;
    const h = 2;
    const bare = new Uint8ClampedArray(w * h * 4).fill(255);
    const full = bare.slice();
    // A red glyph core and a pink anti-aliased edge.
    full.set([200, 16, 24, 255], 0);
    full.set([200, 16, 24, 255], 4);
    full.set([230, 150, 150, 255], 8);
    expect(inkColor(full, bare, w, h, { x0: 0, y0: 0, x1: w, y1: h })).toBe('C81018');
    expect(inkColor(bare, bare, w, h, { x0: 0, y0: 0, x1: w, y1: h })).toBeNull();
    // Anti-aliased black and grey text snaps to neutral colours.
    const dark = bare.slice();
    dark.set([23, 15, 19, 255], 0);
    dark.set([23, 15, 19, 255], 4);
    expect(inkColor(dark, bare, w, h, { x0: 0, y0: 0, x1: w, y1: h })).toBe('000000');
    const grey = bare.slice();
    grey.set([126, 121, 129, 255], 0);
    grey.set([126, 121, 129, 255], 4);
    expect(inkColor(grey, bare, w, h, { x0: 0, y0: 0, x1: w, y1: h })).toBe('7D7D7D');
    expect(uniformColor(bare)).toBe('FFFFFF');
    expect(uniformColor(full)).toBeNull();
  });
});
