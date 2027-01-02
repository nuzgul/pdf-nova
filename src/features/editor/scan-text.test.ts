import { describe, expect, it } from 'vitest';
import type { EditorObject, ScanSource, TextObject, WhiteoutObject } from '@/lib/pdf/editor-model';
import { scanPairs, shownPatches } from './scan-text';

const look = { ppp: 4, paper: '#f4f1ea', ink: '#222222', blur: 0.6, noise: 3 };
const cover: WhiteoutObject = {
  id: 'c',
  type: 'whiteout',
  page: 0,
  x: 10,
  y: 20,
  w: 100,
  h: 12,
  color: '#f4f1ea',
  scan: look,
};
const text = {
  id: 't',
  type: 'text',
  page: 0,
  x: 10,
  y: 20,
  w: 100,
  h: 12,
  text: 'Hello world',
  font: 'helvetica',
  size: 10,
  color: '#222222',
  bold: false,
  italic: false,
  underline: false,
  align: 'left',
  coverId: 'c',
  scan: {
    ...look,
    x: 10,
    y: 20,
    w: 100,
    h: 12,
    baseline: 30,
    slope: 0,
    words: [],
    style: '',
    at: { x: 10, y: 20 },
  },
} as unknown as TextObject & { scan: ScanSource };

const pairOf = (...objects: EditorObject[]) => scanPairs(objects)[0];

describe('scan patches while a line is moved (ED-11)', () => {
  const first = pairOf(cover, text);
  const made = new Map([
    [first.id, { key: first.key, still: first.still, url: 'blob:line', x: 9, y: 18, w: 60, h: 16 }],
  ]);

  it('a moved line keeps its last picture until it is made again at the new place', () => {
    const moved = pairOf(cover, { ...text, x: 60, y: 90 });
    // The picture holds the scan behind the line: a new place needs a new one (made once, when the drag ends).
    expect(moved.key).not.toBe(first.key);
    expect(moved.still).toBe(first.still);
    const shown = shownPatches([moved], made);
    expect(shown.get('t')).toMatchObject({ url: 'blob:line', x: 9, y: 18 });
    expect(shown.get('c')?.url).toBeNull();
  });

  it('a line changed otherwise is drawn as text until its picture is made', () => {
    for (const changed of [
      { ...text, text: 'Hello there' },
      { ...text, w: 80 },
      { ...text, rotation: 90 },
    ])
      expect(shownPatches([pairOf(cover, changed)], made).size).toBe(0);
    expect(shownPatches([pairOf({ ...cover, w: 120 }, text)], made).size).toBe(0);
  });

  it('a picture made for the current state is shown as it is', () => {
    expect(shownPatches([first], made).get('t')?.url).toBe('blob:line');
  });
});
