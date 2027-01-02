import { describe, expect, it } from 'vitest';
import type { EditorObject } from './editor-model';
import type { PageShape } from './page-shapes';
import { isPageCover, isPageShape, liftShape, outlineBox, shapeChanges } from './shape-objects';

const band: PageShape = {
  index: 3,
  kind: 'rect',
  box: { x: 50, y: 300, w: 500, h: 24 },
  d: 'M50 300L550 300L550 324L50 324Z',
  fill: '#ffff00',
  stroke: null,
  strokeWidth: 0,
  at: 0,
};
const rule: PageShape = {
  index: 5,
  kind: 'line',
  box: { x: 50, y: 549, w: 500, h: 2 },
  d: 'M50 550L550 550',
  fill: null,
  stroke: '#0000ff',
  strokeWidth: 2,
  at: 0,
};
let n = 0;
const id = () => `id${++n}`;

describe('a shape of the page as editor objects', () => {
  it('is a cover that stands for the path and a box where and as the shape is', () => {
    const { cover, image } = liftShape(0, band, id);
    expect(isPageCover(cover)).toBe(true);
    expect(cover.pdfShape).toEqual({ index: 3 });
    expect(isPageShape(image)).toBe(true);
    expect(image).toMatchObject({ ...band.box, fill: '#ffff00', stroke: null, coverId: cover.id });
    expect(outlineBox(image)).toEqual(band.box);
  });

  it('gives a thin rule room to be pressed, without changing where its outline is', () => {
    const { image } = liftShape(0, rule, id);
    expect(image.h).toBe(6);
    expect(image.y).toBe(547);
    expect(image.pdfShape.pad).toEqual([0, 2]);
    expect(outlineBox(image)).toEqual(rule.box);
    // Moved and lengthened: the outline follows, as thin as it was.
    expect(outlineBox({ ...image, x: 60, y: 587, w: 400 })).toEqual({ x: 60, y: 589, w: 400, h: 2 });
  });
});

describe('what the objects ask of the shapes of a page', () => {
  const taken = (shape: PageShape) => {
    const { cover, image } = liftShape(0, shape, id);
    return [cover, image] as EditorObject[];
  };

  it('asks nothing for a shape only taken up', () => {
    const list = taken(band);
    expect(shapeChanges(list)).toEqual({ changes: [], ids: list.map((o) => o.id) });
  });

  it('a cover left alone is the shape deleted', () => {
    const [cover] = taken(band);
    expect(shapeChanges([cover])).toEqual({ changes: [{ index: 3, remove: true }], ids: [cover.id] });
  });

  it('reads a move, a resize, a colour and a border from the box object, by index', () => {
    const [bandCover, bandBox] = taken(band);
    const [ruleCover, ruleBox] = taken(rule);
    const { changes } = shapeChanges([
      ruleCover,
      { ...ruleBox, y: 587 } as EditorObject,
      bandCover,
      { ...bandBox, x: 60, w: 300, fill: '#00ff00', stroke: '#000000', strokeWidth: 1 } as EditorObject,
    ]);
    expect(changes).toEqual([
      {
        index: 3,
        box: { x: 60, y: 300, w: 300, h: 24 },
        fill: '#00ff00',
        stroke: '#000000',
        strokeWidth: 1,
      },
      { index: 5, box: { x: 50, y: 589, w: 500, h: 2 } },
    ]);
  });

  it('ignores other objects, and a copy that is no longer the page’s shape', () => {
    const [cover, box] = taken(band);
    const copy = {
      ...box,
      id: 'copy',
      x: 62,
      y: 312,
      pdfShape: undefined,
      coverId: undefined,
    } as EditorObject;
    expect(shapeChanges([cover, box, copy]).changes).toEqual([]);
    expect(isPageShape(copy)).toBe(false);
  });
});
