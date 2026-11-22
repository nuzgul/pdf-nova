'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { inkBounds, type Box, type EditorObject } from '@/lib/pdf/editor-model';
import { openPdf } from '@/lib/pdf/render';
import { coverShift, cutBoxes, type CutBox } from '@/lib/pdf/local-edit';
import { fittedText, localLayoutOf, textCss } from './fonts';
import { ObjectShape } from './ObjectShape';
import { ic_drag_indicator } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useMediaQuery } from '@/hooks/useMediaQuery';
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
    }
  | { kind: 'resize'; id: string; handle: Handle; origin: EditorObject }
  | { kind: 'create'; tool: Tool; start: { x: number; y: number }; current: { x: number; y: number } }
  | { kind: 'ink'; points: { x: number; y: number }[] }
  /** Pressed on existing text: a click edits it, a drag lifts it off the page and moves it. */
  | { kind: 'lift'; run: TextRun; start: { x: number; y: number }; background: string; editOnClick: boolean };

const BOX_HANDLES: Handle[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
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
  onEditText: (id: string, text: string) => void;
  /** `keep`: an unchanged opened paragraph stays selected (Escape, focus moving to another control). */
  onStopEdit: (keep?: boolean) => void;
  /** Click on existing text: replace it and start typing. */
  onPickRun: (run: TextRun, background: string) => void;
  /** Drag on existing text: replace it (as a preview, committed with the move) and return the new text object. */
  onLiftRun?: (run: TextRun, background: string) => EditorObject;
  /** A click on the page itself (Select & Move, Edit Text), in page points: a picture of a scan may be there. */
  onPickPicture?: (point: { x: number; y: number }) => void;
}

