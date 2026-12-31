'use client';

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import {
  inkBounds,
  TEXT_PADDING,
  type Box,
  type EditorObject,
  type TextObject,
} from '@/lib/pdf/editor-model';
import type { PageShape } from '@/lib/pdf/page-shapes';
import { openPdf } from '@/lib/pdf/render';
import { isPageCover, isPageShape, outlineBox, type PageShapeObject } from '@/lib/pdf/shape-objects';
import {
  caretAt,
  caretMove,
  caretPlace,
  coverShift,
  cutBoxes,
  cutCorners,
  lineStarts,
  selectionSpans,
  wordAt,
  type CutBox,
  type LocalLayout,
} from '@/lib/pdf/local-edit';
import { fittedText, localLayoutOf, slantAt, textCss } from './fonts';
import { ObjectShape } from './ObjectShape';
import { ic_drag_indicator } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { backgroundUnder } from './background';
import { dragBox, itemsIn, uncoveredRuns, type Picked } from './selection';
import { useScanPatches, type ShownPatch } from './scan-text';
import type { TextRun } from './text-runs';

export type Tool =
  | 'image'
  | 'signature'
  | 'select'
  | 'edit-text'
  | 'text'
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'arrow'
  | 'ink'
  | 'highlight'
  | 'whiteout'
  | 'link'
  | 'note';

type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | 'rotate' | 'p1' | 'p2';

type Gesture =
  | {
      kind: 'move';
      id: string;
      start: { x: number; y: number };
      origin: EditorObject;
      origins: EditorObject[];
      /** Edit Text on a text box: released without dragging, it opens the text for typing instead. */
      editOnClick?: boolean;
      /** Page items selected with it, still on the page: taken off it once the drag starts. */
      picked?: Picked[];
    }
  | {
      kind: 'resize';
      id: string;
      handle: Handle;
      origin: EditorObject;
      /** Where the press was, and how far that is from the handle's own place: the edge moves by the drag. */
      start: { x: number; y: number };
      startClient: { x: number; y: number };
      grab: { x: number; y: number };
      /** The pointer has left the place of the press: until then nothing is resized (a click is not a resize). */
      moved?: boolean;
    }
  | { kind: 'create'; tool: Tool; start: { x: number; y: number }; current: { x: number; y: number } }
  | { kind: 'ink'; points: { x: number; y: number }[] }
  /** Pressed on existing text: a click edits it, a drag lifts it off the page and moves it. */
  | {
      kind: 'lift';
      run: TextRun;
      start: { x: number; y: number };
      background: string;
      editOnClick: boolean;
      /** What moves with it when it is part of the selection. */
      origins: EditorObject[];
      picked: Picked[];
    }
  /** Dragged from an empty place of the page: selects what the box touches. */
  | {
      kind: 'area';
      start: { x: number; y: number };
      current: { x: number; y: number };
      additive: boolean;
    };

const BOX_HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
/** Shift, Ctrl or Cmd held on a press: add to the selection, or take out of it. */
const additiveKey = (e: { shiftKey: boolean; ctrlKey: boolean; metaKey: boolean }) =>
  e.shiftKey || e.ctrlKey || e.metaKey;
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Offset of a handle from the box centre, in local (unrotated) units of half-size. */
function handleVector(h: Handle): { x: number; y: number } {
  return {
    x: h.includes('e') ? 1 : h.includes('w') ? -1 : 0,
    y: h.includes('s') ? 1 : h.startsWith('n') ? -1 : 0,
  };
}

function rotateVec(v: { x: number; y: number }, deg: number) {
  const c = Math.cos(rad(deg));
  const s = Math.sin(rad(deg));
  return { x: v.x * c - v.y * s, y: v.x * s + v.y * c };
}

/**
 * Resize a box from a handle while the opposite side/corner stays fixed on the
 * page — correct for rotated objects too (the math runs in the object's frame).
 */
function resizeBox(
  box: Box,
  rotation: number,
  handle: Handle,
  p: { x: number; y: number },
  keepRatio: boolean,
): Box {
  const hv = handleVector(handle);
  const c = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
  const anchorLocal = { x: (-hv.x * box.w) / 2, y: (-hv.y * box.h) / 2 };
  const anchorOff = rotateVec(anchorLocal, rotation);
  const anchor = { x: c.x + anchorOff.x, y: c.y + anchorOff.y };
  const local = rotateVec({ x: p.x - anchor.x, y: p.y - anchor.y }, -rotation);
  let w = hv.x !== 0 ? Math.max(4, Math.abs(local.x)) : box.w;
  let h = hv.y !== 0 ? Math.max(4, Math.abs(local.y)) : box.h;
  if (keepRatio && box.w > 0 && box.h > 0) {
    const ratio = box.h / box.w;
    if (hv.x !== 0 && hv.y !== 0) {
      if (w * ratio > h) h = w * ratio;
      else w = h / ratio;
    } else if (hv.x !== 0) h = w * ratio;
    else w = h / ratio;
  }
  // The anchor keeps its position; the new centre sits half a box away from it.
  const newAnchorLocal = { x: (-hv.x * w) / 2, y: (-hv.y * h) / 2 };
  const off = rotateVec(newAnchorLocal, rotation);
  const nc = { x: anchor.x - off.x, y: anchor.y - off.y };
  return { x: nc.x - w / 2, y: nc.y - h / 2, w, h };
}

export function translate(o: EditorObject, dx: number, dy: number): EditorObject {
  switch (o.type) {
    case 'line':
      return { ...o, x1: o.x1 + dx, y1: o.y1 + dy, x2: o.x2 + dx, y2: o.y2 + dy };
    case 'note':
      return { ...o, x: o.x + dx, y: o.y + dy };
    case 'ink':
      return {
        ...o,
        x: o.x + dx,
        y: o.y + dy,
        strokes: o.strokes.map((s) => s.map((p) => ({ x: p.x + dx, y: p.y + dy }))),
      };
    default:
      return { ...o, x: o.x + dx, y: o.y + dy };
  }
}

export function withBox(o: EditorObject, b: Box): EditorObject {
  if (o.type === 'ink') {
    const sx = o.w ? b.w / o.w : 1;
    const sy = o.h ? b.h / o.h : 1;
    return {
      ...o,
      ...b,
      strokes: o.strokes.map((s) => s.map((p) => ({ x: b.x + (p.x - o.x) * sx, y: b.y + (p.y - o.y) * sy }))),
    };
  }
  if (o.type === 'line' || o.type === 'note') return o;
  return { ...o, ...b };
}

