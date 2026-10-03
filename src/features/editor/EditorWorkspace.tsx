'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ic_add_comment,
  ic_shield,
  ic_arrow_right_alt,
  ic_border_color,
  ic_check_box_outline_blank,
  ic_circle,
  ic_draw,
  ic_edit_note,
  ic_event,
  ic_format_color_text,
  ic_horizontal_rule,
  ic_close,
  ic_image,
  ic_info,
  ic_ink_highlighter,
  ic_link,
  ic_near_me,
  ic_redo,
  ic_save,
  ic_signature,
  ic_tune,
  ic_undo,
  ic_zoom_in,
  ic_zoom_out,
  ic_fit_width,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { VirtualPages } from './VirtualPages';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { commitActiveDocument, useDocumentChanges } from '@/lib/files/document-session';
import { handOffFiles } from '@/lib/files/handoff';
import { prepareImage } from '@/lib/files/images';
import { fileBytes, runPdfTaskWithProgress } from '@/lib/pdf/client';
import {
  BASELINE,
  objectBox,
  inkBounds,
  spacedMeasure,
  TEXT_PADDING,
  linkError,
  textHeight,
  wrapText,
  type Box,
  type EditorObject,
  type EmbeddedFont,
  type TextObject,
} from '@/lib/pdf/editor-model';
import { openPdf } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName, pluralize } from '@/lib/utils/format';
import { measureFor, unsupportedChars } from './fonts';
import { FONT_ALIASES, FONT_LIBRARY, libraryFont } from './font-library';
import { ToolStrip } from './ToolStrip';
import { initialToolDefaults, applyToolDefaults } from './tool-defaults';
import { Inspector } from './Inspector';
import { PageStage, translate, type Tool } from './PageStage';
import { SignatureDialog, type SignatureImage } from './SignatureDialog';
import {
  documentPalette,
  pageTextRuns,
  releaseScans,
  rememberRuns,
  type RunCache,
  type TextRun,
} from './text-runs';
import { useHistory } from './useHistory';

type Mode = 'edit' | 'annotate' | 'sign';

/** A library font face as libraryFont() returns it (with the weight it actually has). */
type LibraryFace = EmbeddedFont & { weight: number };

const RUN_PAGES = 8;
const NO_PAGES = new Map<number, TextRun[]>();

interface ToolDef {
  id: Tool | 'image' | 'signature' | 'date' | 'redact';
  label: string;
  icon: string;
  hint: string;
}

const ALL_TOOLS: Record<ToolDef['id'], ToolDef> = {
  select: { id: 'select', label: 'Select & Move', icon: ic_near_me, hint: 'Select, move and resize objects' },
  'edit-text': {
    id: 'edit-text',
    label: 'Edit Text',
    icon: ic_edit_note,
    hint: 'Click existing text to edit the paragraph, or drag it to move it',
  },
  text: {
    id: 'text',
    label: 'Add Text',
    icon: ic_format_color_text,
    hint: 'Click or drag to add a text box',
  },
  highlight: {
    id: 'highlight',
    label: 'Highlight',
    icon: ic_ink_highlighter,
    hint: 'Drag over text to highlight it',
  },
  note: { id: 'note', label: 'Comment', icon: ic_add_comment, hint: 'Click to place a comment' },
  ink: { id: 'ink', label: 'Draw', icon: ic_draw, hint: 'Draw freehand' },
  rect: {
    id: 'rect',
    label: 'Rectangle',
    icon: ic_check_box_outline_blank,
    hint: 'Drag to draw a rectangle',
  },
  ellipse: { id: 'ellipse', label: 'Ellipse', icon: ic_circle, hint: 'Drag to draw an ellipse' },
  line: { id: 'line', label: 'Line', icon: ic_horizontal_rule, hint: 'Drag to draw a line' },
  arrow: { id: 'arrow', label: 'Arrow', icon: ic_arrow_right_alt, hint: 'Drag to draw an arrow' },
  image: { id: 'image', label: 'Image', icon: ic_image, hint: 'Insert a JPG or PNG image' },
  whiteout: {
    id: 'whiteout',
    label: 'Whiteout',
    icon: ic_border_color,
    hint: 'Cover content with white (visual only)',
  },
  link: { id: 'link', label: 'Link', icon: ic_link, hint: 'Drag over an area to make it a link' },
  signature: {
    id: 'signature',
    label: 'Signature',
    icon: ic_signature,
    hint: 'Draw, type or upload a signature',
  },
  redact: {
    id: 'redact',
    label: 'Redact',
    icon: ic_shield,
    hint: 'Keep your edits and open permanent redaction settings',
  },
  date: { id: 'date', label: 'Date', icon: ic_event, hint: "Insert today's date" },
};

