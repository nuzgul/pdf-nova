import type { EditorObject } from '@/lib/pdf/editor-model';
import type { Tool } from './PageStage';

/** Property templates use the same model and inspector as placed objects. Geometry is never copied. */
export function initialToolDefaults(): Partial<Record<Tool, EditorObject>> {
  const base = { id: 'defaults', page: 0, x: 0, y: 0, w: 160, h: 40, opacity: 1 };
  return {
    text: {
      ...base,
      type: 'text',
      text: '',
      font: 'Helvetica',
      size: 14,
      color: '#111827',
      bold: false,
      italic: false,
      underline: false,
      align: 'left',
      letterSpacing: 0,
      lineHeight: 1.25,
    },
    rect: { ...base, type: 'rect', stroke: '#1d4ed8', fill: null, strokeWidth: 2 },
    ellipse: { ...base, type: 'ellipse', stroke: '#1d4ed8', fill: null, strokeWidth: 2 },
    line: {
      ...base,
      type: 'line',
      x1: 0,
      y1: 0,
      x2: 100,
      y2: 0,
      stroke: '#1d4ed8',
      strokeWidth: 2,
      arrow: false,
    },
    arrow: {
      ...base,
      type: 'line',
      x1: 0,
      y1: 0,
      x2: 100,
      y2: 0,
      stroke: '#1d4ed8',
      strokeWidth: 2,
      arrow: true,
    },
    ink: { ...base, type: 'ink', strokes: [], stroke: '#111827', strokeWidth: 2 },
    highlight: { ...base, type: 'highlight', color: '#fde047', opacity: 0.4 },
    whiteout: { ...base, type: 'whiteout', color: '#ffffff' },
    link: { ...base, type: 'link', target: { kind: 'url', url: 'https://' } },
    note: { ...base, type: 'note', text: '', color: '#fde047' },
    image: { ...base, type: 'image', bytes: new Uint8Array(), mime: 'image/png', rotation: 0 },
    signature: {
      ...base,
      type: 'image',
      bytes: new Uint8Array(),
      mime: 'image/png',
      role: 'signature',
      rotation: 0,
    },
  };
}

export function applyToolDefaults(object: EditorObject, defaults?: EditorObject): EditorObject {
  if (!defaults) return object;
  const geometry = new Set([
    'id',
    'page',
    'type',
    'x',
    'y',
    'w',
    'h',
    'x1',
    'x2',
    'y1',
    'y2',
    'strokes',
    'bytes',
    'mime',
    'role',
    'text',
  ]);
  // A replaced text object's ties to the original PDF text are not a style to reuse.
  const original = new Set([
    'fill',
    'pdfFont',
    'otherFonts',
    'fontStatus',
    'fontLabel',
    'coverId',
    'removal',
    'sourceFont',
    'styleWarning',
  ]);
  const properties = Object.fromEntries(
    Object.entries(defaults).filter(
      ([key]) =>
        (!geometry.has(key) || (key === 'text' && object.type === 'note')) &&
        !(defaults.type === 'text' && original.has(key)),
    ),
  );
  return { ...object, ...properties } as EditorObject;
}
