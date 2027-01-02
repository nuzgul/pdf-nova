import { describe, expect, it } from 'vitest';
import type { EditorObject, ImageObject, WhiteoutObject } from '@/lib/pdf/editor-model';
import { dragBox, itemsIn, selectableObjects, stillPicked, touches } from './selection';
import type { TextRun } from './text-runs';

const run = (x: number, y: number, w = 100, h = 12) =>
  ({ x, y, w, h, text: 'a', lines: [] }) as unknown as TextRun;
const rect = (id: string, x: number, y: number, w = 40, h = 40): EditorObject => ({
  id,
  type: 'rect',
  page: 0,
  x,
  y,
  w,
  h,
  stroke: '#000000',
  fill: null,
  strokeWidth: 1,
  opacity: 1,
});
const whiteout = (id: string, x: number, y: number, w: number, h: number): WhiteoutObject => ({
  id,
  type: 'whiteout',
  page: 0,
  x,
  y,
  w,
  h,
  color: '#ffffff',
});

describe('what a dragged box selects', () => {
  it('takes every object and text it touches, whichever way it was dragged', () => {
    const texts = [run(10, 10), run(10, 40), run(10, 300)];
    const objects = [rect('a', 150, 20), rect('b', 400, 400)];
    const found = itemsIn(dragBox({ x: 160, y: 60 }, { x: 100, y: 5 }), objects, texts);
    expect(found.ids).toEqual(['a']);
    expect(found.runs).toEqual([texts[0], texts[1]]);
  });

  it('takes a flat line and measures a turned object as it is drawn', () => {
    const line = { id: 'l', type: 'line', page: 0, x1: 0, y1: 50, x2: 100, y2: 50 } as EditorObject;
    expect(itemsIn({ x: 20, y: 40, w: 10, h: 20 }, [line], []).ids).toEqual(['l']);
    const wide = { x: 0, y: 100, w: 200, h: 10 };
    expect(touches({ x: 95, y: 20, w: 10, h: 10 }, wide)).toBe(false);
    expect(touches({ x: 95, y: 20, w: 10, h: 10 }, wide, 90)).toBe(true);
  });

  it('takes a text by its words, not by the empty rest of its box', () => {
    const text = (align: string) =>
      ({
        id: 't',
        type: 'text',
        page: 0,
        x: 50,
        y: 100,
        w: 400,
        h: 20,
        text: 'Alpha',
        font: 'Helvetica',
        size: 14,
        align,
      }) as EditorObject;
    const [left, right] = [
      { x: 60, y: 90, w: 20, h: 40 },
      { x: 420, y: 90, w: 20, h: 40 },
    ];
    expect(itemsIn(left, [text('left')], []).ids).toEqual(['t']);
    expect(itemsIn(right, [text('left')], []).ids).toEqual([]);
    expect(itemsIn(right, [text('right')], []).ids).toEqual(['t']);
  });

  it('leaves out the covers of edited, moved and deleted originals, not a cover of the user', () => {
    const texts = [run(10, 10), run(10, 40)];
    const objects: EditorObject[] = [
      whiteout('edited', 9, 9, 102, 14),
      {
        id: 'text',
        type: 'text',
        page: 0,
        x: 200,
        y: 9,
        w: 100,
        h: 14,
        text: 'Edited',
        font: 'Helvetica',
        size: 11,
        align: 'left',
        coverId: 'edited',
      } as EditorObject,
      whiteout('deleted', 9, 39, 102, 14),
      { ...whiteout('picture', 300, 300, 50, 50), pdfImage: { index: 2 } },
      whiteout('own', 5, 5, 300, 60),
    ];
    expect(selectableObjects(objects, texts).map((o) => o.id)).toEqual(['text', 'own']);
    expect(itemsIn({ x: 0, y: 0, w: 600, h: 800 }, objects, texts).runs).toEqual([]);
  });

  it('drops page items that were taken off the page since they were selected', () => {
    const text = run(10, 10);
    const cover = { ...whiteout('c', 300, 300, 50, 50), pdfImage: { index: 2 } };
    const picked = [{ run: text }, { cover, image: { id: 'i' } as ImageObject }];
    expect(stillPicked(picked, [])).toEqual(picked);
    expect(stillPicked(picked, [whiteout('x', 9, 9, 102, 14), { ...cover, id: 'other' }])).toEqual([]);
  });
});

describe('the shapes of the page in a selection', () => {
  const shape = (index: number, x: number, y: number, w: number, h: number) => ({
    index,
    kind: 'rect' as const,
    box: { x, y, w, h },
    d: '',
    fill: '#ffff00',
    stroke: null,
    strokeWidth: 0,
    at: 0,
  });
  const shapes = [shape(0, 50, 300, 500, 24), shape(1, 50, 400, 500, 24)];

  it('a dragged box takes the shapes that lie wholly inside it, with the texts it touches', () => {
    const found = itemsIn({ x: 30, y: 290, w: 540, h: 45 }, [], [run(60, 306)], shapes);
    expect(found.shapes.map((s) => s.index)).toEqual([0]);
    expect(found.runs).toHaveLength(1);
    // A box drawn inside a band does not take the band: it would take every row background it crosses.
    expect(itemsIn({ x: 100, y: 305, w: 50, h: 10 }, [], [], shapes).shapes).toEqual([]);
  });

  it('a shape taken up is not offered a second time, and its cover is never selected by itself', () => {
    const cover: WhiteoutObject = { ...whiteout('c', 50, 300, 500, 24), pdfShape: { index: 0 } };
    expect(selectableObjects([cover], [])).toEqual([]);
    const picked = [{ cover, image: { ...rect('s', 50, 300, 500, 24), coverId: 'c' } as never }];
    expect(stillPicked(picked, [])).toHaveLength(1);
    expect(stillPicked(picked, [cover])).toHaveLength(0);
  });
});