const MODE_TOOLS: Record<Mode, ToolDef['id'][]> = {
  edit: [
    'select',
    'edit-text',
    'text',
    'image',
    'rect',
    'ellipse',
    'line',
    'arrow',
    'ink',
    'highlight',
    'note',
    'whiteout',
    'redact',
    'link',
    'signature',
  ],
  annotate: ['select', 'highlight', 'note', 'ink', 'text', 'rect', 'ellipse', 'line', 'arrow'],
  sign: ['select', 'signature', 'date', 'text'],
};

const SLUG_MODE: Record<string, { mode: Mode; start: Tool }> = {
  'edit-pdf': { mode: 'edit', start: 'edit-text' },
  'pdf-editor': { mode: 'edit', start: 'select' },
  'annotate-pdf': { mode: 'annotate', start: 'highlight' },
  'sign-pdf': { mode: 'sign', start: 'select' },
};

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
let idSeq = 0;
const newId = () => `o${Date.now().toString(36)}${(idSeq++).toString(36)}`;

function isTyping(target: EventTarget | null) {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
  );
}

/** Recompute derived geometry (text box height follows its wrapped lines). */
function normalize(o: EditorObject): EditorObject {
  if (o.type === 'text') {
    const lines = wrapText(
      o.text || ' ',
      o.w,
      o.size,
      spacedMeasure(measureFor(o.font, o.bold, o.italic, o.embeddedFont), o.letterSpacing),
    );
    const h = textHeight(lines.length, o.size, o.lineHeight);
    return h === o.h ? o : { ...o, h };
  }
  return o;
}

/**
 * PDF editor — Stitch "Desktop PDF Editor Workspace". Adds text, images,
 * shapes, drawings, highlights, comments, links, whiteout and signatures on top
 * of the existing pages, all on this device. Existing text is edited a
 * paragraph at a time and can be dragged to a new place: the original is
 * covered in the page colour and the new text box (which re-wraps) is drawn on
 * top. The original content stays in the file; Redact PDF removes it.
 */