const area = (b: Box) => Math.max(0, b.w) * Math.max(0, b.h);
function overlap(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * The page colour around a box on the rendered canvas (most common colour in
 * a thin ring outside it), so covered text blends into tinted backgrounds.
 */
function backgroundAround(canvas: HTMLCanvasElement | null, box: Box, scale: number): string {
  const ctx = canvas?.getContext('2d', { willReadFrequently: true });
  if (!canvas || !ctx || !canvas.width) return '#ffffff';
  const pad = Math.max(2, Math.round(3 * scale));
  const x0 = Math.max(0, Math.floor(box.x * scale) - pad);
  const y0 = Math.max(0, Math.floor(box.y * scale) - pad);
  const x1 = Math.min(canvas.width, Math.ceil((box.x + box.w) * scale) + pad);
  const y1 = Math.min(canvas.height, Math.ceil((box.y + box.h) * scale) + pad);
  if (x1 <= x0 || y1 <= y0) return '#ffffff';
  const { data } = ctx.getImageData(x0, y0, x1 - x0, y1 - y0);
  const width = x1 - x0;
  const counts = new Map<number, { n: number; r: number; g: number; b: number }>();
  for (let y = 0; y < y1 - y0; y++) {
    for (let x = 0; x < width; x++) {
      // Only the ring outside the box.
      if (x >= pad && x < width - pad && y >= pad && y < y1 - y0 - pad) continue;
      const i = (y * width + x) * 4;
      const key = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
      const c = counts.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      c.n++;
      c.r += data[i];
      c.g += data[i + 1];
      c.b += data[i + 2];
      counts.set(key, c);
    }
  }
  const best = [...counts.values()].sort((a, b) => b.n - a.n)[0];
  if (!best) return '#ffffff';
  const hex = (v: number) =>
    Math.round(v / best.n)
      .toString(16)
      .padStart(2, '0');
  return `#${hex(best.r)}${hex(best.g)}${hex(best.b)}`;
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

export function PageStage(props: StageProps) {
  const t = useWorkspaceMessages('editor', en).stage;
  const { file, pageIndex, base, pageSize, zoom, objects, selectedId, editingId, tool, textRuns, onCancel } =
    props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [gesture, setGestureState] = useState<Gesture | null>(null);
  const gestureRef = useRef<Gesture | null>(null);
  function setGesture(value: Gesture | null) {
    gestureRef.current = value;
    setGestureState(value);
  }
  const frame = useRef(0);
  const lastRunPress = useRef<{ run: TextRun; at: number } | null>(null);
  const lastObjectPress = useRef<{ id: string; at: number } | null>(null);
  /** A press on the page itself, until it is released (a click) or becomes something else (a scroll). */
  const pagePress = useRef<{ clientX: number; clientY: number; point: { x: number; y: number } } | null>(
    null,
  );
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
  const selected = objects.find((o) => o.id === selectedId) ?? null;
  const editing = objects.find((o) => o.id === editingId && o.type === 'text');
  // Text already replaced (covered) or under a text box stays out of the way.
  const covers = objects.filter(
    (o): o is Extract<EditorObject, { type: 'whiteout' | 'text' }> =>
      (o.type === 'whiteout' && !o.pdfImage) || o.type === 'text',
  );
  const liftable =
    tool === 'edit-text' || tool === 'select'
      ? textRuns.filter(
          (run) => !covers.some((o) => overlap(o, run) >= area(run) * (o.type === 'whiteout' ? 0.6 : 0.3)),
        )
      : [];
  // Locally edited paragraphs (local-edit.ts) hide only what they replace, as the export does, also while typed
  // in: the page keeps its own glyphs and the rewritten characters are drawn in their own fonts and weights, under
  // a text box whose text is invisible. A paragraph that re-wraps is typed over its whole cover.
  const cuts = new Map<string, CutBox[]>();
  let typingLocal = false;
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
    if (layout && o.id === editingId) typingLocal = true;
  }
  const sample = (run: TextRun) =>
    backgroundAround(canvasRef.current, run, (canvasRef.current?.width ?? 0) / pageSize.w);
  const patches = useScanPatches(file, objects, editingId);

  // Render the page with pdf.js at the current zoom (sharp on HiDPI). A newer
  // render cancels the one in flight — pdf.js can't draw twice on one canvas.
  useEffect(() => {
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      setRendering(true);
      const r = await openPdf(base?.file ?? file);
      if (!r.ok || cancelled || !canvasRef.current) return;
      const pdfPage = await r.doc.getPage((base?.pageIndex ?? pageIndex) + 1);
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = pdfPage.getViewport({ scale: zoom * dpr });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      task = pdfPage.render({ canvas, viewport });
      try {
        await task.promise;
        if (!cancelled) setRendering(false);
        pdfPage.cleanup();
      } catch {
        // Cancelled by a newer render.
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [file, pageIndex, zoom, base?.file, base?.pageIndex]);

  const point = (e: { clientX: number; clientY: number }) => {
    const r = svgRef.current!.getBoundingClientRect();
    return {
      x: Math.min(pageSize.w, Math.max(0, (e.clientX - r.left) / zoom)),
      y: Math.min(pageSize.h, Math.max(0, (e.clientY - r.top) / zoom)),
    };
  };

  function onBackgroundDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0) return;
    const p = point(e);
    if (tool === 'select' || tool === 'edit-text' || tool === 'image' || tool === 'signature') {
      props.onSelect(null);
      if (editingId) props.onStopEdit();
      if (tool === 'select' || tool === 'edit-text')
        pagePress.current = { clientX: e.clientX, clientY: e.clientY, point: p };
      return;
    }
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    if (tool === 'ink') setGesture({ kind: 'ink', points: [p] });
    else if (tool === 'note') props.onCreate('note', { x: p.x - 10, y: p.y - 10, w: 20, h: 20 });
    else setGesture({ kind: 'create', tool, start: p, current: p });
  }

  function onObjectDown(e: ReactPointerEvent, o: EditorObject) {
    if (e.button !== 0) return;
    e.stopPropagation();
    if (editingId === o.id) return;
    svgRef.current?.focus();
    const additive = e.shiftKey || e.ctrlKey || e.metaKey;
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
    svgRef.current?.setPointerCapture(e.pointerId);
    setGesture({
      kind: 'move',
      id: o.id,
      start: point(e),
      origin: o,
      origins: props.selectedIds?.includes(o.id)
        ? objects.filter((item) => props.selectedIds!.includes(item.id))
        : [o],
      // Edit Text: a click on a text box (an edited paragraph included) edits it; a drag still moves it.
      editOnClick: o.type === 'text' && tool === 'edit-text',
    });
  }

  function onHandleDown(e: ReactPointerEvent, handle: Handle) {
    if (!selected) return;
    e.stopPropagation();
    svgRef.current?.setPointerCapture(e.pointerId);
    setGesture({ kind: 'resize', id: selected.id, handle, origin: selected });
  }

  function onMove(e: ReactPointerEvent) {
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
    if (!gesture) return;
    const p = point(e);
    if (gesture.kind === 'lift') {
      if (!props.onLiftRun || Math.hypot(p.x - gesture.start.x, p.y - gesture.start.y) < 3 / zoom) return;
      const lifted = props.onLiftRun(gesture.run, gesture.background);
      const moved = translate(lifted, p.x - gesture.start.x, p.y - gesture.start.y);
      setGesture({ kind: 'move', id: lifted.id, start: gesture.start, origin: lifted, origins: [lifted] });
      props.onPreview(moved);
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
      if (o.type === 'line') {
        props.onPreview(gesture.handle === 'p1' ? { ...o, x1: p.x, y1: p.y } : { ...o, x2: p.x, y2: p.y });
      } else if (gesture.handle === 'rotate' && 'w' in o) {
        const c = { x: o.x + o.w / 2, y: o.y + o.h / 2 };
        let deg = (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI + 90;
        deg = ((deg % 360) + 360) % 360;
        const snapped = Math.round(deg / 90) * 90;
        if (Math.abs(deg - snapped) < 4 || e.shiftKey) deg = e.shiftKey ? Math.round(deg / 15) * 15 : snapped;
        props.onPreview({ ...o, rotation: deg % 360 } as EditorObject);
      } else if ('w' in o) {
        const keep = o.type === 'image' || (e.shiftKey && o.type !== 'text');
        props.onPreview(withBox(o, resizeBox(o, o.rotation ?? 0, gesture.handle, p, keep)));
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
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    if (pending.current) processMove(pending.current);
    pending.current = null;
    const gesture = gestureRef.current;
    const press = pagePress.current;
    pagePress.current = null;
    if (!gesture) {
      // A click on the page itself, not the start of a scroll or a drag.
      if (press && Math.hypot(e.clientX - press.clientX, e.clientY - press.clientY) < 4)
        props.onPickPicture?.(press.point);
      return;
    }
    if (gesture.kind === 'lift') {
      if (gesture.editOnClick) props.onPickRun(gesture.run, gesture.background);
      else {
        props.onSelect(null);
        if (editingId) props.onStopEdit();
      }
    } else if (gesture.kind === 'move' && gesture.editOnClick) props.onStartEdit(gesture.id);
    else if (gesture.kind === 'move' || gesture.kind === 'resize') props.onCommit();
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
            ? 'fill-primary/0 stroke-primary/40 hover:fill-primary/15'
            : 'fill-transparent stroke-transparent hover:stroke-primary/50'
        }
        strokeWidth={0.6 / zoom}
        strokeDasharray={`${3 / zoom} ${2 / zoom}`}
        style={{
          cursor: gesture?.kind === 'lift' || gesture?.kind === 'move' ? 'move' : editMode ? 'text' : 'move',
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || (!editMode && e.pointerType === 'touch')) return;
          // preventDefault keeps focus in the text box that opens on click (mousedown would blur it).
          e.preventDefault();
          e.stopPropagation();
          // Select & Move: a second press on the same text edits it. (Pointer capture sends the
          // click events to the surface, so a dblclick handler here would never fire.)
          const now = e.timeStamp;
          const last = lastRunPress.current;
          lastRunPress.current = { run, at: now };
          if (!editMode && last?.run === run && now - last.at < 450) {
            lastRunPress.current = null;
            props.onPickRun(run, sample(run));
            return;
          }
          svgRef.current?.setPointerCapture(e.pointerId);
          setGesture({ kind: 'lift', run, start: point(e), background: sample(run), editOnClick: editMode });
        }}
      >
        <title>{editMode ? (run.lines.length > 1 ? t.editParagraph : t.editLine) : t.dragToMove}</title>
      </rect>
    );
  });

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
        onPointerCancel={() => {
          cancelAnimationFrame(frame.current);
          frame.current = 0;
          pending.current = null;
          pagePress.current = null;
          props.onCancel();
          setGesture(null);
        }}
      >
        {tool === 'select' && runOverlays}
        {objects.map((o) => (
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
            {o.type === 'whiteout' && o.pdfImage ? null : patches.has(o.id) ? (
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
        ))}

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

        {(props.selectedIds?.length ?? 0) > 1 &&
          objects
            .filter((o) => props.selectedIds!.includes(o.id))
            .map((o) => (
              <g key={`selection-${o.id}`} pointerEvents="none">
                <SelectionFrame o={o} handleSize={0} zoom={zoom} onHandleDown={() => {}} />
              </g>
            ))}
        {selected && !editing && (props.selectedIds?.length ?? 1) <= 1 && (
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
            if (e.button !== 0) return;
            // Keep typing focus in the text box while it moves.
            e.preventDefault();
            svgRef.current?.setPointerCapture(e.pointerId);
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
          autoFocus
          aria-label={t.textBox}
          dir="auto"
          value={editing.text}
          onChange={(e) => props.onEditText(editing.id, e.target.value)}
          onBlur={() => props.onStopEdit(true)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') props.onStopEdit(true);
            e.stopPropagation();
          }}
          className="absolute resize-none overflow-hidden border border-dashed border-primary-container bg-white/60 outline-none"
          style={{
            left: editing.x * zoom,
            top: editing.y * zoom,
            width: editing.w * zoom,
            height: editing.h * zoom,
            padding: 2 * zoom,
            ...textCss(editing),
            fontSize: fittedText(editing).size * zoom,
            lineHeight: editing.lineHeight ?? 1.25,
            letterSpacing: (editing.letterSpacing ?? 0) * zoom,
            wordSpacing: (editing.wordSpacing ?? 0) * zoom || undefined,
            opacity: editing.opacity ?? 1,
            textAlign: editing.align,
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
            ...(typingLocal
              ? { color: 'transparent', caretColor: editing.color, background: 'transparent' }
              : {}),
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
  const handles = o.type === 'text' && !fixedBox ? (['w', 'e'] as Handle[]) : BOX_HANDLES;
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
    !(o.type === 'whiteout' && (o.area || o.pdfImage));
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