export interface StageProps {
  file: File;
  pageIndex: number;
  /**
   * What the page is drawn from, when not the file's own page: a one-page copy without the images taken off it
   * (page-pictures.ts). Objects, text and scan patches still refer to `file` and `pageIndex`.
   */
  base?: { file: Blob; pageIndex: number } | null;
  /**
   * The page without the original glyphs of the texts behind `covers` (page-pictures.ts pagePlate): shown inside
   * what those covers hide, so an edited text sits on the page's real background.
   */
  plate?: { file: Blob; covers: string[] } | null;
  pageSize: { w: number; h: number };
  zoom: number;
  objects: EditorObject[];
  selectedId: string | null;
  selectedIds?: string[];
  allowRotation?: boolean;
  onMultiPreview?: (objects: EditorObject[]) => void;
  editingId: string | null;
  tool: Tool;
  textRuns: TextRun[];
  onSelect: (id: string | null, additive?: boolean) => void;
  onPreview: (next: EditorObject) => void;
  onCommit: () => void;
  onCancel: () => void;
  toolDefaults?: EditorObject;
  onCreate: (tool: Tool, box: Box, points?: { x: number; y: number }[]) => void;
  onStartEdit: (id: string) => void;
  /** `caret`: where the edit left the cursor (it tells which line a character typed between two lines is in). */
  onEditText: (id: string, text: string, caret?: number) => void;
  /** `keep`: an unchanged opened paragraph stays selected (Escape, focus moving to another control). */
  onStopEdit: (keep?: boolean) => void;
  /** Click on existing text: replace it and start typing. */
  onPickRun: (run: TextRun, background: string) => void;
  /**
   * Drag on existing text or on page items of the selection: replace them (as a preview, committed with the move)
   * and return the new objects. `ids` are the selected objects that move with them.
   */
  onLift?: (items: Picked[], ids: string[]) => EditorObject[];
  /**
   * A click on the page itself (Select & Move, Edit Text), in page points: a picture of a scan may be there.
   * `additive` (Shift, Ctrl, Cmd): it joins the selection.
   */
  onPickPicture?: (point: { x: number; y: number }, additive: boolean) => void;
  /** The page's own texts, pictures and shapes in the selection, still on the page (selection.ts). */
  picked?: Picked[];
  /** The page's own shapes that can be pressed (Select & Move): the ones not taken up yet. */
  shapes?: PageShape[];
  /** A click on a shape of the page. `additive` (Shift, Ctrl, Cmd): it joins the selection. */
  onPickShape?: (shape: PageShape, additive: boolean, point?: { x: number; y: number }) => void;
  /** The page shown is not yet drawn with the latest shape changes: they are sketched over it meanwhile. */
  baseStale?: boolean;
  /** Selects one text of the page. */
  onSelectRun?: (run: TextRun, additive: boolean) => void;
  /** Selects what a dragged box touches. */
  onSelectArea?: (area: Box, additive: boolean) => void;
  /** The canvas the page is drawn on. */
  canvasRef?: RefObject<HTMLCanvasElement | null>;
}

/** A page shape where its object puts it, until the page itself is drawn again with the change. */
function ShapeGhost({ o, zoom }: { o: PageShapeObject; zoom: number }) {
  const from = o.pdfShape.box;
  const to = outlineBox(o);
  const sx = from.w > 1e-6 ? to.w / from.w : 1;
  const sy = from.h > 1e-6 ? to.h / from.h : 1;
  return (
    <path
      data-shape-ghost
      d={o.pdfShape.d}
      transform={`translate(${to.x} ${to.y}) scale(${sx} ${sy}) translate(${-from.x} ${-from.y})`}
      fill={o.fill ?? 'none'}
      stroke={o.stroke ?? 'none'}
      strokeWidth={Math.max(o.strokeWidth * zoom, 0.75)}
      vectorEffect="non-scaling-stroke"
      opacity={0.55}
      pointerEvents="none"
    />
  );
}

function ScanPatchImage({ id, patch }: { id: string; patch: ShownPatch }) {
  if (!patch.url) return null;
  return (
    <image
      data-scan-patch={id}
      href={patch.url}
      x={patch.x}
      y={patch.y}
      width={patch.w}
      height={patch.h}
      preserveAspectRatio="none"
    />
  );
}

/**
 * Where the box of a single line typed in place starts and how wide it is: on the line's own glyphs, so the cursor
 * stays on them whichever way the line grows. Null for any other text (its box is the object's).
 */
function typingBox(o: TextObject, layout: LocalLayout | null): { left: number; width: number } | null {
  const line = layout?.lines.length === 1 ? layout.lines[0] : undefined;
  if (!line?.xs.length || o.rotation || o.source?.lines[0].visual !== undefined) return null;
  const glyphs = line.xs[line.xs.length - 1] - line.xs[0] + o.size + TEXT_PADDING * 2;
  return { left: line.xs[0] - TEXT_PADDING, width: Math.max(o.align === 'left' ? o.w : 0, glyphs) };
}

/**
 * The cursor and the selection of a text typed in its original lines, drawn on the glyphs' own places (local-edit.ts
 * caretPlace): the text box that takes the typing is invisible, and a browser lays the same characters out
 * differently (it wraps and centres them itself), so its own cursor would stand somewhere else.
 */
function TypingCaret({
  o,
  layout,
  sel,
  zoom,
}: {
  o: TextObject;
  layout: LocalLayout;
  sel: readonly [number, number];
  zoom: number;
}) {
  const at = caretPlace(o, layout, sel[0]);
  const [up, down] = [o.size * 0.86, o.size * 0.22];
  return (
    <g
      data-typing-caret={sel[0] === sel[1] ? sel[0] : `${sel[0]}-${sel[1]}`}
      data-caret-line={at.line}
      pointerEvents="none"
      transform={o.rotation ? `rotate(${o.rotation} ${o.x + o.w / 2} ${o.y + o.h / 2})` : undefined}
    >
      {sel[0] === sel[1] ? (
        <line
          // Keyed by its place: the blink starts again (shown) each time it moves.
          key={`${at.line}:${at.x}`}
          className="nova-caret"
          x1={at.x}
          x2={at.x}
          y1={at.baseline - up}
          y2={at.baseline + down}
          transform={slantAt(o, at.baseline)}
          stroke={o.outline?.color ?? o.color}
          strokeWidth={Math.max(0.6, 1.2 / zoom)}
        />
      ) : (
        selectionSpans(o, layout, sel[0], sel[1]).map((span) => (
          <rect
            key={`${span.line}:${span.x}`}
            data-selection-line={span.line}
            x={span.x}
            y={span.baseline - up}
            width={span.w}
            height={up + down}
            transform={slantAt(o, span.baseline)}
            fill="Highlight"
            fillOpacity={0.4}
          />
        ))
      )}
    </g>
  );
}

