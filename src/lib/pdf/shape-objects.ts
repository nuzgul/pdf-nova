/**
 * The page's own shapes as editor objects (page-shapes.ts): a shape taken up for a change is a pair, like a picture
 * taken off the page: a cover that stands for the path in the page content, and a box object that says where it is
 * and how it is painted now. Pure: the editor's preview and the export read the same changes from the same objects.
 */
import type { Box, EditorObject, ShapeObject, WhiteoutObject } from './editor-model';
import type { PageShape, ShapeChange } from './page-shapes';

/** A rule's box is at least this thick, so it can be pressed and its handles do not overlap. */
const LEAST_SIDE = 6;

export type PageShapeObject = ShapeObject & { pdfShape: NonNullable<ShapeObject['pdfShape']> };
export const isPageShape = (o: EditorObject): o is PageShapeObject =>
  (o.type === 'rect' || o.type === 'ellipse') && !!o.pdfShape;
/** The cover that stands for a page shape or a page picture: never drawn, never selected by itself. */
export const isPageCover = (o: EditorObject): boolean =>
  o.type === 'whiteout' && !!(o.pdfImage || o.pdfShape);

/** A shape of the page as the pair of objects that stands for it. */
export function liftShape(
  page: number,
  s: PageShape,
  newId: () => string,
): { cover: WhiteoutObject; image: PageShapeObject } {
  const pad: [number, number] = [
    Math.max(0, (LEAST_SIDE - s.box.w) / 2),
    Math.max(0, (LEAST_SIDE - s.box.h) / 2),
  ];
  const box = { x: s.box.x - pad[0], y: s.box.y - pad[1], w: s.box.w + 2 * pad[0], h: s.box.h + 2 * pad[1] };
  const cover = newId();
  return {
    cover: { id: cover, type: 'whiteout', page, ...box, color: '#ffffff', pdfShape: { index: s.index } },
    image: {
      id: newId(),
      type: 'rect',
      page,
      ...box,
      fill: s.fill,
      stroke: s.stroke,
      strokeWidth: s.strokeWidth,
      opacity: 1,
      coverId: cover,
      pdfShape: { ...s, pad },
    },
  };
}

/** Where the outline of a page shape is now: its object's box without the room added around a thin outline. */
export function outlineBox(o: PageShapeObject): Box {
  const [px, py] = o.pdfShape.pad;
  return { x: o.x + px, y: o.y + py, w: Math.max(0, o.w - 2 * px), h: Math.max(0, o.h - 2 * py) };
}

/**
 * What the objects of ONE page ask of its shapes, by index: a cover alone is a shape deleted, a cover with its
 * object is that shape where and as the object says. `ids` are those objects: none of them is drawn.
 */
export function shapeChanges(objects: readonly EditorObject[]): { changes: ShapeChange[]; ids: string[] } {
  const changes: ShapeChange[] = [];
  const ids: string[] = [];
  for (const cover of objects) {
    if (cover.type !== 'whiteout' || !cover.pdfShape) continue;
    const index = cover.pdfShape.index;
    if (changes.some((c) => c.index === index)) continue;
    ids.push(cover.id);
    const o = objects.find(
      (x): x is PageShapeObject => isPageShape(x) && x.coverId === cover.id && x.pdfShape.index === index,
    );
    if (!o) {
      changes.push({ index, remove: true });
      continue;
    }
    ids.push(o.id);
    const from = o.pdfShape;
    const box = outlineBox(o);
    const change: ShapeChange = { index };
    if (
      [box.x - from.box.x, box.y - from.box.y, box.w - from.box.w, box.h - from.box.h].some(
        (d) => Math.abs(d) > 1e-6,
      )
    )
      change.box = box;
    if (o.fill !== from.fill) change.fill = o.fill;
    if (o.stroke !== from.stroke) change.stroke = o.stroke;
    if (o.stroke && o.strokeWidth !== from.strokeWidth) change.strokeWidth = o.strokeWidth;
    if (Object.keys(change).length > 1) changes.push(change);
  }
  return { changes: changes.sort((a, b) => a.index - b.index), ids };
}
