/**
 * Selecting several things of a page at once: which objects and page texts a dragged box takes, and the page's own
 * texts and pictures that are selected but not taken off the page yet (they are once they are moved or changed, so
 * selecting alone never edits the document).
 */
import {
  objectBox,
  TEXT_PADDING,
  type Box,
  type EditorObject,
  type ImageObject,
  type WhiteoutObject,
} from '@/lib/pdf/editor-model';
import type { PageShape } from '@/lib/pdf/page-shapes';
import { isPageCover, type PageShapeObject } from '@/lib/pdf/shape-objects';
import { textMeasure } from './fonts';
import type { TextRun } from './text-runs';

/**
 * Something of the page itself in the selection: a text, or a picture or a shape with the pair of objects that
 * stands for it.
 */
export type Picked = { run: TextRun } | { cover: WhiteoutObject; image: ImageObject | PageShapeObject };

const area = (b: Box) => Math.max(0, b.w) * Math.max(0, b.h);
function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The upright box around a box turned about its centre. */
function bounds(b: Box, rotation = 0): Box {
  if (!rotation) return b;
  const [c, s] = [
    Math.abs(Math.cos((rotation * Math.PI) / 180)),
    Math.abs(Math.sin((rotation * Math.PI) / 180)),
  ];
  const [w, h] = [b.w * c + b.h * s, b.w * s + b.h * c];
  return { x: b.x + (b.w - w) / 2, y: b.y + (b.h - h) / 2, w, h };
}

/** Whether a dragged box touches something (a flat line has no area of its own, so touching is enough). */
export function touches(dragged: Box, b: Box, rotation?: number): boolean {
  const o = bounds(b, rotation);
  return (
    o.x <= dragged.x + dragged.w &&
    o.x + o.w >= dragged.x &&
    o.y <= dragged.y + dragged.h &&
    o.y + o.h >= dragged.y
  );
}

export function dragBox(a: { x: number; y: number }, b: { x: number; y: number }): Box {
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(a.x - b.x), h: Math.abs(a.y - b.y) };
}

/** Page texts not replaced (covered) or under a text box: those stay out of the way. */
export function uncoveredRuns(runs: TextRun[], objects: EditorObject[]): TextRun[] {
  const covers = objects.filter(
    (o): o is Extract<EditorObject, { type: 'whiteout' | 'text' }> =>
      (o.type === 'whiteout' && !isPageCover(o)) || o.type === 'text',
  );
  return runs.filter(
    (run) => !covers.some((o) => overlap(o, run) >= area(run) * (o.type === 'whiteout' ? 0.6 : 0.3)),
  );
}

/**
 * The objects a dragged box or Select All may take: not the covers that hide an original (of an edited or deleted
 * text, of a picture taken off the page), which would show it again when moved with the rest.
 */
export function selectableObjects(objects: EditorObject[], runs: TextRun[]): EditorObject[] {
  const owned = new Set(objects.flatMap((o) => ('coverId' in o && o.coverId ? [o.coverId] : [])));
  // The cover left by a deleted text has the place liftRun (lift.ts) gave it.
  const hidesRun = (o: WhiteoutObject) =>
    runs.some(
      (r) =>
        Math.abs(o.y - r.y + 1) < 0.01 &&
        Math.abs(o.h - r.h - 2) < 0.01 &&
        Math.abs(o.x - r.x) < 1.01 &&
        Math.abs(o.x + o.w - r.x - r.w) < 1.01,
    );
  return objects.filter(
    (o) => !owned.has(o.id) && !(o.type === 'whiteout' && (isPageCover(o) || hidesRun(o))),
  );
}

/**
 * What shows of an object. The box of a text taken off the page runs to the end of its line's free space, far past
 * its words: a box dragged over that empty part is not meant for it.
 */
function shownBox(o: EditorObject): Box {
  const box = objectBox(o);
  if (o.type !== 'text' || o.rotation || !o.text.trim()) return box;
  const measure = textMeasure(o);
  const w = Math.max(...o.text.split('\n').map((line) => measure(line, o.size))) + TEXT_PADDING * 2;
  if (w >= o.w) return box;
  const x = o.align === 'right' ? o.x + o.w - w : o.align === 'center' ? o.x + (o.w - w) / 2 : o.x;
  return { ...box, x, w };
}

/** Whether a dragged box holds all of a box. */
const holds = (dragged: Box, b: Box) =>
  b.x >= dragged.x - 0.01 &&
  b.y >= dragged.y - 0.01 &&
  b.x + b.w <= dragged.x + dragged.w + 0.01 &&
  b.y + b.h <= dragged.y + dragged.h + 0.01;

/**
 * What a dragged box takes: every object and page text it touches, and the page shapes that are wholly inside it
 * (a band or a frame behind the texts is often far larger than what the box was drawn around).
 */
export function itemsIn(dragged: Box, objects: EditorObject[], runs: TextRun[], shapes: PageShape[] = []) {
  return {
    shapes: shapes.filter((s) => holds(dragged, s.box)),
    ids: selectableObjects(objects, runs)
      .filter((o) => touches(dragged, shownBox(o), o.rotation))
      .map((o) => o.id),
    runs: uncoveredRuns(runs, objects).filter((r) => touches(dragged, r, r.rotation)),
  };
}

export const samePicked = (a: Picked, b: Picked) =>
  'run' in a
    ? 'run' in b && a.run === b.run
    : 'image' in b &&
      (a.cover.pdfShape
        ? a.cover.pdfShape.index === b.cover.pdfShape?.index
        : a.cover.pdfImage
          ? a.cover.pdfImage.index === b.cover.pdfImage?.index
          : !isPageCover(b.cover) && a.cover.x === b.cover.x && a.cover.y === b.cover.y);

/** The page's own items still on the page: a redo may have taken some off it since they were selected. */
export function stillPicked(picked: Picked[], objects: EditorObject[]): Picked[] {
  if (!picked.length) return picked;
  return picked.filter((p) =>
    'run' in p
      ? uncoveredRuns([p.run], objects).length > 0
      : !objects.some(
          (o) =>
            o.id === p.cover.id ||
            (o.type === 'whiteout' && !!o.pdfImage && o.pdfImage.index === p.cover.pdfImage?.index) ||
            (o.type === 'whiteout' && !!o.pdfShape && o.pdfShape.index === p.cover.pdfShape?.index),
        ),
  );
}