export function PageStage(props: StageProps) {
  const t = useWorkspaceMessages('editor', en).stage;
  const { file, pageIndex, base, plate, pageSize, zoom, objects, selectedId, editingId, tool, textRuns } =
    props;
  const { onCancel } = props;
  const ownCanvas = useRef<HTMLCanvasElement>(null);
  const canvasRef = props.canvasRef ?? ownCanvas;
  const plateRef = useRef<HTMLCanvasElement>(null);
  /** The covers whose texts are gone from what the plate canvas shows now. */
  const [plated, setPlated] = useState<string[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const [gesture, setGestureState] = useState<Gesture | null>(null);
  const gestureRef = useRef<Gesture | null>(null);
  function setGesture(value: Gesture | null) {
    gestureRef.current = value;
    setGestureState(value);
  }
  const frame = useRef(0);
  /** The pointer that started the gesture: a second finger neither replaces nor joins it. */
  const pointer = useRef<number | null>(null);
  const otherPointer = (e: { pointerId: number }) =>
    gestureRef.current !== null && e.pointerId !== pointer.current;
  function capture(e: { pointerId: number }) {
    pointer.current = e.pointerId;
    svgRef.current?.setPointerCapture(e.pointerId);
  }
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  /** Where the click that opens a text for typing was made (page points), until its box is open. */
  const caretPoint = useRef<{ x: number; y: number } | null>(null);
  const lastRunPress = useRef<{ run: TextRun; at: number } | null>(null);
  const lastObjectPress = useRef<{ id: string; at: number } | null>(null);
  /** A press on the page itself, until it is released (a click) or becomes something else (a scroll). */
  const pagePress = useRef<{
    clientX: number;
    clientY: number;
    point: { x: number; y: number };
    pointerId: number;
    additive: boolean;
    /** A finger on the page in Select & Move scrolls it; anything else dragged there selects. */
    selects: boolean;
    /** The page shape under the press: a click selects it, a drag still draws a box. */
    shape?: PageShape;
  } | null>(null);
  const pending = useRef<{ clientX: number; clientY: number; shiftKey: boolean } | null>(null);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape' || !gestureRef.current) return;
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      pending.current = null;
      onCancel();
      setGesture(null);
    }
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [onCancel]);
  const [rendering, setRendering] = useState(true);
  /** The file whose page the canvas shows. */
  const drawnFile = useRef<File | null>(null);
  const selected = objects.find((o) => o.id === selectedId) ?? null;
  const editing = objects.find((o) => o.id === editingId && o.type === 'text');
  const liftable = tool === 'edit-text' || tool === 'select' ? uncoveredRuns(textRuns, objects) : [];
  const picked = props.picked ?? [];
  const selectedCount = (props.selectedIds?.length ?? (selectedId ? 1 : 0)) + picked.length;
  const inSelection = () => objects.filter((o) => props.selectedIds?.includes(o.id));
  // Locally edited paragraphs (local-edit.ts) hide only what they replace, as the export does, also while typed
  // in: the page keeps its own glyphs and the rewritten characters are drawn in their own fonts and weights, under
  // a text box whose text is invisible. A paragraph that re-wraps is typed over its whole cover.
  const cuts = new Map<string, CutBox[]>();
  let typingLocal: LocalLayout | null = null;
  for (const o of objects) {
    if (o.type !== 'text' || !o.coverId || !o.source) continue;
    const layout = localLayoutOf(o);
    // Rotated text: the cover turns about the paragraph's centre, the text about its own.
    const cover = objects.find((c) => c.id === o.coverId);
    const [sx, sy] = cover && 'w' in cover ? coverShift(o, cover) : [0, 0];
    if (layout)
      cuts.set(
        o.coverId,
        cutBoxes(o, layout).map((b) => ({
          ...b,
          x: b.x - sx,
          y: b.y - sy,
          ...(b.baseline !== undefined ? { baseline: b.baseline - sy } : {}),
        })),
      );
    if (layout && o.id === editingId) typingLocal = layout;
  }
  /** The layout of the text typed in its original lines, when it is one: its cursor goes by this, not the box. */
  const typing: LocalLayout | null = typingLocal;
  const typed = editing?.type === 'text' ? typingBox(editing, typing) : null;
  /** The text box's selection (start, end), as the cursor drawn on the page shows it. */
  const [sel, setSel] = useState<readonly [number, number] | null>(null);
  const syncSel = () => {
    const el = textareaRef.current;
    setSel((was) =>
      !el
        ? null
        : was && was[0] === el.selectionStart && was[1] === el.selectionEnd
          ? was
          : [el.selectionStart, el.selectionEnd],
    );
  };
  /** The horizontal place a run of Up and Down keys keeps; the press that may become a drag; the click count. */
  const goalX = useRef<number | null>(null);
  const dragAnchor = useRef<number | null>(null);
  const press = useRef<{ touch: boolean; pointer: number } | null>(null);
  /** Puts the cursor (or a selection from `anchor`) of the text typed in place. */
  function select(el: HTMLTextAreaElement, focus: number, anchor = focus) {
    el.setSelectionRange(
      Math.min(anchor, focus),
      Math.max(anchor, focus),
      focus < anchor ? 'backward' : 'forward',
    );
    syncSel();
  }
  /** The two ends of the text box's selection: the one that stays and the one that moves. */
  const ends = (el: HTMLTextAreaElement): [anchor: number, focus: number] =>
    el.selectionDirection === 'backward'
      ? [el.selectionEnd, el.selectionStart]
      : [el.selectionStart, el.selectionEnd];
  /** The character of the text field under a point of the page, by the browser's own hit test; null if unknown. */
  function fieldOffsetAt(el: HTMLTextAreaElement, at: { x: number; y: number }): number | null {
    const r = svgRef.current?.getBoundingClientRect();
    const doc = document as Document & {
      caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    };
    if (!r || !doc.caretPositionFromPoint) return null;
    const y = r.top + at.y * zoom;
    const hit = doc.caretPositionFromPoint(r.left + at.x * zoom, y);
    if (hit?.offsetNode !== el) return null;
    const k = Math.min(el.value.length, hit.offset);
    // Past the end of a line the box wrapped: the browser answers "after the space", where a typed letter starts
    // the NEXT line. The click was on this line: the cursor goes before that space.
    const end = doc.caretPositionFromPoint(el.getBoundingClientRect().right - 1, y);
    const wrapped =
      end?.offsetNode === el && end.offset === k && k < el.value.length && el.value[k - 1] === ' ';
    return wrapped ? k - 1 : k;
  }
  // A click that opens a text puts the cursor where it was made, not before the first character.
  const placeCaret = useEffectEvent(() => {
    const at = caretPoint.current;
    caretPoint.current = null;
    goalX.current = null;
    const el = textareaRef.current;
    if (at && el && editing?.type === 'text') {
      const layout = localLayoutOf(editing);
      // A text typed in its own lines: by the page's glyphs. Any other text (moved, resized, restyled, added) is
      // typed in the box the browser lays out: the browser says which character is under the click. Without this
      // the cursor went to the end of the text, and the next letter typed landed there.
      const k = layout ? caretAt(editing, layout, at.x, at.y) : fieldOffsetAt(el, at);
      if (k !== null) el.setSelectionRange(k, k);
    }
    syncSel();
  });
  useEffect(() => {
    if (editingId) placeCaret();
  }, [editingId]);
  const sample = (run: TextRun) =>
    backgroundUnder(canvasRef.current, run, (canvasRef.current?.width ?? 0) / pageSize.w);
  // A scanned line's picture is made again once a drag or a resize ends, not on every frame of it.
  const patches = useScanPatches(
    file,
    objects,
    editingId,
    gesture?.kind === 'move' || gesture?.kind === 'resize',
  );

  // Render the page with pdf.js at the current zoom (sharp on HiDPI). A newer
  // render cancels the one in flight — pdf.js can't draw twice on one canvas.
  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      // Another page (or file) dims until it is drawn; the same page drawn again (zoom, a changed shape, a picture
      // taken off it) keeps what it shows until the new drawing is whole: no flash.
      const shown = canvasRef.current;
      const key = `${pageIndex}`;
      if (shown && (shown.dataset.page !== key || drawnFile.current !== file)) setRendering(true);
      const r = await openPdf(base?.file ?? file);
      if (!r.ok || cancelled || !canvasRef.current) return;
      const pdfPage = await r.doc.getPage((base?.pageIndex ?? pageIndex) + 1);
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = pdfPage.getViewport({ scale: zoom * dpr });
      const aside = document.createElement('canvas');
      aside.width = Math.floor(viewport.width);
      aside.height = Math.floor(viewport.height);
      task = pdfPage.render({ canvas: aside, viewport });
      try {
        await task.promise;
        pdfPage.cleanup();
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;
        canvas.width = aside.width;
        canvas.height = aside.height;
        canvas.getContext('2d')?.drawImage(aside, 0, 0);
        canvas.dataset.page = key;
        drawnFile.current = file;
        setRendering(false);
      } catch {
        // Cancelled by a newer render.
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [file, pageIndex, zoom, base?.file, base?.pageIndex, canvasRef]);

  // The plate, drawn aside and shown once whole: what it showed before stays until then (no flash of flat colour).
  const plateFile = plate?.file;
  const plateCovers = plate?.covers.join(' ') ?? '';
  useEffect(() => {
    if (!plateFile) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const r = await openPdf(plateFile);
      if (!r.ok || cancelled) return;
      const pdfPage = await r.doc.getPage(1);
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = pdfPage.getViewport({ scale: zoom * dpr });
      const aside = document.createElement('canvas');
      aside.width = Math.floor(viewport.width);
      aside.height = Math.floor(viewport.height);
      task = pdfPage.render({ canvas: aside, viewport });
      try {
        await task.promise;
        pdfPage.cleanup();
        const shown = plateRef.current;
        if (cancelled || !shown) return;
        shown.width = aside.width;
        shown.height = aside.height;
        shown.getContext('2d')?.drawImage(aside, 0, 0);
        setPlated(plateCovers ? plateCovers.split(' ') : []);
      } catch {
        // Cancelled by a newer render.
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [plateFile, plateCovers, zoom]);
  // What the plate shows through: the spans its covers hide (a turned cover keeps its flat colour).
  const wanted = new Set(plate?.covers);
  const onPlate = new Set(plated.filter((id) => wanted.has(id)));
  const platePath = objects
    .flatMap((o) =>
      o.type === 'whiteout' && onPlate.has(o.id) && !o.rotation
        ? (cuts.get(o.id) ?? [o]).map(
            (b) =>
              ('skew' in b && b.skew
                ? cutCorners(b)
                : [
                    [b.x, b.y],
                    [b.x + b.w, b.y],
                    [b.x + b.w, b.y + b.h],
                    [b.x, b.y + b.h],
                  ]
              )
                .map(([px, py], i) => `${i ? 'L' : 'M'}${(px * zoom).toFixed(2)} ${(py * zoom).toFixed(2)}`)
                .join('') + 'Z',
          )
        : [],
    )
    .join('');

  const point = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return {
      x: Math.min(pageSize.w, Math.max(0, (e.clientX - r.left) / zoom)),
      y: Math.min(pageSize.h, Math.max(0, (e.clientY - r.top) / zoom)),
    };
  };

  function onBackgroundDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || otherPointer(e)) return;
    const p = point(e);
    if (tool === 'select' || tool === 'edit-text' || tool === 'image' || tool === 'signature') {
      const additive = !!props.onSelectArea && additiveKey(e);
      if (!additive) props.onSelect(null);
      // Added to: an opened text stays open, to join the selection.
      if (editingId) props.onStopEdit(additive);
      if (tool === 'select' || tool === 'edit-text') {
        const index = (e.target as Element).closest?.('[data-page-shape]')?.getAttribute('data-page-shape');
        pagePress.current = {
          clientX: e.clientX,
          clientY: e.clientY,
          point: p,
          pointerId: e.pointerId,
          additive,
          selects: !!props.onSelectArea && (tool === 'edit-text' || e.pointerType !== 'touch'),
          shape: index != null ? props.shapes?.find((s) => s.index === Number(index)) : undefined,
        };
      }
      return;
    }
    capture(e);
    if (tool === 'ink') setGesture({ kind: 'ink', points: [p] });
    else if (tool === 'note') props.onCreate('note', { x: p.x - 10, y: p.y - 10, w: 20, h: 20 });
    else setGesture({ kind: 'create', tool, start: p, current: p });
  }

  function onObjectDown(e: ReactPointerEvent, o: EditorObject) {
    if (e.button !== 0 || otherPointer(e)) return;
    e.stopPropagation();
    if (editingId === o.id) return;
    svgRef.current?.focus({ preventScroll: true });
    // Alt on a page shape: the shape drawn under it at that point is selected instead (a band under a frame).
    if (e.altKey && isPageShape(o) && props.onPickShape) {
      const under = document
        .elementsFromPoint(e.clientX, e.clientY)
        .map((el) => el.getAttribute('data-page-shape'))
        .find((index) => index != null);
      const next = props.shapes?.find((s) => s.index === Number(under));
      if (under != null && next) {
        props.onSelect(null);
        props.onPickShape(next, false);
        return;
      }
    }
    const additive = additiveKey(e);
    // Select & Move: a second press on the same text box edits it. (Pointer capture sends the click events
    // to the surface, so a dblclick handler on the box would never fire.)
    const last = lastObjectPress.current;
    lastObjectPress.current = { id: o.id, at: e.timeStamp };
    if (
      o.type === 'text' &&
      tool === 'select' &&
      !additive &&
      last?.id === o.id &&
      e.timeStamp - last.at < 450
    ) {
      lastObjectPress.current = null;
      props.onStartEdit(o.id);
      return;
    }
    props.onSelect(o.id, additive);
    if (additive) return;
    capture(e);
    setGesture({
      kind: 'move',
      id: o.id,
      start: point(e),
      origin: o,
      origins: props.selectedIds?.includes(o.id)
        ? objects.filter((item) => props.selectedIds!.includes(item.id))
        : [o],
      picked: props.selectedIds?.includes(o.id) ? picked : [],
      // Edit Text: a click on a text box (an edited paragraph included) edits it; a drag still moves it.
      editOnClick: o.type === 'text' && tool === 'edit-text',
    });
  }

  function onHandleDown(e: ReactPointerEvent, handle: Handle) {
    if (!selected || otherPointer(e)) return;
    e.stopPropagation();
    capture(e);
    // The area that takes the press is larger than the handle drawn: the press is rarely on the handle's own place.
    const start = point(e);
    const o = selected;
    let at = start;
    if (o.type === 'line') at = handle === 'p1' ? { x: o.x1, y: o.y1 } : { x: o.x2, y: o.y2 };
    else if (handle !== 'rotate' && 'w' in o) {
      const hv = handleVector(handle);
      const off = rotateVec({ x: (hv.x * o.w) / 2, y: (hv.y * o.h) / 2 }, o.rotation ?? 0);
      at = { x: o.x + o.w / 2 + off.x, y: o.y + o.h / 2 + off.y };
    }
    setGesture({
      kind: 'resize',
      id: o.id,
      handle,
      origin: o,
      start,
      startClient: { x: e.clientX, y: e.clientY },
      grab: { x: start.x - at.x, y: start.y - at.y },
    });
  }

  function onMove(e: ReactPointerEvent) {
    if (otherPointer(e)) return;
    pending.current = { clientX: e.clientX, clientY: e.clientY, shiftKey: e.shiftKey };
    if (!frame.current)
      frame.current = requestAnimationFrame(() => {
        frame.current = 0;
        if (pending.current) processMove(pending.current);
        pending.current = null;
      });
  }
  function processMove(e: { clientX: number; clientY: number; shiftKey: boolean }) {
    const gesture = gestureRef.current;
    const p = point(e);
    if (!gesture) {
      const press = pagePress.current;
      if (!press?.selects || Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) < 4) return;
      pagePress.current = null;
      capture(press);
      setGesture({ kind: 'area', start: press.point, current: p, additive: press.additive });
      return;
    }
    if (gesture.kind === 'area') {
      setGesture({ ...gesture, current: p });
      return;
    }
    if (gesture.kind === 'lift' || (gesture.kind === 'move' && gesture.picked?.length)) {
      if (!props.onLift || Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) < 3 / zoom) return;
      const lifted = props.onLift(
        gesture.picked!,
        gesture.origins.map((o) => o.id),
      );
      const origins = [...gesture.origins, ...lifted];
      if (!origins.length) return;
      setGesture({ kind: 'move', id: origins[0].id, start: gesture.start, origin: origins[0], origins });
      const moved = origins.map((o) => translate(o, p.x - gesture.start.x, p.y - gesture.start.y));
      if (props.onMultiPreview) props.onMultiPreview(moved);
      else props.onPreview(moved[0]);
      return;
    }
    if (gesture.kind === 'move') {
      if (gesture.editOnClick) {
        if (Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) < 3 / zoom) return;
        setGesture({ ...gesture, editOnClick: false });
      }
      const moved = gesture.origins.map((o) => translate(o, p.x - gesture.start.x, p.y - gesture.start.y));
      if (props.onMultiPreview) props.onMultiPreview(moved);
      else props.onPreview(moved[0]);
    } else if (gesture.kind === 'resize') {
      const o = gesture.origin;
      // A press on a handle is not a resize: the box changes once the pointer is dragged, and by the drag, so the
      // edge never jumps to the pointer (a text clicked near its edge kept neither its width nor its lines).
      if (!gesture.moved) {
        if (Math.hypot(e.clientX - gesture.startClient.x, e.clientY - gesture.startClient.y) < 3) return;
        setGesture({ ...gesture, moved: true });
      }
      const q = { x: p.x - gesture.grab.x, y: p.y - gesture.grab.y };
      if (o.type === 'line') {
        props.onPreview(gesture.handle === 'p1' ? { ...o, x1: q.x, y1: q.y } : { ...o, x2: q.x, y2: q.y });
      } else if (gesture.handle === 'rotate' && 'w' in o) {
        const c = { x: o.x + o.w / 2, y: o.y + o.h / 2 };
        let deg = (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI + 90;
        deg = ((deg % 360) + 360) % 360;
        const snapped = Math.round(deg / 90) * 90;
        if (Math.abs(deg - snapped) < 4 || e.shiftKey) deg = e.shiftKey ? Math.round(deg / 15) * 15 : snapped;
        props.onPreview({ ...o, rotation: deg % 360 } as EditorObject);
      } else if ('w' in o) {
        const keep = o.type === 'image' || (e.shiftKey && o.type !== 'text');
        props.onPreview(withBox(o, resizeBox(o, o.rotation ?? 0, gesture.handle, q, keep)));
      }
    } else if (gesture.kind === 'create') {
      setGesture({ ...gesture, current: p });
    } else if (gesture.kind === 'ink') {
      const last = gesture.points.at(-1)!;
      if (Math.hypot(p.x - last.x, p.y - last.y) > 1.5 / zoom) {
        const points =
          gesture.points.length >= 12000 ? gesture.points.filter((_, i) => i % 2 === 0) : gesture.points;
        setGesture({ kind: 'ink', points: [...points, p] });
      }
    }
  }

  function onUp(e: ReactPointerEvent) {
    if (otherPointer(e)) return;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (pending.current) processMove(pending.current);
    pending.current = null;
    const gesture = gestureRef.current;
    const press = pagePress.current;
    pagePress.current = null;
    if (!gesture) {
      // A click on the page itself, not the start of a scroll or a drag.
      if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) < 4) {
        if (press.shape && props.onPickShape) props.onPickShape(press.shape, press.additive, press.point);
        else props.onPickPicture?.(press.point, press.additive);
      }
      return;
    }
    if (gesture.kind === 'area') {
      svgRef.current?.focus({ preventScroll: true });
      props.onSelectArea?.(dragBox(gesture.start, gesture.current), gesture.additive);
      setGesture(null);
      return;
    }
    if (gesture.kind === 'lift') {
      if (gesture.editOnClick) {
        caretPoint.current = gesture.start;
        props.onPickRun(gesture.run, gesture.background);
      } else {
        if (editingId) props.onStopEdit();
        if (props.onSelectRun) props.onSelectRun(gesture.run, false);
        else props.onSelect(null);
      }
    } else if (gesture.kind === 'move' && gesture.editOnClick) {
      caretPoint.current = gesture.start;
      props.onStartEdit(gesture.id);
    } else if (gesture.kind === 'resize' && !gesture.moved) {
      // Edit Text: a click on a text is a click on its words, also where a handle's area lies over them.
      if (tool === 'edit-text' && gesture.origin.type === 'text' && gesture.handle !== 'rotate') {
        caretPoint.current = gesture.start;
        props.onStartEdit(gesture.id);
      }
    } else if (gesture.kind === 'move' || gesture.kind === 'resize') props.onCommit();
    else if (gesture.kind === 'create') {
      const { start, current } = gesture;
      if (gesture.tool === 'line' || gesture.tool === 'arrow') {
        const dragged = Math.hypot(current.x - start.x, current.y - start.y) > 3;
        const end = dragged ? current : { x: start.x + 120, y: start.y };
        props.onCreate(gesture.tool, { x: start.x, y: start.y, w: end.x - start.x, h: end.y - start.y });
      } else {
        const b = {
          x: Math.min(start.x, current.x),
          y: Math.min(start.y, current.y),
          w: Math.abs(current.x - start.x),
          h: Math.abs(current.y - start.y),
        };
        props.onCreate(gesture.tool, b.w > 3 && b.h > 3 ? b : { ...b, w: 0, h: 0 });
      }
    } else if (gesture.kind === 'ink' && gesture.points.length > 0) {
      props.onCreate('ink', inkBounds([gesture.points]), gesture.points);
    }
    setGesture(null);
  }

  const handleSize = 9 / zoom;
  const dragged = gesture?.kind === 'area' ? dragBox(gesture.start, gesture.current) : null;
  // Shown while the box is dragged: what letting go would select.
  const reached = dragged ? itemsIn(dragged, objects, textRuns, tool === 'select' ? props.shapes : []) : null;
  const draft =
    gesture?.kind === 'create'
      ? gesture.tool === 'line' || gesture.tool === 'arrow'
        ? { line: [gesture.start, gesture.current] }
        : {
            box: {
              x: Math.min(gesture.start.x, gesture.current.x),
              y: Math.min(gesture.start.y, gesture.current.y),
              w: Math.abs(gesture.current.x - gesture.start.x),
              h: Math.abs(gesture.current.y - gesture.start.y),
            },
          }
      : null;

  // Existing page text. Edit Text: click edits, drag moves, drawn on top. Select & Move: a mouse or pen
  // drag moves it and a double-click edits it; it sits under drawn objects and touch keeps scrolling.
  const runOverlays = liftable.map((run, i) => {
    const editMode = tool === 'edit-text';
    return (
      <rect
        key={i}
        data-text-run={i}
        x={run.x}
        y={run.y}
        width={run.w}
        height={run.h}
        transform={
          run.rotation ? `rotate(${run.rotation} ${run.x + run.w / 2} ${run.y + run.h / 2})` : undefined
        }
        className={
          editMode
            ? // No tint while a text is typed in: opening it can scroll the next line under a pointer at rest.
              editingId
              ? 'fill-primary/0 stroke-primary/40'
              : 'fill-primary/0 stroke-primary/40 hover:fill-primary/15'
            : 'fill-transparent stroke-transparent hover:stroke-primary/50'
        }
        strokeWidth={0.6 / zoom}
        strokeDasharray={`${3 / zoom} ${2 / zoom}`}
        style={{
          cursor: gesture?.kind === 'lift' || gesture?.kind === 'move' ? 'move' : editMode ? 'text' : 'move',
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || (!editMode && e.pointerType === 'touch') || otherPointer(e)) return;
          // preventDefault keeps focus in the text box that opens on click (mousedown would blur it).
          e.preventDefault();
          e.stopPropagation();
          if (additiveKey(e) && props.onSelectRun) {
            svgRef.current?.focus({ preventScroll: true });
            props.onSelectRun(run, true);
            return;
          }
          // Select & Move: a second press on the same text edits it. (Pointer capture sends the
          // click events to the surface, so a dblclick handler here would never fire.)
          const now = e.timeStamp;
          const last = lastRunPress.current;
          lastRunPress.current = { run, at: now };
          if (!editMode && last?.run === run && now - last.at < 450) {
            lastRunPress.current = null;
            caretPoint.current = point(e);
            props.onPickRun(run, sample(run));
            return;
          }
          // Typing kept going in the open text box is recorded first: cancelling the drag must not undo it.
          props.onCommit();
          capture(e);
          // The keys of the selection (Delete, arrows) work after a press on it.
          if (!editingId) svgRef.current?.focus({ preventScroll: true });
          const grouped = picked.some((q) => 'run' in q && q.run === run);
          setGesture({
            kind: 'lift',
            run,
            start: point(e),
            background: sample(run),
            editOnClick: editMode,
            origins: grouped ? inSelection() : [],
            picked: grouped ? picked : [{ run }],
          });
        }}
      >
        <title>{editMode ? (run.lines.length > 1 ? t.editParagraph : t.editLine) : t.dragToMove}</title>
      </rect>
    );
  });

  /** One object on the page: what it draws and where it can be pressed. */
  const objectNode = (o: EditorObject) => (
    <g
      key={o.id}
      data-object-id={o.id}
      data-object-type={o.type}
      onPointerDown={(e) => onObjectDown(e, o)}
      onDoubleClick={() => o.type === 'text' && props.onStartEdit(o.id)}
      style={{
        cursor: o.type === 'text' && tool === 'edit-text' ? 'text' : 'move',
        pointerEvents: 'all',
        touchAction: 'none',
      }}
    >
      {/* A replaced scanned line is the picture laid over the scan (scan-text.ts), as it is saved. */}
      {/* The place of an image taken off the page: the page is drawn without it (props.base). */}
      {/* A cover on the plate hides nothing itself: the page shows there without its text. */}
      {isPageShape(o) ? (
        props.baseStale ? (
          <ShapeGhost o={o} zoom={zoom} />
        ) : null
      ) : o.type === 'whiteout' && (o.pdfImage || (onPlate.has(o.id) && !o.rotation)) ? null : patches.has(
          o.id,
        ) ? (
        <ScanPatchImage id={o.id} patch={patches.get(o.id)!} />
      ) : (
        <ObjectShape o={o} hideText={o.id === editingId && !typingLocal} cut={cuts.get(o.id)} />
      )}
      {/* Generous invisible hit area for thin objects. */}
      {o.type === 'line' ? (
        <line x1={o.x1} y1={o.y1} x2={o.x2} y2={o.y2} stroke="transparent" strokeWidth={10 / zoom} />
      ) : o.type === 'note' ? null : (
        <rect
          x={o.x}
          y={o.y}
          width={o.w}
          height={o.h}
          fill="transparent"
          transform={o.rotation ? `rotate(${o.rotation} ${o.x + o.w / 2} ${o.y + o.h / 2})` : undefined}
        />
      )}
    </g>
  );
  // The stand-in of a page shape taken up for a change is not there to be pressed: the shape's own object is.
  const shown = objects.filter((o) => !(o.type === 'whiteout' && o.pdfShape));

  const cursor =
    tool === 'select'
      ? 'default'
      : tool === 'edit-text'
        ? 'text'
        : tool === 'ink'
          ? 'crosshair'
          : 'crosshair';

  return (
    // The page is laid out in left-to-right geometry (x grows to the right) in every language.
    <div
      dir="ltr"
      className="relative bg-white shadow-lg ring-1 ring-surface-container-high"
      style={{ width: pageSize.w * zoom, height: pageSize.h * zoom }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
        style={{ opacity: rendering ? 0.4 : 1 }}
      />
      <canvas
        ref={plateRef}
        aria-hidden="true"
        data-plate={platePath ? '' : undefined}
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={platePath ? { clipPath: `path('${platePath}')` } : { display: 'none' }}
      />
      <svg
        ref={svgRef}
        tabIndex={0}
        role="application"
        aria-label={fmt(t.surface, { page: pageIndex + 1 })}
        viewBox={`0 0 ${pageSize.w} ${pageSize.h}`}
        className="absolute inset-0 h-full w-full select-none"
        style={{ cursor, touchAction: tool === 'select' && !gesture ? 'pan-x pan-y' : 'none' }}
        onPointerDown={onBackgroundDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={(e) => {
          if (otherPointer(e)) return;
          cancelAnimationFrame(frame.current);
          frame.current = 0;
          pending.current = null;
          pagePress.current = null;
          props.onCancel();
          setGesture(null);
        }}
      >
        {/* The page's own shapes sit under its texts: a band never keeps a press from the words drawn on it. */}
        {tool === 'select' &&
          props.shapes?.map((shape) => (
            <path
              key={`shape-${shape.index}`}
              data-page-shape={shape.index}
              d={shape.d}
              fill={shape.fill ? 'transparent' : 'none'}
              strokeWidth={shape.fill ? 1.5 / zoom : Math.max(shape.strokeWidth, 6 / zoom)}
              pointerEvents={shape.fill ? 'all' : 'stroke'}
              className="stroke-transparent hover:stroke-primary/50"
            />
          ))}
        {shown.filter(isPageShape).map(objectNode)}
        {/* A selected picture still on the page: pressed, it moves with the rest of the selection. */}
        {picked.map((q) =>
          'run' in q ? null : (
            <rect
              key={q.image.id}
              data-picked-picture
              data-page-shape={q.cover.pdfShape?.index}
              {...{ x: q.image.x, y: q.image.y, width: q.image.w, height: q.image.h }}
              fill="transparent"
              transform={
                q.image.rotation
                  ? `rotate(${q.image.rotation} ${q.image.x + q.image.w / 2} ${q.image.y + q.image.h / 2})`
                  : undefined
              }
              style={{ cursor: 'move', touchAction: 'none' }}
              onPointerDown={(e) => {
                // With Shift or Ctrl the press reaches the page, which takes the picture out of the selection.
                if (e.button !== 0 || additiveKey(e) || otherPointer(e)) return;
                e.stopPropagation();
                capture(e);
                setGesture({
                  kind: 'move',
                  id: q.image.id,
                  start: point(e),
                  origin: q.image,
                  origins: inSelection(),
                  picked,
                });
              }}
            />
          ),
        )}
        {tool === 'select' && runOverlays}
        {shown.filter((o) => !isPageShape(o)).map(objectNode)}

        {tool === 'edit-text' && runOverlays}

        {draft?.box && (
          <rect
            {...{ x: draft.box.x, y: draft.box.y, width: draft.box.w, height: draft.box.h }}
            fill={
              tool === 'whiteout'
                ? '#ffffff'
                : tool === 'highlight'
                  ? props.toolDefaults?.type === 'highlight'
                    ? props.toolDefaults.color
                    : '#fde047'
                  : 'rgba(79,70,229,0.08)'
            }
            fillOpacity={tool === 'highlight' ? (props.toolDefaults?.opacity ?? 0.4) : 1}
            stroke="#c9201d"
            strokeDasharray={`${4 / zoom} ${3 / zoom}`}
            strokeWidth={1 / zoom}
          />
        )}
        {draft?.line && (
          <line
            x1={draft.line[0].x}
            y1={draft.line[0].y}
            x2={draft.line[1].x}
            y2={draft.line[1].y}
            stroke="#c9201d"
            strokeWidth={2}
          />
        )}
        {gesture?.kind === 'ink' && (
          <polyline
            points={gesture.points.map((p) => `${p.x},${p.y}`).join(' ')}
            fill="none"
            stroke={props.toolDefaults?.type === 'ink' ? props.toolDefaults.stroke : '#1f2937'}
            opacity={props.toolDefaults?.opacity ?? 1}
            strokeWidth={props.toolDefaults?.type === 'ink' ? props.toolDefaults.strokeWidth : 2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {dragged && (
          <rect
            data-select-area
            {...{ x: dragged.x, y: dragged.y, width: dragged.w, height: dragged.h }}
            className="fill-primary/10 stroke-primary"
            strokeWidth={1 / zoom}
            pointerEvents="none"
          />
        )}
        {[
          ...picked.map((q) => ('run' in q ? q.run : q.image)),
          ...(reached?.runs ?? []),
          ...(reached?.shapes ?? []).map((shape) => ({ ...shape.box, rotation: 0 })),
        ].map((b, i) => (
          <rect
            key={`picked-${i}`}
            data-picked
            {...{ x: b.x, y: b.y, width: b.w, height: b.h }}
            transform={b.rotation ? `rotate(${b.rotation} ${b.x + b.w / 2} ${b.y + b.h / 2})` : undefined}
            className="fill-primary/10 stroke-primary"
            strokeWidth={1.5 / zoom}
            pointerEvents="none"
          />
        ))}
        {(selectedCount > 1 || reached) &&
          objects
            .filter((o) => props.selectedIds?.includes(o.id) || reached?.ids.includes(o.id))
            .map((o) => (
              <g key={`selection-${o.id}`} pointerEvents="none">
                <SelectionFrame
                  o={o}
                  handleSize={0}
                  zoom={zoom}
                  allowRotation={false}
                  onHandleDown={() => {}}
                />
              </g>
            ))}
        {editing?.type === 'text' && typing && sel && (
          <TypingCaret o={editing} layout={typing} sel={sel} zoom={zoom} />
        )}
        {selected && !editing && selectedCount <= 1 && !reached && (
          <SelectionFrame
            o={selected}
            handleSize={handleSize}
            zoom={zoom}
            allowRotation={props.allowRotation}
            onHandleDown={onHandleDown}
          />
        )}
      </svg>

      {/* The paper of a cleared area could not be worked out from plain paper around it: said where it is. */}
      {selected && 'w' in selected && patches.get(selected.id)?.doubt && (
        <p
          role="note"
          data-area-doubt
          className="absolute z-10 max-w-64 rounded-lg bg-inverse-surface px-2 py-1 text-body-sm text-inverse-on-surface shadow-md"
          style={{ left: selected.x * zoom, top: (selected.y + selected.h) * zoom + 6 }}
        >
          {t.areaDoubt}
        </p>
      )}

      {editing && editing.type === 'text' && !editing.rotation && (
        <button
          type="button"
          aria-label={t.moveBox}
          title={t.moveBoxTitle}
          className="absolute z-10 flex h-6 w-6 cursor-move items-center justify-center rounded-md bg-primary-container text-on-primary shadow-md"
          style={{ left: editing.x * zoom, top: Math.max(0, editing.y * zoom - 28), touchAction: 'none' }}
          onPointerDown={(e) => {
            if (e.button !== 0 || otherPointer(e)) return;
            // Keep typing focus in the text box while it moves, and record the typing first: cancelling the move
            // must not undo it.
            e.preventDefault();
            props.onCommit();
            capture(e);
            setGesture({
              kind: 'move',
              id: editing.id,
              start: point(e),
              origin: editing,
              origins: [editing],
            });
          }}
        >
          <SvgIcon d={ic_drag_indicator} size={16} />
        </button>
      )}
      {editing && editing.type === 'text' && (
        <textarea
          ref={textareaRef}
          autoFocus
          aria-label={t.textBox}
          dir="auto"
          value={editing.text}
          onChange={(e) => {
            props.onEditText(editing.id, e.target.value, e.target.selectionStart);
            syncSel();
          }}
          onSelect={syncSel}
          // A text typed in its original lines: a press goes to the glyph under it on the page. The box's own
          // (invisible) text is wrapped and centred by the browser, so its own hit test finds other characters.
          onPointerDown={(e) => {
            if (!typing || e.button !== 0) return;
            press.current = { touch: e.pointerType === 'touch', pointer: e.pointerId };
            goalX.current = null;
            dragAnchor.current = null;
          }}
          onMouseDown={(e) => {
            // A finger: the browser handles the tap itself (it brings the keyboard up); the cursor is put right
            // on the click that follows.
            if (!typing || e.button !== 0 || !press.current || press.current.touch) return;
            // The browser's own cursor placing, drag selection and double-click word are replaced here.
            e.preventDefault();
            const el = e.currentTarget;
            const p = point(e);
            const k = caretAt(editing, typing, p.x, p.y);
            // (detail: the click count, by the system's own double-click speed and distance.)
            if (e.detail === 2) select(el, wordAt(editing.text, k)[1], wordAt(editing.text, k)[0]);
            else if (e.detail > 2) {
              const line = caretPlace(editing, typing, k).line;
              const start = lineStarts(typing)[line];
              select(el, start + typing.lines[line].text.length, start);
            } else {
              dragAnchor.current = e.shiftKey ? ends(el)[0] : k;
              select(el, k, dragAnchor.current);
              el.setPointerCapture(press.current.pointer);
            }
          }}
          onPointerMove={(e) => {
            if (!typing || dragAnchor.current === null || !e.currentTarget.hasPointerCapture(e.pointerId))
              return;
            const p = point(e);
            select(e.currentTarget, caretAt(editing, typing, p.x, p.y), dragAnchor.current);
          }}
          onPointerUp={() => (dragAnchor.current = null)}
          onPointerCancel={() => (dragAnchor.current = null)}
          onClick={(e) => {
            if (!typing || !press.current?.touch) return;
            const p = point(e);
            select(e.currentTarget, caretAt(editing, typing, p.x, p.y));
          }}
          onBlur={(e) => {
            // A new, empty box styled before typing (focus moved into the Inspector) stays open; clicking the page
            // elsewhere, Escape or another tool still ends it (and removes it while empty).
            if (!editing.text && (e.relatedTarget as Element | null)?.closest('[data-inspector]')) return;
            props.onStopEdit(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') props.onStopEdit(true);
            e.stopPropagation();
            if (!typing) return;
            // Up, Down, Home and End go by the page's lines, not by the lines of the invisible box.
            const line = !e.ctrlKey && !e.altKey;
            const move =
              line && !e.metaKey && e.key === 'ArrowUp'
                ? 'up'
                : line && !e.metaKey && e.key === 'ArrowDown'
                  ? 'down'
                  : line && (e.key === 'Home' || (e.metaKey && e.key === 'ArrowLeft'))
                    ? 'home'
                    : line && (e.key === 'End' || (e.metaKey && e.key === 'ArrowRight'))
                      ? 'end'
                      : null;
            if (!move) {
              if (e.key !== 'Shift') goalX.current = null;
              return;
            }
            e.preventDefault();
            const el = e.currentTarget;
            const [anchor, focus] = ends(el);
            if (move === 'up' || move === 'down') goalX.current ??= caretPlace(editing, typing, focus).x;
            else goalX.current = null;
            const k = caretMove(editing, typing, focus, move, goalX.current ?? undefined);
            select(el, k, e.shiftKey ? anchor : k);
          }}
          className={`absolute resize-none overflow-hidden bg-white/60 outline-1 outline-primary-container outline-dashed ${
            typing ? 'selection:bg-transparent selection:text-transparent' : ''
          }`}
          style={{
            left: (typed?.left ?? editing.x) * zoom,
            top: editing.y * zoom,
            width: (typed?.width ?? editing.w) * zoom,
            height: editing.h * zoom,
            padding: 2 * zoom,
            // The outline takes no room from the text (a border did, and wrapped a box sized to its text);
            // an Expand box never wraps: its lines are the typed ones.
            whiteSpace: typed || editing.overflow === 'expand' ? 'pre' : undefined,
            ...textCss(editing),
            fontSize: fittedText(editing).size * zoom,
            lineHeight: editing.lineHeight ?? 1.25,
            letterSpacing: (editing.letterSpacing ?? 0) * zoom,
            wordSpacing: (editing.wordSpacing ?? 0) * zoom || undefined,
            opacity: editing.opacity ?? 1,
            textAlign: typed ? 'left' : editing.align,
            color: editing.outline?.mode === 1 ? 'transparent' : editing.color,
            ...(editing.outline
              ? {
                  WebkitTextStroke: `${editing.outline.width * zoom}px ${editing.outline.color}`,
                  caretColor: editing.outline.color,
                }
              : {}),
            transform:
              [
                editing.rotation ? `rotate(${editing.rotation}deg)` : '',
                editing.skew ? `skewX(${(-Math.atan(editing.skew) * 180) / Math.PI}deg)` : '',
              ]
                .filter(Boolean)
                .join(' ') || undefined,
            // Typed in its original lines: the page shows the glyphs, the cursor and the selection (TypingCaret).
            ...(typing ? { color: 'transparent', caretColor: 'transparent', background: 'transparent' } : {}),
          }}
        />
      )}
    </div>
  );
}

function SelectionFrame({
  allowRotation = true,
  o,
  handleSize,
  zoom,
  onHandleDown,
}: {
  allowRotation?: boolean;
  o: EditorObject;
  handleSize: number;
  zoom: number;
  onHandleDown: (e: ReactPointerEvent, h: Handle) => void;
}) {
  const t = useWorkspaceMessages('editor', en).stage;
  // The drawn handles stay small; each carries a transparent hit area of 44 px on touch screens and 24 px with a
  // mouse (UI-BUTTON-003), clamped so neighbouring handles' areas never overlap on a small object. `handleSize` 0
  // (outline-only frames) has no handles and so no hit areas.
  const coarse = useMediaQuery('(pointer: coarse)');
  const hitTarget = handleSize > 0 ? (coarse ? 44 : 24) / zoom : 0;
  const handleProps = (h: Handle) => ({
    'data-handle': h,
    onPointerDown: (e: ReactPointerEvent) => onHandleDown(e, h),
    style: { touchAction: 'none' as const },
  });
  if (o.type === 'line') {
    return (
      <g>
        {(['p1', 'p2'] as const).map((h) => {
          const cx = h === 'p1' ? o.x1 : o.x2;
          const cy = h === 'p1' ? o.y1 : o.y2;
          const r = handleSize / 1.6;
          const hitR = Math.max(r, Math.min(hitTarget / 2, Math.hypot(o.x2 - o.x1, o.y2 - o.y1) / 2));
          return (
            <g key={h}>
              <circle
                cx={cx}
                cy={cy}
                r={r}
                fill="#fff"
                stroke="#c9201d"
                strokeWidth={1.5 / zoom}
                pointerEvents="none"
              />
              <circle
                cx={cx}
                cy={cy}
                r={hitR}
                fill="transparent"
                pointerEvents="all"
                className="cursor-crosshair"
                {...handleProps(h)}
              />
            </g>
          );
        })}
      </g>
    );
  }
  if (o.type === 'note') {
    return (
      <rect
        x={o.x - 2}
        y={o.y - 2}
        width={24}
        height={24}
        fill="none"
        stroke="#c9201d"
        strokeWidth={1.5 / zoom}
      />
    );
  }
  const { x, y, w, h } = o;
  // Text boxes grow with their text; Fit and Auto keep a box the text fits into, so it can be resized.
  const fixedBox = o.type === 'text' && (o.overflow === 'fit' || o.overflow === 'auto');
  // A rule of the page (a thin outline given room to be pressed) is resized along its length only: handles on its
  // long sides would lie over the rule itself and take the press meant to move it.
  const thin = isPageShape(o) ? o.pdfShape.pad : [0, 0];
  const handles: Handle[] =
    o.type === 'text' && !fixedBox
      ? ['w', 'e']
      : thin[0] && thin[1]
        ? []
        : thin[1]
          ? ['w', 'e']
          : thin[0]
            ? ['n', 's']
            : BOX_HANDLES;
  const pos = (hd: Handle) => {
    const v = handleVector(hd);
    return { cx: x + w / 2 + (v.x * w) / 2, cy: y + h / 2 + (v.y * h) / 2 };
  };
  const cursorFor: Record<string, string> = {
    n: 'ns-resize',
    s: 'ns-resize',
    e: 'ew-resize',
    w: 'ew-resize',
    ne: 'nesw-resize',
    sw: 'nesw-resize',
    nw: 'nwse-resize',
    se: 'nwse-resize',
  };
  // A cleared area of a scan and the place of an image taken off the page are boxes of the page: not turned.
  const rotatable =
    allowRotation &&
    o.type !== 'ink' &&
    o.type !== 'link' &&
    o.type !== 'highlight' &&
    !(o.type === 'whiteout' && (o.area || isPageCover(o))) &&
    !isPageShape(o);
  // Hit area of the box handles: the target size, but no larger than the gap to the next handle.
  const spacing = handles.length === 2 ? w : Math.min(w, h) / 2;
  const hit = Math.max(handleSize, Math.min(hitTarget, spacing));
  // On touch screens the rotate handle sits further out, so its hit area does not cover the top handle's.
  const rotateOffset = (coarse ? 40 : 22) / zoom;
  const rotateR = handleSize / 1.7;
  return (
    <g transform={o.rotation ? `rotate(${o.rotation} ${x + w / 2} ${y + h / 2})` : undefined}>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#c9201d" strokeWidth={1.5 / zoom} />
      {rotatable && (
        <>
          <line
            x1={x + w / 2}
            y1={y}
            x2={x + w / 2}
            y2={y - rotateOffset}
            stroke="#c9201d"
            strokeWidth={1 / zoom}
          />
          <circle
            cx={x + w / 2}
            cy={y - rotateOffset}
            r={rotateR}
            fill="#fff"
            stroke="#c9201d"
            strokeWidth={1.5 / zoom}
            pointerEvents="none"
          />
          <circle
            cx={x + w / 2}
            cy={y - rotateOffset}
            r={Math.max(rotateR, hitTarget / 2)}
            fill="transparent"
            pointerEvents="all"
            className="cursor-grab"
            aria-label={t.rotate}
            {...handleProps('rotate')}
          />
        </>
      )}
      {handles.map((hd) => {
        const p = pos(hd);
        return (
          <g key={hd}>
            <rect
              x={p.cx - handleSize / 2}
              y={p.cy - handleSize / 2}
              width={handleSize}
              height={handleSize}
              fill="#fff"
              stroke="#c9201d"
              strokeWidth={1.5 / zoom}
              pointerEvents="none"
            />
            <rect
              data-handle={hd}
              x={p.cx - hit / 2}
              y={p.cy - hit / 2}
              width={hit}
              height={hit}
              fill="transparent"
              pointerEvents="all"
              style={{ cursor: cursorFor[hd], touchAction: 'none' }}
              onPointerDown={(e) => onHandleDown(e, hd)}
            />
          </g>
        );
      })}
    </g>
  );
}