export default function EditorWorkspace({ slug, accept }: WorkspaceProps) {
  const router = useRouter();
  const { mode, start } = SLUG_MODE[slug] ?? SLUG_MODE['pdf-editor'];
  const toolIds = MODE_TOOLS[mode];
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file);
  const pageCount = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;

  const [sizes, setSizes] = useState<{ w: number; h: number }[]>([]);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState<Tool>(start);
  const [toolDefaults, setToolDefaults] = useState(initialToolDefaults);
  const history = useHistory<EditorObject[]>([]);
  const objects = history.value;
  const [savedObjects, setSavedObjects] = useState<EditorObject[]>(objects);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedId = selectedIds[0] ?? null;
  const setSelectedId = useCallback((id: string | null) => setSelectedIds(id ? [id] : []), []);
  function selectObject(id: string | null, additive = false) {
    if (!id) setSelectedIds([]);
    else if (additive)
      setSelectedIds((ids) => (ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id]));
    else if (!selectedIds.includes(id)) setSelectedIds([id]);
  }
  const [editingId, setEditingId] = useState<string | null>(null);
  const [runCache, setRunCache] = useState<RunCache>({ file: null, pages: NO_PAGES });
  const cachedPages = file && runCache.file === file.file ? runCache.pages : NO_PAGES;
  const pageRuns = cachedPages.get(page);
  const palette = useMemo(() => documentPalette(cachedPages.values()), [cachedPages]);
  const [sigOpen, setSigOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string; snapshot: EditorObject[] }>();

  const pageSize = sizes[page];
  const pageObjects = useMemo(() => objects.filter((o) => o.page === page), [objects, page]);
  const selected = objects.find((o) => o.id === selectedId) ?? null;

  // Read only the current page; large documents must not preload every page.
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    (async () => {
      const r = await openPdf(file.file);
      if (!r.ok) return;
      const p = await r.doc.getPage(page + 1);
      const v = p.getViewport({ scale: 1 });
      if (!cancelled)
        setSizes((previous) => {
          const next = [...previous];
          next[page] = { w: v.width, h: v.height };
          return next;
        });
    })();
    return () => {
      cancelled = true;
    };
  }, [file, page]);

  const fitWidth = useCallback(() => {
    const el = viewport.current;
    if (!el || !pageSize) return;
    const z = (el.clientWidth - 32) / pageSize.w;
    setZoom(Math.min(3, Math.max(0.25, Math.round(z * 100) / 100)));
  }, [pageSize]);

  // Fit the first page to the available width when a document opens.
  const fitted = useRef<File | null>(null);
  useEffect(() => {
    if (file && pageSize && fitted.current !== file.file) {
      fitted.current = file.file;
      fitWidth();
    }
  }, [file, pageSize, fitWidth]);

  // Existing text for the Edit Text tool: read per page on demand, the last RUN_PAGES pages used kept.
  const recentPages = useRef<number[]>([]);
  useEffect(() => {
    if ((tool !== 'edit-text' && tool !== 'select') || !file) return;
    recentPages.current = [...recentPages.current.filter((p) => p !== page), page].slice(-RUN_PAGES);
    if (pageRuns) return;
    const source = file.file;
    const store = (runs: TextRun[]) => {
      const recent = recentPages.current;
      setRunCache((cache) => rememberRuns(cache, source, page, runs, recent));
    };
    let cancelled = false;
    pageTextRuns(source, page)
      .then((runs) => !cancelled && store(runs))
      .catch(() => {
        if (cancelled) return;
        store([]);
        setNotice(
          'The existing text on this page could not be read. You can still add text and other objects.',
        );
      });
    return () => {
      cancelled = true;
    };
  }, [tool, file, page, pageRuns]);

  // The engine worker keeps a parsed copy of the document for text detection: free it with the file.
  const source = file?.file;
  useEffect(
    () => () => {
      if (source) releaseScans(source);
    },
    [source],
  );

  const update = useCallback(
    (next: EditorObject, preview = false, mergeKey?: string) => {
      const n = normalize(next);
      const fn = (list: EditorObject[]) => list.map((o) => (o.id === n.id ? n : o));
      if (preview) history.preview(fn);
      else history.set(fn, mergeKey);
    },
    [history],
  );

  const insert = useCallback(
    (objs: EditorObject[], select?: string, edit = false) => {
      history.set((list) => [...list, ...objs.map(normalize)]);
      if (select) setSelectedId(select);
      setEditingId(edit && select ? select : null);
    },
    [history, setSelectedId],
  );

  const remove = useCallback(
    (id: string) => {
      history.set((list) =>
        list.filter((o) => !(selectedIds.includes(id) ? selectedIds.includes(o.id) : o.id === id)),
      );
      setSelectedId(null);
      setEditingId(null);
    },
    [history, selectedIds, setSelectedId],
  );

  const duplicate = useCallback(() => {
    if (!selected) return;
    const copies = objects
      .filter((o) => selectedIds.includes(o.id))
      .map((o) => ({ ...translate(o, 12, 12), id: newId() }));
    insert(copies);
    setSelectedIds(copies.map((o) => o.id));
  }, [selected, objects, selectedIds, insert]);

  const layer = useCallback(
    (dir: 1 | -1) => {
      if (!selected) return;
      history.set((list) => {
        const i = list.findIndex((o) => o.id === selected.id);
        const j = i + dir;
        if (j < 0 || j >= list.length) return list;
        const next = [...list];
        [next[i], next[j]] = [next[j], next[i]];
        return next;
      });
    },
    [selected, history],
  );

  function textObject(box: Box, text: string, over: Partial<TextObject> = {}): TextObject {
    return {
      id: newId(),
      type: 'text',
      page,
      x: box.x,
      y: box.y,
      w: Math.max(40, box.w),
      h: 20,
      text,
      font: 'Helvetica',
      size: 14,
      color: '#111827',
      bold: false,
      italic: false,
      underline: false,
      align: 'left',
      ...over,
    };
  }

  function onCreate(t: Tool, box: Box, points?: { x: number; y: number }[]) {
    if (!pageSize) return;
    const clickOnly = box.w === 0 && box.h === 0;
    const at = (w: number, h: number): Box => ({
      x: Math.min(box.x, pageSize.w - w),
      y: Math.min(box.y, pageSize.h - h),
      w,
      h,
    });
    const id = newId();
    let obj: EditorObject | null = null;
    switch (t) {
      case 'text': {
        const o = { ...textObject(clickOnly ? at(220, 20) : box, ''), id };
        insert([applyToolDefaults(o, toolDefaults.text)], id, true);
        setTool('select');
        return;
      }
      case 'rect':
      case 'ellipse':
        obj = {
          id,
          type: t,
          page,
          ...(clickOnly ? at(140, 90) : box),
          stroke: '#1d4ed8',
          fill: null,
          strokeWidth: 2,
          opacity: 1,
        };
        break;
      case 'whiteout':
        obj = { id, type: 'whiteout', page, ...(clickOnly ? at(160, 24) : box), color: '#ffffff' };
        break;
      case 'highlight':
        obj = { id, type: 'highlight', page, ...(clickOnly ? at(160, 16) : box), color: '#fde047' };
        break;
      case 'link':
        obj = {
          id,
          type: 'link',
          page,
          ...(clickOnly ? at(160, 20) : box),
          target: { kind: 'url', url: 'https://' },
        };
        break;
      case 'line':
      case 'arrow':
        obj = {
          id,
          type: 'line',
          page,
          x1: box.x,
          y1: box.y,
          x2: box.x + box.w,
          y2: box.y + box.h,
          stroke: '#1d4ed8',
          strokeWidth: 2,
          arrow: t === 'arrow',
        };
        break;
      case 'note':
        obj = { id, type: 'note', page, x: box.x, y: box.y, text: '', color: '#fde047' };
        break;
      case 'ink':
        if (points?.length) {
          const b = inkBounds([points]);
          obj = { id, type: 'ink', page, ...b, strokes: [points], stroke: '#111827', strokeWidth: 2 };
        }
        break;
    }
    if (!obj) return;
    insert([applyToolDefaults(obj, toolDefaults[t])], id);
    // Drawing and highlighting are usually repeated; other tools hand back to Select.
    if (t !== 'ink' && t !== 'highlight') setTool('select');
  }

  /**
   * Replace existing text: cover the original with the page colour and put an
   * editable text box on top in the same style. Paragraph boxes are just wide
   * enough for the original lines in the replacement font, so the line breaks
   * stay where they were until the text is edited.
   */
  function liftedObjects(run: TextRun, background: string, font?: LibraryFace, library?: string) {
    const measure = spacedMeasure(measureFor(run.font, run.bold, run.italic, font), run.letterSpacing);
    const widest = Math.max(...run.lines.map((l) => measure(l.text, run.size)));
    // Justified lines are stretched to the box, so the box keeps the original column width.
    const inner =
      run.align === 'justify'
        ? Math.max(widest, run.w)
        : (run.lines.length > 1 ? widest : Math.max(widest, run.w)) + 1;
    let w = inner + TEXT_PADDING * 2;
    const x =
      run.align === 'center'
        ? run.x + run.w / 2 - w / 2
        : run.align === 'right'
          ? run.x + run.w + TEXT_PADDING - w
          : run.x - TEXT_PADDING;
    // A single left-aligned line grows along its line as you type (like a heading), up to the
    // page margin or the next text on the same line; paragraphs keep their width and re-wrap.
    if (run.lines.length === 1 && run.align === 'left' && pageSize) {
      const top = run.y;
      const bottom = run.y + run.h;
      const next = (pageRuns ?? [])
        .filter((r) => r !== run && r.x >= run.x + run.w && r.y < bottom && r.y + r.h > top)
        .map((r) => r.x - 6);
      const limit = Math.min(pageSize.w - 18, ...next);
      w = Math.max(w, limit - x);
    }
    const warnings = [
      font && library
        ? `Using the licensed ${library} library font${FONT_ALIASES[library] ? ` (${FONT_ALIASES[library]})` : ''}. The original PDF's embedded subset is not reused; check the result for version or metric differences.`
        : run.styleWarning,
      run.mixed ? 'This paragraph mixes styles; it is edited in its main style.' : undefined,
    ].filter(Boolean);
    const text: TextObject = {
      ...textObject({ x, y: 0, w, h: 0 }, run.text, {
        size: run.size,
        font: run.font,
        bold: run.bold,
        italic: run.italic,
        color: run.color,
        letterSpacing: run.letterSpacing,
        lineHeight: run.lineHeight,
        align: run.align,
        sourceFont: run.sourceFont,
        styleWarning: warnings.length ? warnings.join(' ') : undefined,
        embeddedFont: font,
        // The detected original style, carried with the replacement (see TextObject).
        weight: font?.weight,
        fill: run.fill,
        wordSpacing: run.wordSpacing,
        hScale: run.hScale,
        dir: run.dir,
        ...(run.alpha !== undefined && run.alpha < 1 ? { opacity: run.alpha } : {}),
      }),
      x,
      w,
      y: run.baseline - run.size * BASELINE - TEXT_PADDING,
    };
    const cover: EditorObject = {
      id: newId(),
      type: 'whiteout',
      page,
      x: run.x - 1,
      y: run.y - 1,
      w: run.w + 2,
      h: run.h + 2,
      color: background,
    };
    return { cover, text: normalize(text) as TextObject };
  }

  /** Library fonts that match a source font, including metric-compatible stand-ins (Calibri → Carlito). */
  function libraryMatch(sourceFont: string): string | undefined {
    const name = sourceFont
      .replace(/^[A-Z]{6}\+/, '')
      .replace(/[^a-z]/gi, '')
      .toLowerCase();
    const direct = FONT_LIBRARY.find((n) => name.startsWith(n.replaceAll(' ', '').toLowerCase()));
    if (direct) return direct;
    if (name.startsWith('calibri')) return 'Carlito';
    if (name.startsWith('cambria')) return 'Caladea';
    return undefined;
  }

  /** The library face closest to a run's weight; a bold run never gets a regular-only family's face. */
  async function matchedFace(name: string, run: TextRun): Promise<LibraryFace> {
    const weight = run.weight ?? (run.bold ? 700 : 400);
    const face = await libraryFont(name, weight, run.italic);
    if (weight >= 600 && face.weight < 600) throw new Error('This family has no bold face.');
    return face;
  }

  // Load matching library fonts as soon as a page's text is read, so a drag can use them at once.
  const fontCache = useRef(new Map<string, LibraryFace>());
  const fontKey = (name: string, run: TextRun) =>
    `${name}|${run.weight ?? (run.bold ? 700 : 400)}|${run.italic}`;
  useEffect(() => {
    for (const run of pageRuns ?? []) {
      const match = libraryMatch(run.sourceFont);
      const key = match && fontKey(match, run);
      if (!match || !key || fontCache.current.has(key)) continue;
      matchedFace(match, run)
        .then((font) => fontCache.current.set(key, font))
        .catch(() => {
          /* Keep the disclosed standard-font fallback. */
        });
    }
  }, [pageRuns]);

  const REPLACE_NOTICE =
    'Replacing text: the original is covered with the page colour and your text is placed on top. The original remains in the file — use Redact PDF to remove it.';

  /** Click on existing text: replace it and start typing. */
  async function onPickRun(run: TextRun, background = '#ffffff') {
    const match = libraryMatch(run.sourceFont);
    let font = match ? fontCache.current.get(fontKey(match, run)) : undefined;
    if (match && !font) font = await matchedFace(match, run).catch(() => undefined);
    const { cover, text } = liftedObjects(run, background, font, match);
    insert([cover, text], text.id, true);
    setTool('select');
    setNotice(REPLACE_NOTICE);
  }

  /** Drag on existing text: replace it as a preview; the move that follows commits both as one step. */
  function onLiftRun(run: TextRun, background: string): EditorObject {
    const match = libraryMatch(run.sourceFont);
    const font = match ? fontCache.current.get(fontKey(match, run)) : undefined;
    const { cover, text } = liftedObjects(run, background, font, match);
    history.preview((list) => [...list, cover, text]);
    setSelectedId(text.id);
    setEditingId(null);
    setNotice(REPLACE_NOTICE);
    return text;
  }

  function placeImage(
    img: { bytes: Uint8Array; mime: 'image/png' | 'image/jpeg'; width: number; height: number },
    role: 'image' | 'signature',
  ) {
    if (!pageSize) return;
    const targetW =
      role === 'signature' ? Math.min(180, pageSize.w * 0.4) : Math.min(pageSize.w * 0.5, img.width * 0.75);
    const w = Math.max(24, targetW);
    const h = (w * img.height) / Math.max(1, img.width);
    const el = viewport.current;
    // Centre of the visible part of the page.
    const cx = el
      ? Math.min(pageSize.w - w / 2, Math.max(w / 2, (el.scrollLeft + el.clientWidth / 2 - 16) / zoom))
      : pageSize.w / 2;
    const cy = el
      ? Math.min(pageSize.h - h / 2, Math.max(h / 2, (el.scrollTop + el.clientHeight / 2 - 16) / zoom))
      : pageSize.h / 2;
    const id = newId();
    insert(
      [
        {
          id,
          type: 'image',
          page,
          x: cx - w / 2,
          y: cy - h / 2,
          w,
          h,
          bytes: img.bytes,
          mime: img.mime,
          role,
          opacity: toolDefaults[role]?.opacity ?? 1,
          rotation: toolDefaults[role]?.rotation ?? 0,
        },
      ],
      id,
    );
    setTool('select');
  }

  async function onImageFiles(list: FileList | null) {
    const f = list?.[0];
    if (!f) return;
    try {
      const prepared = await prepareImage(f);
      const bmp = await createImageBitmap(new Blob([prepared.bytes as BlobPart], { type: prepared.type }));
      placeImage(
        { bytes: prepared.bytes, mime: prepared.type, width: bmp.width, height: bmp.height },
        'image',
      );
      bmp.close();
    } catch {
      setNotice('That image could not be read. Try a JPG or PNG.');
    }
  }

  function insertDate() {
    if (!pageSize) return;
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(new Date());
    const o = textObject({ x: pageSize.w / 2 - 80, y: pageSize.h / 2, w: 160, h: 0 }, date, { size: 12 });
    insert([o], o.id);
    setTool('select');
  }

  function chooseTool(id: ToolDef['id']) {
    setEditingId(null);
    if (id === 'redact') {
      void save('redact');
      return;
    }
    if (id !== 'date') {
      setTool(id);
      setSelectedId(null);
    }
    if (id === 'image') imageInput.current?.click();
    else if (id === 'signature') setSigOpen(true);
    else if (id === 'date') insertDate();
    else {
      setTool(id);
      if (id !== 'select') setSelectedId(null);
    }
  }

  // Keyboard shortcuts.
  useEffect(() => {
    if (!file) return;
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e.target)) return;
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'a' && viewport.current?.contains(e.target as Node)) {
        e.preventDefault();
        setSelectedIds(pageObjects.map((o) => o.id));
      } else if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) history.redo();
        else history.undo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        history.redo();
      } else if (mod && e.key.toLowerCase() === 'd' && selected) {
        e.preventDefault();
        duplicate();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        e.preventDefault();
        remove(selected.id);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
        setTool('select');
      } else if (selected && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        history.set((list) => list.map((o) => (selectedIds.includes(o.id) ? translate(o, dx, dy) : o)));
      } else if (e.key === 'Enter' && selected?.type === 'text') {
        e.preventDefault();
        setEditingId(selected.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [file, selected, selectedIds, pageObjects, history, duplicate, remove, setSelectedId]);

  async function save(destination?: 'redact' | 'continue') {
    if (!file) return;
    const result = await task.run(async (step, signal) => {
      const final = objects.filter((o) => !(o.type === 'text' && !o.text.trim()));
      if (!final.length && !destination) throw new UserFacingError('Add something to the document first.');
      for (const o of final) {
        if (o.type === 'link') {
          const err = linkError(o.target, pageCount);
          if (err) {
            setPage(o.page);
            setSelectedId(o.id);
            throw new UserFacingError(`A link on page ${o.page + 1} needs attention: ${err}`);
          }
        }
        if (o.type === 'text' && unsupportedChars(o.text, o.font, o.embeddedFont).length) {
          setPage(o.page);
          setSelectedId(o.id);
          throw new UserFacingError(
            `Text on page ${o.page + 1} contains characters the built-in PDF fonts can’t show yet.`,
          );
        }
      }
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step(`Applying ${pluralize(final.length, 'change')}…`);
      // Copy image bytes: worker transfers detach buffers, and we keep editing afterwards.
      const fontCopies = new Map<string, Uint8Array>();
      const payload = final.map((o) => {
        if (o.type === 'image') return { ...o, bytes: o.bytes.slice() };
        if (o.type === 'text' && o.embeddedFont) {
          const f = o.embeddedFont;
          if (!fontCopies.has(f.id)) fontCopies.set(f.id, f.bytes.slice());
          return { ...o, embeddedFont: { ...f, bytes: fontCopies.get(f.id)! } };
        }
        return o;
      });
      const out = final.length
        ? await runPdfTaskWithProgress('edit', [bytes, payload], (done, total) =>
            step(`Exporting PDF: ${done} / ${total} pages`),
          )
        : bytes;
      const checksum = await sha256Hex(out);
      const suffix = mode === 'sign' ? 'signed' : mode === 'annotate' ? 'annotated' : 'edited';
      const f = {
        name: outputName(`${baseName(file.file.name)}_${suffix}`, 'pdf'),
        blob: pdfBlob(out),
        detail: pluralize(pageCount, 'page'),
      };
      if (!destination && !signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum, snapshot: objects };
    });
    if (result) {
      const output = result.files[0];
      await commitActiveDocument(new File([output.blob], output.name, { type: 'application/pdf' }), slug);
      setSavedObjects(result.snapshot);
    }
    if (destination === 'redact' && result) {
      const output = result.files[0];
      handOffFiles('redact-pdf', [new File([output.blob], output.name, { type: 'application/pdf' })]);
      router.push('/redact-pdf');
    }
    return Boolean(result);
  }

  useDocumentChanges({
    dirty: Boolean(file) && objects !== savedObjects,
    save: async () => Boolean(await save('continue')),
    discard: () => history.reset(savedObjects),
  });

  function reset() {
    task.reset();
    clear();
    const empty: EditorObject[] = [];
    history.reset(empty);
    setSavedObjects(empty);
    setSelectedId(null);
    setEditingId(null);
    setSizes([]);
    setPage(0);
    setRunCache({ file: null, pages: NO_PAGES });
    setNotice(null);
  }

  if (!file) {
    return (
      <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
        <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <AddFilesZone variant="hero" accept={accept} multiple={false} onFiles={add} label="Choose a PDF" />
          {rejected && (
            <div className="mt-3">
              <ErrorNotice message={rejected} onDismiss={dismissRejected} />
            </div>
          )}
        </div>
      </div>
    );
  }

  const counts = objects.reduce<Record<number, number>>(
    (acc, o) => ({ ...acc, [o.page]: (acc[o.page] ?? 0) + 1 }),
    {},
  );
  const hint = ALL_TOOLS[tool]?.hint;

  return (
    <div className="mx-auto flex w-full flex-col gap-3 px-4 py-4 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-surface-container-lowest p-1 shadow-sm">
          <button
            type="button"
            onClick={history.undo}
            disabled={!history.canUndo}
            aria-label="Undo"
            title="Undo (Ctrl+Z)"
            className="rounded-lg p-2 hover:bg-surface-container-high disabled:opacity-40"
          >
            <SvgIcon d={ic_undo} size={18} />
          </button>
          <button
            type="button"
            onClick={history.redo}
            disabled={!history.canRedo}
            aria-label="Redo"
            title="Redo (Ctrl+Shift+Z)"
            className="rounded-lg p-2 hover:bg-surface-container-high disabled:opacity-40"
          >
            <SvgIcon d={ic_redo} size={18} />
          </button>
          <span className="mx-1 h-5 w-px bg-surface-container-high" aria-hidden="true" />
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => ZOOMS.filter((x) => x < z - 0.01).at(-1) ?? z)}
            className="rounded-lg p-2 hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_zoom_out} size={18} />
          </button>
          <span className="w-12 text-center text-label-md tabular-nums" aria-live="polite">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => ZOOMS.find((x) => x > z + 0.01) ?? z)}
            className="rounded-lg p-2 hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_zoom_in} size={18} />
          </button>
          <button
            type="button"
            aria-label="Fit width"
            title="Fit width"
            onClick={fitWidth}
            className="rounded-lg p-2 hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_fit_width} size={18} />
          </button>
        </div>
        <button
          type="button"
          onClick={() => void save()}
          disabled={task.running || problem !== null || !pageSize}
          className="flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2.5 text-title-sm text-on-primary shadow-md hover:bg-primary disabled:opacity-50"
        >
          <SvgIcon d={ic_save} size={18} />
          Save &amp; Download
        </button>
      </div>

      {problem ? (
        <ErrorNotice message={problem} />
      ) : (
        <>
          <ToolStrip>
            {toolIds.map((id) => {
              const t = ALL_TOOLS[id];
              const active = tool === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  title={t.hint}
                  disabled={task.running}
                  onClick={() => chooseTool(id)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-label-md whitespace-nowrap transition-colors',
                    active
                      ? 'bg-primary-fixed text-primary'
                      : 'text-on-surface hover:bg-surface-container-high',
                    (id === 'whiteout' || id === 'signature') && !active && 'text-on-surface',
                  )}
                >
                  <SvgIcon d={t.icon} size={18} />
                  {t.label}
                </button>
              );
            })}
            <input
              ref={imageInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                void onImageFiles(e.currentTarget.files);
                e.currentTarget.value = '';
              }}
            />
          </ToolStrip>

          {notice && (
            // A floating toast: appearing mid-drag must not shift the page under the pointer.
            <div
              role="status"
              className="fixed bottom-4 left-1/2 z-40 flex w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 items-start justify-between gap-2 rounded-xl border border-hairline bg-secondary-fixed p-3 text-body-sm text-on-secondary-fixed shadow-lg"
            >
              <span className="flex items-start gap-2">
                <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-secondary" />
                {notice}
              </span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss"
                className="rounded p-0.5 hover:bg-secondary-fixed"
              >
                <SvgIcon d={ic_close} size={16} />
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[92px_minmax(0,1fr)_244px] xl:grid-cols-[108px_minmax(0,1fr)_252px]">
            <aside className="hidden flex-col gap-2 lg:flex" aria-label="Pages">
              <StudioPanel title={`Pages (${pageCount})`}>
                <VirtualPages
                  file={file.file}
                  count={pageCount}
                  page={page}
                  counts={counts}
                  onPage={(i) => {
                    setPage(i);
                    setSelectedId(null);
                    setEditingId(null);
                  }}
                />
              </StudioPanel>
            </aside>

            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-label-sm text-on-surface-variant">
                <span>{hint}</span>
                <button
                  type="button"
                  className="text-primary"
                  onClick={() => {
                    setSelectedIds(pageObjects.map((o) => o.id));
                    viewport.current?.querySelector<SVGSVGElement>('svg[role="application"]')?.focus();
                  }}
                >
                  Select All
                </button>
                {selectedIds.length > 1 && (
                  <span>
                    {selectedIds.length} selected{' '}
                    <button type="button" className="ml-2 text-primary" onClick={duplicate}>
                      Duplicate
                    </button>
                    <button type="button" className="ml-2 text-error" onClick={() => remove(selectedId!)}>
                      Delete
                    </button>
                  </span>
                )}
                <span className="flex items-center gap-1 lg:hidden">
                  <button
                    type="button"
                    disabled={page === 0}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded px-2 py-1 font-semibold text-primary disabled:opacity-40"
                  >
                    ‹ Prev
                  </button>
                  Page {page + 1} of {pageCount}
                  <button
                    type="button"
                    disabled={page >= pageCount - 1}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded px-2 py-1 font-semibold text-primary disabled:opacity-40"
                  >
                    Next ›
                  </button>
                </span>
              </div>
              <div
                ref={viewport}
                className="max-h-[calc(100dvh-180px)] overflow-auto rounded-xl bg-surface-container-high/60 p-4"
              >
                {pageSize ? (
                  <div className="mx-auto w-fit">
                    <PageStage
                      file={file.file}
                      pageIndex={page}
                      pageSize={pageSize}
                      zoom={zoom}
                      objects={pageObjects}
                      selectedId={selectedId}
                      selectedIds={selectedIds}
                      onMultiPreview={(next) =>
                        history.preview((list) => list.map((o) => next.find((n) => n.id === o.id) ?? o))
                      }
                      editingId={editingId}
                      tool={tool}
                      textRuns={pageRuns ?? []}
                      onSelect={selectObject}
                      onPreview={(o) => update(o, true)}
                      onCommit={history.commit}
                      onCancel={history.cancel}
                      toolDefaults={toolDefaults[tool]}
                      onCreate={onCreate}
                      onStartEdit={setEditingId}
                      onEditText={(id, text) => {
                        const o = objects.find((x) => x.id === id);
                        if (o?.type === 'text') update({ ...o, text }, true);
                      }}
                      onStopEdit={() => {
                        history.commit();
                        const o = objects.find((x) => x.id === editingId);
                        if (o?.type === 'text' && !o.text.trim()) remove(o.id);
                        setEditingId(null);
                      }}
                      onPickRun={onPickRun}
                      onLiftRun={onLiftRun}
                    />
                  </div>
                ) : (
                  <ProcessingNotice step="Opening pages…" />
                )}
              </div>
            </div>

            <aside
              className="flex min-w-0 flex-col gap-3 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-100px)] lg:overflow-y-auto"
              aria-label="Inspector"
            >
              <StudioPanel title="Inspector" icon={ic_tune}>
                {selectedIds.length > 1 ? (
                  <div className="space-y-2 text-label-md">
                    <p>
                      {selectedIds.length} objects selected. Drag any selected object to move them together.
                    </p>
                    <button type="button" className="block text-primary" onClick={duplicate}>
                      Duplicate selected objects
                    </button>
                    <button type="button" className="block text-error" onClick={() => remove(selectedId!)}>
                      Delete selected objects
                    </button>
                    {(['left', 'center', 'top', 'distribute'] as const).map((alignment) => (
                      <button
                        key={alignment}
                        type="button"
                        className="mr-2 rounded bg-surface-container-low px-2 py-1"
                        disabled={alignment === 'distribute' && selectedIds.length < 3}
                        onClick={() => {
                          const items = objects
                            .filter((o) => selectedIds.includes(o.id))
                            .sort((a, b) => objectBox(a).x - objectBox(b).x);
                          const boxes = items.map(objectBox),
                            minX = Math.min(...boxes.map((b) => b.x)),
                            maxX = Math.max(...boxes.map((b) => b.x + b.w)),
                            minY = Math.min(...boxes.map((b) => b.y));
                          const gap =
                            (maxX - minX - boxes.reduce((sum, b) => sum + b.w, 0)) /
                            Math.max(1, items.length - 1);
                          let x = minX;
                          const moved = items.map((o) => {
                            const b = objectBox(o);
                            const target =
                              alignment === 'left'
                                ? minX
                                : alignment === 'center'
                                  ? (minX + maxX - b.w) / 2
                                  : x;
                            x += b.w + gap;
                            return translate(
                              o,
                              alignment === 'top' ? 0 : target - b.x,
                              alignment === 'top' ? minY - b.y : 0,
                            );
                          });
                          history.set((list) => list.map((o) => moved.find((m) => m.id === o.id) ?? o));
                        }}
                      >
                        {alignment === 'distribute' ? 'Distribute horizontally' : `Align ${alignment}`}
                      </button>
                    ))}
                  </div>
                ) : (selected ?? toolDefaults[tool]) ? (
                  <Inspector
                    // A new object gets fresh fields: a draft typed for one object never lands on another.
                    key={selected ? selected.id : `defaults:${tool}`}
                    o={(selected ?? toolDefaults[tool])!}
                    defaults={!selected}
                    pageCount={pageCount}
                    documentColors={palette}
                    onChange={(o, mergeKey) =>
                      selected
                        ? update(o, false, mergeKey)
                        : setToolDefaults((previous) => ({ ...previous, [tool]: o }))
                    }
                    onDelete={() => selected && remove(selected.id)}
                    onDuplicate={duplicate}
                    onLayer={layer}
                  />
                ) : (
                  <div className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
                    <p>
                      {tool === 'edit-text'
                        ? 'Click an existing text run. Replacement covers the original; embedded fonts and complex text styles may require a fallback.'
                        : 'Choose a tool for its defaults, or select an object to edit it.'}
                    </p>
                    <p>
                      {pluralize(objects.length, 'change')} on {pluralize(Object.keys(counts).length, 'page')}
                      . Shortcuts: Del delete · Ctrl+Z undo · Ctrl+D duplicate · arrows nudge · Enter edit
                      text.
                    </p>
                  </div>
                )}
              </StudioPanel>
              <StudioPanel title="Export">
                {task.state.status === 'running' && (
                  <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
                )}
                {task.state.status === 'error' && (
                  <ErrorNotice message={task.state.message} onDismiss={task.reset} />
                )}
                {task.state.status === 'done' && task.state.result.snapshot === objects ? (
                  <ResultCard
                    files={task.state.result.files}
                    checksum={task.state.result.checksum}
                    onDownload={(f) => downloadBlob(f.blob, f.name)}
                    onReset={task.reset}
                  />
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    Your changes are drawn onto the original pages; everything else in the PDF is kept. Edits
                    happen on this device.
                  </p>
                )}
              </StudioPanel>
            </aside>
          </div>
        </>
      )}

      <SignatureDialog
        open={sigOpen}
        onClose={() => setSigOpen(false)}
        onPick={(sig: SignatureImage) => placeImage(sig, 'signature')}
      />
    </div>
  );
}
