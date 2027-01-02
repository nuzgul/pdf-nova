'use client';

import { useRouter } from 'next/navigation';
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  ic_add_comment,
  ic_shield,
  ic_arrow_right_alt,
  ic_border_color,
  ic_check_box_outline_blank,
  ic_check_circle,
  ic_circle,
  ic_download,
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
  ic_keep,
  ic_near_me,
  ic_pending,
  ic_more_vert,
  ic_save,
  ic_signature,
  ic_tune,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import Link from '@/i18n/Link';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { VirtualPages } from './VirtualPages';
import { WorkspaceSkeleton } from '@/features/tools/components/WorkspaceSkeleton';
import { fileProblem } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { intlLocale, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/editor';
import enErrors from '@/i18n/messages/en/workspaces/errors';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import {
  commitActiveDocument,
  getActiveDocument,
  getDraft,
  saveDraft,
  useActiveDocument,
  useDocumentChanges,
} from '@/lib/files/document-session';
import { hasHandedOffFiles } from '@/lib/files/handoff';
import { handOffFiles } from '@/lib/files/handoff';
import { prepareImage } from '@/lib/files/images';
import { fileBytes, isSignedPdf, runPdfTaskWithProgress } from '@/lib/pdf/client';
import {
  objectBox,
  inkBounds,
  linkError,
  type Box,
  type EditorObject,
  type EmbeddedFont,
  type ImageObject,
  type RemovalTarget,
  type TextObject,
  type WhiteoutObject,
} from '@/lib/pdf/editor-model';
import { closePdf, openPdf } from '@/lib/pdf/render';
import { verifyTextExport } from './verify-export';
import type { PageImage } from '@/lib/pdf/page-images';
import type { PageShape } from '@/lib/pdf/page-shapes';
import { isPageShape, liftShape, shapeChanges } from '@/lib/pdf/shape-objects';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';
import { typedText } from '@/lib/pdf/local-edit';
import { localLayoutOf, unsupportedChars } from './fonts';
import { libraryFont, uploadedFonts } from './font-library';
import { resolveFont, type FontChoice } from './font-resolver';
import { liftRun, sourceChoices, normalizeObject as normalize, patchObject } from './lift';
import { keptPictureReason, keptReason, type EditorMessages } from './messages';
import {
  pagePictureAt,
  pagePictures,
  pagePicturesIn,
  pagePlate,
  pageShapeList,
  pageWithout,
  picturePixels,
  pictureZones,
} from './page-pictures';
import { ToolStrip } from './ToolStrip';
import { initialToolDefaults, applyToolDefaults } from './tool-defaults';
import { Inspector } from './Inspector';
import { PageStage, translate, type Tool } from './PageStage';
import { EditorBar, HelpButton, HelpText, MENU_ITEM, Popover, ViewControls } from './EditorBar';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { fitZooms, useWorkspaceLayout } from './useWorkspaceLayout';
import { flattenScans, ocrLanguages, scanArea, scanPictureAt, scanText } from './scan-text';
import { SignatureDialog, type SignatureImage } from './SignatureDialog';
import { FreeLimitDialog } from './FreeLimitDialog';
import { claimEditDownload, useEditQuota } from './free-quota';
import { reportLimit } from '@/features/analytics/beacon';
import {
  documentPalette,
  loadDocumentFonts,
  pageText,
  releaseScans,
  rememberRuns,
  type PageKind,
  type RunCache,
  type TextRun,
} from './text-runs';
import { backgroundUnder } from './background';
import { keyBelongsToControl } from './keys';
import { itemsIn, samePicked, stillPicked, type Picked } from './selection';
import { sameValue, useHistory } from './useHistory';

type Mode = 'edit' | 'annotate' | 'sign';

const RUN_PAGES = 8;
const NO_PAGES = new Map<number, TextRun[]>();

interface ToolDef {
  id: Tool | 'image' | 'signature' | 'date' | 'redact';
  /** Key of the tool's label and hint in the editor strings (`tools`). */
  key: keyof EditorMessages['tools'];
  icon: string;
}

const ALL_TOOLS: Record<ToolDef['id'], ToolDef> = {
  select: { id: 'select', key: 'select', icon: ic_near_me },
  'edit-text': { id: 'edit-text', key: 'editText', icon: ic_edit_note },
  text: { id: 'text', key: 'text', icon: ic_format_color_text },
  highlight: { id: 'highlight', key: 'highlight', icon: ic_ink_highlighter },
  note: { id: 'note', key: 'note', icon: ic_add_comment },
  ink: { id: 'ink', key: 'ink', icon: ic_draw },
  rect: { id: 'rect', key: 'rect', icon: ic_check_box_outline_blank },
  ellipse: { id: 'ellipse', key: 'ellipse', icon: ic_circle },
  line: { id: 'line', key: 'line', icon: ic_horizontal_rule },
  arrow: { id: 'arrow', key: 'arrow', icon: ic_arrow_right_alt },
  image: { id: 'image', key: 'image', icon: ic_image },
  whiteout: { id: 'whiteout', key: 'whiteout', icon: ic_border_color },
  link: { id: 'link', key: 'link', icon: ic_link },
  signature: { id: 'signature', key: 'signature', icon: ic_signature },
  redact: { id: 'redact', key: 'redact', icon: ic_shield },
  date: { id: 'date', key: 'date', icon: ic_event },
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

/** Alignment buttons of the multi-selection panel: the key of their label in `inspector.multi`. */
const ALIGN_LABEL = {
  left: 'alignLeft',
  center: 'alignCenter',
  top: 'alignTop',
  distribute: 'distribute',
} as const;

const SLUG_MODE: Record<string, { mode: Mode; start: Tool }> = {
  'edit-pdf': { mode: 'edit', start: 'edit-text' },
  'pdf-editor': { mode: 'edit', start: 'select' },
  'annotate-pdf': { mode: 'annotate', start: 'highlight' },
  'sign-pdf': { mode: 'sign', start: 'select' },
};

const ZOOMS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
let idSeq = 0;
const newId = () => `o${Date.now().toString(36)}${(idSeq++).toString(36)}`;

const faceKey = (c: FontChoice) => (c.source === 'library' ? `${c.family}|${c.weight}|${c.italic}` : '');
const loadFace = async (c: FontChoice) =>
  c.source === 'upload'
    ? c.upload
    : c.source === 'library'
      ? libraryFont(c.family!, c.weight, c.italic)
      : undefined;
/** Load a library face into the page's cache once. */
function preloadFace(cache: Map<string, EmbeddedFont>, choice: FontChoice) {
  const key = faceKey(choice);
  if (!key || cache.has(key)) return;
  return loadFace(choice)
    .then((face) => {
      if (face) cache.set(key, face);
    })
    .catch(() => {
      /* The run then falls back to a standard PDF font, and its status says so. */
    });
}

/** An image of the page as the pair of objects that takes it off the page. Null when it cannot be shown alone. */
async function pagePicturePair(
  source: File,
  page: number,
  found: PageImage,
): Promise<{ cover: WhiteoutObject; image: ImageObject } | null> {
  const bytes = await picturePixels(source, page, found.index);
  if (!bytes) return null;
  const place = { page, ...found.frame, ...(found.rotation ? { rotation: found.rotation } : {}) };
  const cover = newId();
  return {
    cover: { id: cover, type: 'whiteout', ...place, color: '#ffffff', pdfImage: { index: found.index } },
    image: {
      id: newId(),
      type: 'image',
      ...place,
      bytes,
      mime: 'image/png',
      coverId: cover,
      pdfImage: { index: found.index, frame: found.frame, rotation: found.rotation },
    },
  };
}

/**
 * PDF editor — Stitch "Desktop PDF Editor Workspace". Adds text, images,
 * shapes, drawings, highlights, comments, links, whiteout and signatures on top
 * of the existing pages, all on this device. Existing text is edited a
 * paragraph at a time and can be dragged to a new place: on save the original
 * glyphs are removed from the page content where that is safe (remove-text.ts),
 * else covered in the page colour and kept underneath (the UI says which).
 */
export default function EditorWorkspace({ slug, accept }: WorkspaceProps) {
  const router = useRouter();
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('editor', en);
  const errors = useWorkspaceMessages('errors', enErrors);
  const { mode, start } = SLUG_MODE[slug] ?? SLUG_MODE['pdf-editor'];
  const toolIds = MODE_TOOLS[mode];
  // Free plan: a few downloads of new edits a day in Edit mode (plans.ts dailyEditExports); signing and annotating
  // stay unlimited. limitHit = the limit shown in the upgrade dialog, null when it is closed.
  const [quota, setQuota] = useEditQuota(mode === 'edit');
  const [limitHit, setLimitHit] = useState<number | null>(null);
  async function mayDownload(): Promise<boolean> {
    if (mode !== 'edit') return true;
    const claim = await claimEditDownload();
    setQuota({ used: claim.used, limit: claim.limit });
    if (claim.allowed) return true;
    reportLimit(slug, { code: 'UPGRADE_REQUIRED' });
    setLimitHit(claim.limit);
    return false;
  }
  // A picture (a photo of a page, a scan saved as JPG or PNG) opens as a one-page PDF and is edited like one.
  const { files, add, clear, rejected, preparing, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
    imagesAsPdf: true,
  });
  const file = files[0];
  const problem = fileProblem(file, m.workspace.sourceFile);
  const pageCount = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;

  const [sizes, setSizes] = useState<{ w: number; h: number }[]>([]);
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tool, setTool] = useState<Tool>(start);
  const [toolDefaults, setToolDefaults] = useState(initialToolDefaults);
  // Unsaved work kept for this document (document-session.ts DocumentDraft) is back after a reload: useWorkFiles
  // reopens the file it was made on. A file handed in from elsewhere starts empty.
  const [draft] = useState(() => (hasHandedOffFiles(slug) ? null : getDraft()));
  const history = useHistory<EditorObject[]>((draft?.objects as EditorObject[] | undefined) ?? []);
  const objects = history.value;
  const [savedObjects, setSavedObjects] = useState<EditorObject[]>(
    (draft?.saved as EditorObject[] | undefined) ?? objects,
  );
  const { document: activeDocument } = useActiveDocument();
  /** The saved revision (document-session.ts) last downloaded here: Download does not repeat it by accident. */
  const [downloaded, setDownloaded] = useState<number | null>(null);
  const [offerAgain, setOfferAgain] = useState(false);
  const [selection, setSelectedIds] = useState<string[]>([]);
  /** Without what an undo took away. */
  const selectedIds = useMemo(
    () => selection.filter((id) => objects.some((o) => o.id === id)),
    [selection, objects],
  );
  const selectedId = selectedIds[0] ?? null;
  /** Texts and pictures of the page selected but still on it (selection.ts): taken off it by the first change. */
  const [pickedItems, setPicked] = useState<Picked[]>([]);
  const picked = useMemo(() => stillPicked(pickedItems, objects), [pickedItems, objects]);
  const selectedCount = selectedIds.length + picked.length;
  const pageCanvas = useRef<HTMLCanvasElement>(null);
  const setSelectedId = useCallback((id: string | null) => {
    setSelectedIds(id ? [id] : []);
    setPicked((items) => (items.length ? [] : items));
  }, []);
  function selectObject(id: string | null, additive = false) {
    if (id && additive) return addToSelection([id], [], true);
    if (id) picking.current++;
    if (opened && id !== opened.text.id) dropOpened();
    // A new, empty box left open while it was styled (PageStage) ends, and goes, when another object is picked.
    if (id && editingId && id !== editingId && editingObject?.type === 'text' && !editingObject.text)
      finishEditing();
    if (!id || !selectedIds.includes(id)) setSelectedId(id);
  }
  const [editingId, setEditingId] = useState<string | null>(null);
  /**
   * A paragraph opened from the page (onPickRun) as it was then, and its cover. While it is unchanged it is a
   * preview, not an edit: not saved, not unsaved work. It stays selected for the Inspector (Escape, or focus
   * moving there) and is put back when the work moves elsewhere (dropOpened).
   */
  const [opened, setOpened] = useState<{ text: EditorObject; coverId: string; run?: TextRun } | null>(null);
  const openedNow = opened ? objects.find((o) => o.id === opened.text.id) : undefined;
  const pristine = !!openedNow && sameValue(openedNow, opened?.text);
  const pair = pristine ? [opened?.text.id, opened?.coverId] : null;
  /** The objects as they stand for saving: an opened paragraph left unchanged is not a change. */
  const current = useMemo(
    () => (pair ? objects.filter((o) => !pair.includes(o.id)) : objects),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the pair's ids, not the new array each render
    [objects, pair?.[0], pair?.[1]],
  );
  const editingObject = editingId ? objects.find((o) => o.id === editingId) : undefined;
  const [runCache, setRunCache] = useState<RunCache>({ file: null, pages: NO_PAGES });
  const cachedPages = file && runCache.file === file.file ? runCache.pages : NO_PAGES;
  const pageRuns = cachedPages.get(page);
  const palette = useMemo(() => documentPalette(cachedPages.values()), [cachedPages]);
  // The document's font resources for the font picker, read once, when a text object's Inspector is showing.
  const [docFonts, setDocFonts] = useState<{ file: Blob; fonts: DocumentFont[] } | null>(null);
  const [sigOpen, setSigOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // What Copy took: pasted on any page of this document, forgotten when the document is closed.
  const [clip, setClip] = useState<{ objects: EditorObject[]; page: number; pastes: number } | null>(null);
  // Tailwind's max-sm: the page, the zoom and focus mode are then in the tools' second line (one-line bar).
  // Where the document bar has no room for the page and zoom controls: under 1024 px, and on touch tablets
  // under 1280 px.
  const compact = useMediaQuery('(width < 64rem), (width < 80rem) and (pointer: coarse)');
  /** The open file carries a digital signature, which any saved change invalidates. */
  const [signed, setSigned] = useState<{ file: Blob; signed: boolean } | null>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  /** "Replace with a picture": the file dialog, and the object (a picture, or a cleared area) it is for. */
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);
  /** What each page read so far is (a scan, real text…), for the tools that work on a scan's pixels. */
  const kinds = useRef<{ file: Blob | null; pages: Map<number, PageKind> }>({ file: null, pages: new Map() });
  /** Bumped by whatever the user does next: a picture still being looked for on the page is then left alone. */
  const picking = useRef(0);
  const pageNow = useRef(0);
  /** Pages with real text whose pictures were read for text of their own (readPictureText). */
  const picturesRead = useRef<{ file: Blob | null; pages: Set<number> }>({ file: null, pages: new Set() });
  const viewport = useRef<HTMLDivElement>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string; snapshot: EditorObject[] }>();

  const pageSize = sizes[page];
  useEffect(() => {
    pageNow.current = page;
  }, [page]);
  const pageObjects = useMemo(() => objects.filter((o) => o.page === page), [objects, page]);
  // Images of the page taken off it (WhiteoutObject.pdfImage) are not the page's to draw any more: it is drawn
  // from a one-page copy without them (page-pictures.ts), so a picture moved away leaves nothing behind.
  const liftedKey = useMemo(
    () =>
      pageObjects
        .flatMap((o) => (o.type === 'whiteout' && o.pdfImage ? [o.pdfImage.index] : []))
        .sort((a, b) => a - b)
        .join(','),
    [pageObjects],
  );
  // Shapes of the page changed or deleted (ShapeObject.pdfShape): the page is drawn from a copy with those changes
  // made in its content, as the saved file will have them, so a moved band is still under its text.
  const shapeKey = useMemo(() => {
    const { changes } = shapeChanges(pageObjects);
    return changes.length ? JSON.stringify(changes) : '';
  }, [pageObjects]);
  const baseKey = liftedKey || shapeKey ? `${liftedKey}|${shapeKey}` : '';
  const [without, setWithout] = useState<{ file: Blob; page: number; key: string; blob: Blob } | null>(null);
  const baseSource = file?.status === 'ready' ? file.file : null;
  useEffect(() => {
    if (!baseSource || !baseKey) return;
    let cancelled = false;
    // A shape being dragged changes on every frame: the page is made again once it rests.
    const timer = window.setTimeout(
      () =>
        void pageWithout(
          baseSource,
          page,
          liftedKey ? liftedKey.split(',').map(Number) : [],
          shapeKey ? JSON.parse(shapeKey) : [],
        ).then((blob) => {
          if (cancelled) return;
          if (blob) setWithout({ file: baseSource, page, key: baseKey, blob });
          else if (shapeKey) setNotice(t.notices.shapeKept);
        }),
      shapeKey ? 90 : 0,
    );
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the notice text does not start the work again
  }, [baseSource, page, liftedKey, shapeKey, baseKey]);
  useEffect(
    () => () => {
      if (without) void closePdf(without.blob);
    },
    [without],
  );
  // The last copy made of this page stays on screen until the next one is ready (no flash of the untouched page).
  const pageBase = useMemo(
    () =>
      baseKey && without && without.file === baseSource && without.page === page
        ? { file: without.blob, pageIndex: 0 }
        : null,
    [baseKey, without, baseSource, page],
  );
  const baseStale = !!shapeKey && !(pageBase && without?.key === baseKey);
  // The page's own shapes (page-shapes.ts), for Select & Move in Edit PDF: the ones not taken up yet.
  const [shapeList, setShapeList] = useState<{ file: Blob; page: number; shapes: PageShape[] } | null>(null);
  useEffect(() => {
    if (!baseSource || mode !== 'edit') return;
    let cancelled = false;
    void pageShapeList(baseSource, page).then((shapes) => {
      if (!cancelled) setShapeList({ file: baseSource, page, shapes });
    });
    return () => {
      cancelled = true;
    };
  }, [baseSource, page, mode]);
  const freeShapes = useMemo(() => {
    if (!shapeList || shapeList.file !== baseSource || shapeList.page !== page) return [];
    const taken = new Set(
      pageObjects.flatMap((o) => (o.type === 'whiteout' && o.pdfShape ? [o.pdfShape.index] : [])),
    );
    return shapeList.shapes.filter((shape) => !taken.has(shape.index));
  }, [shapeList, baseSource, page, pageObjects]);
  // Texts whose original glyphs leave the page when it is saved: under their edits the page shows what the saved
  // file shows there, its own background without them (the plate, page-pictures.ts), not a flat colour.
  const plateSpec = useMemo(
    () =>
      JSON.stringify(
        pageObjects.flatMap((o) =>
          o.type === 'text' && o.coverId && o.removal?.method === 'content' && o.removal.target
            ? [[o.coverId, o.removal.target]]
            : // A deleted text's cover, left alone: its glyphs leave the page too (edit.ts).
              o.type === 'whiteout' &&
                o.removal?.method === 'content' &&
                o.removal.target &&
                !pageObjects.some((x) => x.type === 'text' && x.coverId === o.id)
              ? [[o.id, o.removal.target]]
              : [],
        ),
      ),
    [pageObjects],
  );
  const [plate, setPlate] = useState<{
    file: Blob;
    page: number;
    pictures: string;
    blob: Blob;
    covers: string[];
  } | null>(null);
  useEffect(() => {
    const spec = JSON.parse(plateSpec) as [string, RemovalTarget][];
    if (!baseSource || !spec.length) return;
    let cancelled = false;
    void pagePlate(
      baseSource,
      page,
      liftedKey ? liftedKey.split(',').map(Number) : [],
      shapeKey ? JSON.parse(shapeKey) : [],
      spec.map(([, target]) => target),
    ).then((made) => {
      if (cancelled || !made) return;
      const covers = spec.filter((_, i) => made.removed[i]).map(([id]) => id);
      setPlate({ file: baseSource, page, pictures: baseKey, blob: made.blob, covers });
    });
    return () => {
      cancelled = true;
    };
  }, [baseSource, page, liftedKey, shapeKey, baseKey, plateSpec]);
  useEffect(
    () => () => {
      if (plate) void closePdf(plate.blob);
    },
    [plate],
  );
  // An older plate still holds for the texts it was made without, until the next one is ready.
  const pagePlateNow = useMemo(() => {
    if (!plate || plate.file !== baseSource || plate.page !== page || plate.pictures !== baseKey) return null;
    const wanted = new Set((JSON.parse(plateSpec) as [string, RemovalTarget][]).map(([id]) => id));
    return { file: plate.blob, covers: plate.covers.filter((id) => wanted.has(id)) };
  }, [plate, baseSource, page, baseKey, plateSpec]);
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

  /** The zoom a document opens at, and "Reset zoom" (useWorkspaceLayout.ts). */
  const fitInitial = useCallback(() => {
    const el = viewport.current;
    if (el && pageSize) setZoom(fitZooms(el, pageSize).initial);
  }, [pageSize]);

  // The first page at its opening zoom when a document opens.
  const fitted = useRef<File | null>(null);
  useEffect(() => {
    if (file && pageSize && fitted.current !== file.file) {
      fitted.current = file.file;
      fitInitial();
    }
  }, [file, pageSize, fitInitial]);

  // A signed PDF: say so as it opens (the export panel keeps saying it), since saving invalidates the signature.
  useEffect(() => {
    if (!file || file.status !== 'ready' || signed?.file === file.file) return;
    const source = file.file;
    let cancelled = false;
    fileBytes(source)
      .then((bytes) => {
        if (cancelled) return;
        const yes = isSignedPdf(bytes);
        setSigned({ file: source, signed: yes });
        if (yes) setNotice(t.export.signed);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [file, signed?.file, t.export.signed]);

  function rememberKind(source: Blob, p: number, kind: PageKind) {
    if (kinds.current.file !== source) kinds.current = { file: source, pages: new Map() };
    kinds.current.pages.set(p, kind);
  }
  // Existing text for the Edit Text tool: read per page on demand, the last RUN_PAGES pages used kept.
  const recentPages = useRef<number[]>([]);
  useEffect(() => {
    if ((tool !== 'edit-text' && tool !== 'select') || !file) return;
    recentPages.current = [...recentPages.current.filter((p) => p !== page), page].slice(-RUN_PAGES);
    if (pageRuns) return;
    const source = file.file;
    const store = (runs: TextRun[]) => {
      const recent = recentPages.current;
      // Read afresh: the lines of its pictures (readPictureText) are not in these runs.
      if (picturesRead.current.file === source) picturesRead.current.pages.delete(page);
      setRunCache((cache) => rememberRuns(cache, source, page, runs, recent));
    };
    let cancelled = false;
    pageText(source, page)
      .then(async ({ runs, kind }) => {
        rememberKind(source, page, kind);
        if (cancelled) return;
        // A scanned page (with or without a hidden OCR layer) is a picture: Edit Text reads its lines on this
        // device and offers them, said as what they are. Select & Move only uses lines already read.
        if (!runs.length && (kind === 'scan' || kind === 'ocr')) {
          if (tool !== 'edit-text') return;
          setNotice(t.notices.scanReading);
          let lines: TextRun[] | null = null;
          try {
            lines = await scanText(source, page, ocrLanguages(locale));
          } catch {
            lines = null;
          }
          if (cancelled) return;
          store(lines ?? []);
          setNotice(!lines ? t.notices.scanFailed : lines.length ? t.notices.scanRead : t.notices.scanNoText);
          return;
        }
        store(runs);
        // Nothing to edit as text: say what the page is (outlines, unreadable fonts), never offer something else
        // as its original text.
        if (!runs.length && tool === 'edit-text')
          setNotice(
            kind === 'outlines'
              ? t.notices.outlinedText
              : kind === 'unreadable'
                ? t.notices.unreadableText
                : t.notices.noEditableText,
          );
      })
      .catch(() => {
        if (cancelled) return;
        store([]);
        setNotice(t.notices.textUnreadable);
      });
    return () => {
      cancelled = true;
    };
  }, [tool, file, page, pageRuns, t.notices, locale]);

  /**
   * What a page is for the tools that work on a scan's pixels: `scan` a picture of a page (with or without a
   * hidden text layer); `typed` a scan with real text typed over it (a form filled in on a computer: a picture
   * covers the page and the page has text of its own); `native` anything else.
   */
  async function scanKind(source: Blob, p: number): Promise<'scan' | 'typed' | 'native'> {
    let kind = kinds.current.file === source ? kinds.current.pages.get(p) : undefined;
    if (!kind) {
      kind = (await pageText(source, p)).kind;
      rememberKind(source, p, kind);
    }
    if (kind === 'scan' || kind === 'ocr') return 'scan';
    if (kind !== 'text') return 'native';
    const pictures = await pagePictures(source, p).catch(() => []);
    return pictures.some((i) => i.where === 'page' && i.coverage >= 0.85) ? 'typed' : 'native';
  }

  const docSource = file?.status === 'ready' ? file.file : null;
  const textInspector = (selected ?? toolDefaults[tool])?.type === 'text';
  const fontsRead = docFonts?.file === docSource;
  useEffect(() => {
    if (!docSource || !textInspector || fontsRead) return;
    let cancelled = false;
    loadDocumentFonts(docSource).then((fonts) => {
      if (!cancelled) setDocFonts({ file: docSource, fonts });
    });
    return () => {
      cancelled = true;
    };
  }, [docSource, textInspector, fontsRead]);
  const documentFonts = docSource ? (fontsRead ? docFonts.fonts : null) : undefined;

  // The engine worker keeps a parsed copy of the document for text detection: free it with the file.
  const source = file?.file;
  useEffect(
    () => () => {
      if (source) releaseScans(source);
    },
    [source],
  );

  function update(next: EditorObject, preview = false, mergeKey?: string) {
    const n = normalize(next);
    const fn = (list: EditorObject[]) => list.map((o) => (o.id === n.id ? n : o));
    if (preview) return history.preview(fn);
    // The first change to an opened paragraph: opening it becomes its own step, so undo returns to it.
    if (pristine) history.commit();
    history.set(fn, mergeKey);
  }

  const insert = useCallback(
    (objs: EditorObject[], select?: string, edit = false) => {
      history.set((list) => [...list, ...objs.map(normalize)]);
      if (select) setSelectedId(select);
      setEditingId(edit && select ? select : null);
    },
    [history, setSelectedId],
  );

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

  /** A new text box styled in the Inspector: its style is the one the next new text box gets. */
  function rememberTextStyle(o: EditorObject) {
    if (o.type !== 'text' || o.source || o.coverId) return;
    setToolDefaults((previous) => ({
      ...previous,
      text:
        previous.text && applyToolDefaults(previous.text, { ...o, overflow: undefined, rotation: undefined }),
    }));
  }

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
        // A click makes a small box that widens as it is typed in (Expand); a dragged box keeps its width.
        const o = { ...textObject(clickOnly ? at(40, 20) : box, ''), id };
        const styled = applyToolDefaults(o, toolDefaults.text) as TextObject;
        insert([clickOnly ? { ...styled, overflow: 'expand' } : styled], id, true);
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
      case 'whiteout': {
        const cover = applyToolDefaults(
          { id, type: 'whiteout', page, ...(clickOnly ? at(160, 24) : box), color: '#ffffff' },
          toolDefaults.whiteout,
        ) as WhiteoutObject;
        // Shown at once as a plain cover; on a scan it then becomes an area whose paper is rebuilt (one step).
        history.preview((list) => [...list, cover]);
        setSelectedId(id);
        setEditingId(null);
        setTool('select');
        void coverArea(cover, clickOnly ? box : null);
        return;
      }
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
   * A cover just drawn (still a preview): on a scanned page it clears its area and the paper is rebuilt from the
   * scan around it (scan-erase.ts); a click (`point`) on a picture of the scan takes that picture's box. On any
   * other page it stays the plain cover it is.
   */
  async function coverArea(cover: WhiteoutObject, point: { x: number; y: number } | null) {
    const source = file?.file;
    let area: Awaited<ReturnType<typeof scanArea>> = null;
    try {
      if (source && (await scanKind(source, cover.page)) !== 'native') {
        const picture = point ? await scanPictureAt(source, cover.page, point, false) : null;
        area = picture ?? (await scanArea(source, cover.page, cover));
      }
    } catch {
      area = null;
    }
    if (!area) return history.commit();
    const { box, look } = area;
    history.set((list) =>
      list.map((o) =>
        o.id === cover.id && o.type === 'whiteout'
          ? { ...o, ...box, color: look.paper, scan: look, area: true }
          : o,
      ),
    );
    setNotice(t.notices.scanArea);
  }

  /**
   * Edit Text on a page with real text and a picture that shows text of its own (a scanned form filled in on a
   * computer, a letter with a scanned extract): a click in the picture reads it on the device. The engine reads
   * the whole page; only the lines lying in a picture and off the page's real text are kept, and offered like the
   * lines of a scan (changed words are drawn over the picture in its look). False when no picture is there.
   */
  async function readPictureText(source: File, p: number, point: { x: number; y: number }): Promise<boolean> {
    const zones = await pictureZones(source, p).catch(() => []);
    const within = (z: Box, x: number, y: number) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h;
    if (!zones.some((z) => within(z, point.x, point.y))) return false;
    if (picturesRead.current.file !== source) picturesRead.current = { file: source, pages: new Set() };
    if (picturesRead.current.pages.has(p)) return true;
    picturesRead.current.pages.add(p);
    setNotice(t.notices.pictureReading);
    let lines: TextRun[] | null = null;
    try {
      lines = await scanText(source, p, ocrLanguages(locale));
    } catch {
      lines = null;
    }
    const inPicture = (lines ?? []).filter((l) => zones.some((z) => within(z, l.x + l.w / 2, l.y + l.h / 2)));

    const recent = recentPages.current;
    setRunCache((cache) => {
      const have = (cache.file === source && cache.pages.get(p)) || [];
      const shared = (a: Box, b: Box) =>
        Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
        Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      // The engine reads the page's real text too: those lines are the page's own, never offered twice.
      const fresh = inPicture.filter((l) => !have.some((r) => shared(r, l) > 0.3 * l.w * l.h));

      return rememberRuns(cache, source, p, [...have, ...fresh], recent);
    });
    if (p === pageNow.current)
      setNotice(
        !lines ? t.notices.scanFailed : inPicture.length ? t.notices.pictureRead : t.notices.pictureNoText,
      );

    return true;
  }

  /**
   * A click on the page itself in Select & Move or Edit Text: on a scan, a picture (a photo, a logo, a stamp)
   * under it is taken off the page as a picture object over its cleared area. Like an opened paragraph it is a
   * preview until it is moved, resized, replaced or deleted.
   */
  async function onPickPicture(point: { x: number; y: number }, additive = false) {
    const source = file?.file;
    if (!source || file.status !== 'ready') return;
    const token = ++picking.current;
    const p = page;
    const ids = { cover: newId(), image: newId() };
    let pair: { cover: WhiteoutObject; image: ImageObject; notice: string } | null = null;
    try {
      const kind = await scanKind(source, p);
      // On a scan with text typed over it, Edit Text reads the scan's own text; the other tools see its pictures.
      if (kind === 'scan' || (kind === 'typed' && tool !== 'edit-text')) {
        const picture = await scanPictureAt(source, p, point, true);
        if (picture?.bytes)
          pair = {
            cover: {
              id: ids.cover,
              type: 'whiteout',
              page: p,
              ...picture.box,
              color: picture.look.paper,
              scan: picture.look,
              area: true,
            },
            image: {
              id: ids.image,
              type: 'image',
              page: p,
              ...picture.box,
              bytes: picture.bytes,
              mime: 'image/png',
              coverId: ids.cover,
            },
            notice: t.notices.scanPicture,
          };
      } else if (tool === 'edit-text') {
        // Edit Text is about text: a picture of a page with real text is read for the text it shows.
        await readPictureText(source, p, point);
      } else {
        // A page with real content: one of its own images (page-pictures.ts), shown as pdf.js draws it.
        const found = await pagePictureAt(source, p, point);
        const own = found && (await pagePicturePair(source, p, found));
        if (own) pair = { ...own, notice: t.notices.pagePicture };
      }
    } catch {
      pair = null;
    }
    if (!pair || token !== picking.current || p !== pageNow.current) return;
    const { cover, image } = pair;
    if (additive) return addToSelection([], [{ cover, image }], true);
    // A picture taken from the page stays under everything added on it (text typed over a scan or an image).
    history.preview((list) => [cover, image, ...list]);
    setOpened({ text: image, coverId: cover.id });
    setSelectedId(image.id);
    setNotice(pair.notice);
  }

  /**
   * A click on a shape of the page (a band, a box, a rule) in Select & Move: it is taken up as a box that stands
   * for it. Like an opened paragraph it is a preview until it is moved, resized, recoloured or deleted.
   */
  async function onPickShape(shape: PageShape, additive: boolean, point?: { x: number; y: number }) {
    // By the page's own layers: a picture the page paints over this shape at the click is what was clicked.
    const source = file?.file;
    if (point && source) {
      const token = ++picking.current;
      const p = page;
      const over = await pagePictureAt(source, p, point).catch(() => null);
      if (token !== picking.current || p !== pageNow.current) return;
      const off = pageObjects.some((o) => o.type === 'whiteout' && o.pdfImage?.index === over?.index);
      if (over && !off && over.at !== null && over.at > shape.at) return onPickPicture(point, additive);
    }
    picking.current++;
    const pair = liftShape(page, shape, newId);
    if (additive) return addToSelection([], [pair], true);
    history.preview((list) => [pair.cover, pair.image, ...list]);
    setOpened({ text: pair.image, coverId: pair.cover.id });
    setSelectedId(pair.image.id);
    setNotice(t.notices.pageShape);
  }

  /** Inspector "Replace with a picture": a picture gets new pixels in its place; a cleared area gets a picture. */
  async function onReplaceFiles(list: FileList | null) {
    const f = list?.[0];
    const target = objects.find((o) => o.id === replaceId.current);
    if (!f || !target || (target.type !== 'image' && target.type !== 'whiteout')) return;
    try {
      const prepared = await prepareImage(f);
      const bmp = await createImageBitmap(new Blob([prepared.bytes as BlobPart], { type: prepared.type }));
      // Inside the place of what it replaces, in its own proportions, centred: never stretched.
      const k = Math.min(target.w / bmp.width, target.h / bmp.height);
      const [w, h] = [bmp.width * k, bmp.height * k];
      bmp.close();
      const box = { x: target.x + (target.w - w) / 2, y: target.y + (target.h - h) / 2, w, h };
      if (target.type === 'image') {
        if (pristine) history.commit();
        history.set((items) =>
          items.map((o) =>
            o.id === target.id && o.type === 'image'
              ? {
                  ...o,
                  ...box,
                  bytes: prepared.bytes,
                  mime: prepared.type,
                  // An image of the page: saved as this picture, where the old one was in the page's content.
                  ...(o.pdfImage ? { pdfImage: { ...o.pdfImage, replaced: true } } : {}),
                }
              : o,
          ),
        );
        setOpened(null);
      } else {
        const id = newId();
        insert(
          [
            {
              id,
              type: 'image',
              page: target.page,
              ...box,
              bytes: prepared.bytes,
              mime: prepared.type,
              coverId: target.id,
            },
          ],
          id,
        );
      }
    } catch {
      setNotice(t.notices.imageUnreadable);
    }
  }

  /** The face a run's replacement uses where the PDF's own font cannot show the text. */
  const choiceFor = (run: TextRun) =>
    resolveFont({
      sourceFont: run.sourceFont,
      weight: run.weight ?? (run.bold ? 700 : 400),
      italic: run.italic,
      font: run.font,
      text: run.text,
      uploads: uploadedFonts(),
    });

  const sourceChoicesOf = (run: TextRun) => sourceChoices(run, uploadedFonts());

  // Load the faces a page's text falls back to as soon as it is read, so a drag can use them at once.
  const faces = useRef(new Map<string, EmbeddedFont>());
  const preload = (choice: FontChoice) => preloadFace(faces.current, choice);
  useEffect(() => {
    for (const run of pageRuns ?? []) {
      void preloadFace(faces.current, choiceFor(run));
      for (const c of sourceChoicesOf(run)) if (c) void preloadFace(faces.current, c);
    }
  }, [pageRuns]);
  const loadedFace = (c: FontChoice) => (c.source === 'upload' ? c.upload : faces.current.get(faceKey(c)));

  const lift = (run: TextRun, background: string, choice: FontChoice, face?: EmbeddedFont) =>
    liftRun(run, {
      ids: { cover: newId(), text: newId() },
      page,
      background,
      choice,
      face,
      pageRuns: pageRuns ?? [],
      pageWidth: pageSize?.w,
      sourceFaces: sourceChoicesOf(run).map((c) => (c ? loadedFace(c) : undefined)),
    });

  /** What saving will do to the original of a replaced paragraph (S26), said before it happens. */
  const replaceNotice = (text: TextObject) =>
    text.removal?.method === 'content'
      ? t.notices.replacing
      : fmt(t.notices.covered, {
          reason: text.removal?.reason ? keptReason(text.removal.reason, t.kept) : t.notices.noReason,
        });

  /**
   * Page items of the selection taken off the page: `place` adds them to the objects (pictures under everything
   * added on the page, texts over it), `objects` are the ones that move.
   */
  function liftPicked(items: Picked[], say = true) {
    const [under, covers, texts]: [EditorObject[], EditorObject[], TextObject[]] = [[], [], []];
    for (const item of items) {
      if ('run' in item) {
        const choice = choiceFor(item.run);
        const canvas = pageCanvas.current;
        const colour = backgroundUnder(canvas, item.run, (canvas?.width ?? 0) / (pageSize?.w ?? 1));
        const { cover, text } = lift(item.run, colour, choice, loadedFace(choice));
        covers.push(cover);
        texts.push(normalize(text) as TextObject);
      } else under.push(item.cover, item.image);
    }
    // One original that cannot leave the file is what there is to say.
    const said = texts.find((o) => o.removal?.method !== 'content') ?? texts[0];
    if (said && say) setNotice(replaceNotice(said));
    return {
      place: (list: EditorObject[]) => (items.length ? [...under, ...list, ...covers, ...texts] : list),
      objects: [...under.filter((o) => o.type !== 'whiteout'), ...texts] as EditorObject[],
    };
  }

  /** One change to everything selected, as one step: page items in it are taken off the page first. */
  function editSelection(change: (list: EditorObject[], ids: string[]) => EditorObject[]) {
    picking.current++;
    const lifted = liftPicked(picked);
    const ids = [...selectedIds, ...lifted.objects.map((o) => o.id)];
    history.set((list) => change(lifted.place(list), ids));
    setSelectedIds(ids);
    setPicked([]);
  }

  function removeSelected() {
    editSelection((list, ids) => list.filter((o) => !ids.includes(o.id)));
    setSelectedId(null);
    setEditingId(null);
  }

  function duplicate() {
    if (!selectedCount) return;
    picking.current++;
    const lifted = liftPicked(picked);
    const copies = selectionCopies(lifted.objects).map((o) =>
      normalize({ ...translate(o, 12, 12), id: newId() }),
    );
    history.set((list) => [...lifted.place(list), ...copies]);
    setSelectedIds(copies.map((o) => o.id));
    setPicked([]);
    setEditingId(null);
  }

  /** What is selected (with `lifted`, its items of the page), as what a copy of it is made from. */
  function selectionCopies(lifted: EditorObject[]) {
    const all = [...objects.filter((o) => selectedIds.includes(o.id)), ...lifted];
    // A page shape that is not a plain box has no object of its own kind to be copied as.
    const copied = all.filter((o) => !(isPageShape(o) && o.pdfShape.kind !== 'rect'));
    if (copied.length < all.length) setNotice(t.notices.shapeCopy);
    // A copy of a picture or a shape of the page is an object of its own, not the page's a second time.
    return copied.map(
      (o) =>
        ({
          ...o,
          ...(o.type === 'image' ? { pdfImage: undefined, coverId: undefined } : {}),
          ...(isPageShape(o) ? { pdfShape: undefined, coverId: undefined } : {}),
        }) as EditorObject,
    );
  }

  /**
   * Copy: the page and the document stay as they are; a text of the page is copied as a text of its own. Says
   * whether all of the selection was copied (Cut removes it only then).
   */
  function copy() {
    const copies = selectionCopies(liftPicked(picked, false).objects).map((o) =>
      o.type === 'text'
        ? { ...o, coverId: undefined, removal: undefined, source: undefined, lineTexts: undefined }
        : o,
    );
    if (copies.length) setClip({ objects: copies, page, pastes: 0 });
    const all = copies.length > 0 && copies.length === selectedCount;
    if (all) setNotice(plural(locale, t.notices.copied, copies.length));
    return all;
  }

  /** Paste on the page shown: where it was copied from on another page, a step aside on the same one. */
  function paste() {
    if (!clip) return;
    picking.current++;
    leaveText();
    const pastes = clip.page === page ? clip.pastes + 1 : 0;
    const copies = clip.objects.map((o) =>
      normalize({
        ...translate(o, 12 * pastes, 12 * pastes),
        id: newId(),
        page,
        // A scanned text slides its own pixels along its page: on another page it is an ordinary text.
        ...(o.type === 'text' && o.page !== page ? { scan: undefined } : {}),
      }),
    );
    history.set((list) => [...list, ...copies]);
    setSelectedIds(copies.map((o) => o.id));
    setPicked([]);
    setClip({ ...clip, page, pastes });
  }

  /** The text opened from the page and not yet changed: put back when left as it was (finishEditing). */

  /** Put back a paragraph opened and left unchanged: the page text shows again and no change is recorded. */
  function dropOpened() {
    if (pristine && opened) {
      // Still a preview: cancel it. Already recorded (a change made and undone): remove the pair.
      history.cancel();
      history.set((list) => list.filter((o) => o.id !== opened.text.id && o.id !== opened.coverId));
    }
    setOpened(null);
  }

  /**
   * End typing in a text box; the tool stays. A change is recorded as one step. An opened paragraph left as it
   * was is put back, or kept selected for the Inspector when `keep` (Escape, focus moving to another control).
   */
  function finishEditing(keep = false) {
    if (pristine) {
      if (!keep) dropOpened();
    } else {
      setOpened(null);
      history.commit();
      if (editingObject?.type === 'text' && !editingObject.text.trim()) {
        history.set((list) => list.filter((o) => o.id !== editingObject.id));
        setSelectedId(null);
      }
    }
    setEditingId(null);
  }

  /** Leave whatever text work is in progress before starting something else. */
  function leaveText() {
    if (editingId) finishEditing();
    else if (opened) dropOpened();
  }

  /** What is opened from the page and unchanged, as an item of the selection: it goes back to the page. */
  function openedItem(): Picked | null {
    if (!pristine || !opened) return null;
    if (opened.run) return { run: opened.run };
    const cover = objects.find((o) => o.id === opened.coverId);
    return (opened.text.type === 'image' || isPageShape(opened.text)) && cover?.type === 'whiteout'
      ? { cover, image: opened.text }
      : null;
  }

  /** Adds to the selection; with `toggle`, what is already in it is taken out instead. */
  function addToSelection(ids: string[], items: Picked[], toggle: boolean) {
    picking.current++;
    const own = pristine && opened ? [opened.text.id, opened.coverId] : [];
    const again = ids.some((id) => own.includes(id));
    const item = again ? null : openedItem();
    const had = selectedIds.filter((id) => !own.includes(id));
    const hadItems = item ? [...picked, item] : picked;
    leaveText();
    const join = <T,>(before: T[], next: T[], same: (a: T, b: T) => boolean) => [
      ...(toggle ? before.filter((a) => !next.some((b) => same(a, b))) : before),
      ...next.filter((b) => !before.some((a) => same(a, b))),
    ];
    setSelectedIds(join(had, again ? [] : ids, (a, b) => a === b));
    setPicked(join(hadItems, items, samePicked));
  }

  /** Selects one text of the page (a click in Select & Move, a press with Shift or Ctrl). */
  function selectRun(run: TextRun, additive: boolean) {
    if (additive) return addToSelection([], [{ run }], true);
    leaveText();
    setSelectedId(null);
    setPicked([{ run }]);
  }

  /** Selects what a dragged box touches, or all of the page: objects, texts, and the page's own pictures. */
  async function selectArea(box: Box, additive: boolean) {
    const found = itemsIn(box, pageObjects, pageRuns ?? [], tool === 'select' ? freeShapes : []);
    const runs: Picked[] = [
      ...found.runs.map((run) => ({ run })),
      ...found.shapes.map((shape) => liftShape(page, shape, newId)),
    ];
    if (additive) addToSelection(found.ids, runs, false);
    else {
      leaveText();
      setSelectedIds(found.ids);
      setPicked(runs);
    }
    const source = file?.file;
    if (!source) return;
    const token = ++picking.current;
    const p = page;
    let pictures: Picked[] = [];
    try {
      if ((await scanKind(source, p)) !== 'native') return;
      const off = pageObjects.flatMap((o) => (o.type === 'whiteout' && o.pdfImage ? [o.pdfImage.index] : []));
      const images = (await pagePicturesIn(source, p, box)).filter((i) => !off.includes(i.index));
      pictures = (await Promise.all(images.map((i) => pagePicturePair(source, p, i)))).flatMap(
        (q) => q ?? [],
      );
    } catch {
      return;
    }
    if (!pictures.length || token !== picking.current || p !== pageNow.current) return;
    setPicked((items) => [...items, ...pictures.filter((q) => !items.some((o) => samePicked(o, q)))]);
  }

  function selectAll() {
    if (pageSize) void selectArea({ x: 0, y: 0, ...pageSize }, false);
  }

  /** Open a text box for typing (Edit Text click, a second press in Select & Move). */
  function startEditing(id: string) {
    if (id === editingId) return;
    if (editingId) finishEditing(id === opened?.text.id);
    else if (opened && id !== opened.text.id) dropOpened();
    setSelectedId(id);
    setEditingId(id);
  }

  /** Click on existing text: open it for editing in place. The Edit Text tool stays selected. */
  async function onPickRun(run: TextRun, background = '#ffffff') {
    picking.current++;
    // Before the fonts load: leaveText reads this render's editing state, which the wait would leave stale.
    leaveText();
    const choice = choiceFor(run);
    const face = faces.current.get(faceKey(choice)) ?? (await loadFace(choice).catch(() => undefined));
    await Promise.all(sourceChoicesOf(run).map((c) => c && preload(c)));
    const { cover, text } = lift(run, background, choice, face);
    const added = [cover, text].map(normalize);
    // A preview until the text changes: finishEditing drops it when nothing did.
    history.preview((list) => [...list, ...added]);
    setOpened({ text: added[1], coverId: added[0].id, run });
    setSelectedId(text.id);
    setEditingId(text.id);
    setNotice(replaceNotice(text));
  }

  /** Drag on existing text or on a selection with page items: a preview; the move that follows commits it all. */
  function onLift(items: Picked[], ids: string[]): EditorObject[] {
    picking.current++;
    leaveText();
    const lifted = liftPicked(items);
    history.preview(lifted.place);
    setSelectedIds([...ids, ...lifted.objects.map((o) => o.id)]);
    setPicked([]);
    return lifted.objects;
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
      setNotice(t.notices.imageUnreadable);
    }
  }

  function insertDate() {
    if (!pageSize) return;
    // English pages keep the browser's own date format; other languages use the page language.
    const date = new Intl.DateTimeFormat(locale === 'en' ? undefined : intlLocale(locale), {
      dateStyle: 'long',
    }).format(new Date());
    const o = textObject({ x: pageSize.w / 2 - 80, y: pageSize.h / 2, w: 160, h: 0 }, date, { size: 12 });
    insert([o], o.id);
    setTool('select');
  }

  function chooseTool(id: ToolDef['id']) {
    picking.current++;
    leaveText();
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
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (keyBelongsToControl(e)) return;
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === 'a' && viewport.current?.contains(e.target as Node)) {
      e.preventDefault();
      selectAll();
    } else if (mod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) history.redo();
      else history.undo();
    } else if (mod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      history.redo();
    } else if (mod && e.key.toLowerCase() === 'd' && selectedCount) {
      e.preventDefault();
      duplicate();
    } else if (mod && 'cx'.includes(e.key.toLowerCase()) && selectedCount && !String(getSelection())) {
      // Text marked in the window (a notice, the help) is the browser's to copy.
      e.preventDefault();
      if (copy() && e.key.toLowerCase() === 'x') removeSelected();
    } else if (mod && e.key.toLowerCase() === 'v' && clip) {
      e.preventDefault();
      paste();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedCount) {
      e.preventDefault();
      removeSelected();
    } else if (e.key === 'Escape') {
      setSelectedId(null);
      // Escape ends a drawing tool; Edit Text stays until another tool is chosen.
      if (tool !== 'edit-text') setTool('select');
    } else if (selectedCount && e.key.startsWith('Arrow')) {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
      const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
      editSelection((list, ids) => list.map((o) => (ids.includes(o.id) ? translate(o, dx, dy) : o)));
    } else if (e.key === 'Enter' && selected?.type === 'text' && selectedCount === 1) {
      e.preventDefault();
      setEditingId(selected.id);
    }
  });
  useEffect(() => {
    if (!file) return;
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [file]);

  /**
   * Write the edits into a new revision of the document, kept on this device (document-session.ts): Save. Download
   * also downloads it; leaving the editor ('continue') downloads it too, since the next tool starts empty; 'redact'
   * hands it to Redact PDF. The editor stays open with every object still editable.
   */
  async function save(destination: 'save' | 'download' | 'redact' | 'continue') {
    if (!file) return;
    let checkNote: string | null = null;
    let keptNote: string | null = null;
    let overflowNote: string | null = null;
    let pictureNote: string | null = null;
    let shapeNote: string | null = null;
    let blocked = false;
    const result = await task.run(async (step, signal) => {
      const final = current.filter((o) => !(o.type === 'text' && !o.text.trim()));
      if (!final.length && !savedObjects.length && (destination === 'save' || destination === 'download'))
        throw new UserFacingError(t.export.nothingToSave);
      for (const o of final) {
        if (o.type === 'link') {
          const err = linkError(o.target, pageCount);
          if (err) {
            setPage(o.page);
            setSelectedId(o.id);
            throw new UserFacingError(
              fmt(t.export.linkProblem, { page: o.page + 1, problem: errorText(err, errors, locale) }),
            );
          }
        }
        if (o.type === 'text' && unsupportedChars(o).length) {
          setPage(o.page);
          setSelectedId(o.id);
          throw new UserFacingError(fmt(t.export.badChars, { page: o.page + 1 }));
        }
      }
      step(t.export.reading);
      const bytes = await fileBytes(file.file);
      step(plural(locale, t.export.applying, final.length));
      // Copy image bytes: worker transfers detach buffers, and we keep editing afterwards.
      const fontCopies = new Map<string, Uint8Array>();
      // Replaced lines of a scanned page are saved as the pictures the page shows (scan-text.ts).
      const written = await flattenScans(file.file, final);
      const payload = written.map((o) => {
        if (o.type === 'image') return { ...o, bytes: o.bytes.slice() };
        if (o.type !== 'text') return o;
        const copy = (f: EmbeddedFont) => {
          if (!fontCopies.has(f.id)) fontCopies.set(f.id, f.bytes.slice());
          return { ...f, bytes: fontCopies.get(f.id)! };
        };
        return {
          ...o,
          ...(o.embeddedFont ? { embeddedFont: copy(o.embeddedFont) } : {}),
          ...(o.source?.fonts.some((f) => f.standIn)
            ? {
                source: {
                  ...o.source,
                  fonts: o.source.fonts.map((f) => (f.standIn ? { ...f, standIn: copy(f.standIn) } : f)),
                },
              }
            : {}),
        };
      });
      const {
        pdf: out,
        kept,
        keptImages,
        keptShapes,
      } = payload.length
        ? await runPdfTaskWithProgress('edit', [bytes, payload], (done, total) =>
            step(fmt(t.export.exporting, { done, total })),
          )
        : { pdf: bytes, kept: [], keptImages: [], keptShapes: [] };
      if (keptShapes.length) shapeNote = t.notices.shapeKept;
      if (keptImages.length)
        pictureNote = plural(locale, t.export.keptPictures, keptImages.length, {
          reason: keptPictureReason(keptImages[0].reason, t),
        });
      const checksum = await sha256Hex(out);
      const suffix =
        mode === 'sign'
          ? t.export.suffixSigned
          : mode === 'annotate'
            ? t.export.suffixAnnotated
            : t.export.suffixEdited;
      const f = {
        name: outputName(`${baseName(file.file.name)}_${suffix}`, 'pdf'),
        blob: pdfBlob(out),
        detail: plural(locale, t.export.pages, pageCount),
      };
      // The edit is saved either way (committed below); a refused free download only skips the file.
      if (destination === 'download' && !signal.aborted && !(await mayDownload())) blocked = true;
      else if ((destination === 'download' || destination === 'continue') && !signal.aborted)
        downloadBlob(f.blob, f.name);
      if (kept.length)
        keptNote = plural(locale, t.export.kept, kept.length, { reason: keptReason(kept[0].reason, t.kept) });
      // Keep layout never re-wraps: say when a saved line runs past the room it had.
      const wide = final.reduce(
        (n, o) =>
          n +
          (o.type === 'text' && o.source
            ? (localLayoutOf(o)?.edits.filter((e) => e.overflow).length ?? 0)
            : 0),
        0,
      );
      if (wide) overflowNote = plural(locale, t.export.overflow, wide);
      if (out !== bytes && written.some((o) => o.type === 'text')) {
        step(t.export.checking);
        // What the export really did to each original, so the check discounts covered originals only.
        const done = written.map((o) =>
          o.type === 'text' && kept.some((k) => k.id === o.id)
            ? { ...o, removal: { ...o.removal!, method: 'cover' as const } }
            : o,
        );
        checkNote = await checkSavedText(out, file.file, done, t, locale);
      }
      return { files: [f], checksum, snapshot: current };
    });
    if (checkNote || keptNote || overflowNote || pictureNote || shapeNote)
      setNotice([keptNote, pictureNote, shapeNote, overflowNote, checkNote].filter(Boolean).join(' '));
    if (result) {
      const output = result.files[0];
      await commitActiveDocument(new File([output.blob], output.name, { type: 'application/pdf' }), slug);
      setSavedObjects(result.snapshot);
      setOfferAgain(false);
      if ((destination === 'download' && !blocked) || destination === 'continue')
        setDownloaded(getActiveDocument()!.revision);
    }
    if (destination === 'redact' && result) {
      const output = result.files[0];
      handOffFiles('redact-pdf', [new File([output.blob], output.name, { type: 'application/pdf' })]);
      router.push('/redact-pdf');
    }
    return Boolean(result);
  }

  const dirty = Boolean(file) && !sameValue(current, savedObjects);
  const revision = activeDocument?.revision ?? 0;

  /**
   * Download PDF: the saved revision, saved first when there are changes. Pressing it again with nothing new
   * says so instead of downloading a second copy; "Download again" still does.
   */
  async function download(again = false) {
    const saved = getActiveDocument();
    if (dirty || !saved?.revision) {
      await save('download');
      return;
    }
    if (downloaded === saved.revision && !again) {
      setNotice(t.notices.alreadyDownloaded);
      setOfferAgain(true);
      return;
    }
    // A new edit uses one free download; downloading the same edit again does not.
    if (downloaded !== saved.revision && !(await mayDownload())) return;
    downloadBlob(saved.committedDocument, saved.committedDocument.name);
    setDownloaded(saved.revision);
    setOfferAgain(false);
    if (again) setNotice(null);
  }

  // Keep the work on this device as it changes, so a reload or a crash does not lose it (DocumentDraft).
  useEffect(() => {
    if (file?.status !== 'ready') return;
    const base = file.file;
    const timer = setTimeout(() => void saveDraft({ base, objects: current, saved: savedObjects }), 600);
    return () => clearTimeout(timer);
  }, [file, current, savedObjects]);

  useDocumentChanges({
    dirty,
    // Saved here but never downloaded: the next tool, or Close Document, would remove it.
    undownloaded: revision > 0 && downloaded !== revision,
    save: async () => {
      if (dirty) return Boolean(await save('continue'));
      await download();
      return true;
    },
    discard: () => history.reset(savedObjects),
  });

  function reset() {
    task.reset();
    clear();
    const empty: EditorObject[] = [];
    history.reset(empty);
    setSavedObjects(empty);
    setDownloaded(null);
    setOfferAgain(false);
    setSelectedId(null);
    setEditingId(null);
    setSizes([]);
    setPage(0);
    setRunCache({ file: null, pages: NO_PAGES });
    setDocFonts(null);
    setNotice(null);
    setClip(null);
  }

  const { setNode: workspaceRef, ...layout } = useWorkspaceLayout({
    busy: Boolean(editingId) || selectedCount > 0,
  });

  if (!file) {
    if (preparing) return <WorkspaceSkeleton />;
    return (
      <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
        <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <AddFilesZone
            variant="hero"
            accept={accept}
            multiple={false}
            onFiles={add}
            label={/image/.test(accept) ? m.ui.quickStart.choosePdfOrImage : m.ui.quickStart.choosePdf}
          />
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
  const hint = ALL_TOOLS[tool] ? t.tools[ALL_TOOLS[tool].key].hint : undefined;
  function goToPage(next: number) {
    leaveText();
    setPage(next);
    setSelectedId(null);
  }
  const zoomControls = {
    zoom,
    presets: ZOOMS,
    set: setZoom,
    step: (direction: 1 | -1) =>
      setZoom(
        (z) =>
          (direction > 0 ? ZOOMS.find((x) => x > z + 0.01) : ZOOMS.filter((x) => x < z - 0.01).at(-1)) ?? z,
      ),
    fit: (to: 'page' | 'width' | 'initial') => {
      const el = viewport.current;
      if (el && pageSize) setZoom(fitZooms(el, pageSize)[to]);
    },
  };
  // Zoom keys, while the focus is in the workspace; elsewhere the browser keeps them for the page.
  function onZoomKey(e: ReactKeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key === '+' || e.key === '=') zoomControls.step(1);
    else if (e.key === '-' || e.key === '_') zoomControls.step(-1);
    else if (e.key === '0') fitInitial();
    else return;
    e.preventDefault();
  }
  // Unpinned, the Inspector shows only while it has something for what is being done.
  const inspectorNeeded =
    selectedCount > 0 ||
    Boolean(editingId) ||
    Boolean(toolDefaults[tool]) ||
    task.state.status === 'running' ||
    task.state.status === 'error';

  const view = (
    <ViewControls page={page} pageCount={pageCount} onPage={goToPage} zoom={zoomControls} layout={layout} />
  );
  const selectAllNow = () => {
    selectAll();
    viewport.current?.querySelector<SVGSVGElement>('svg[role="application"]')?.focus({ preventScroll: true });
  };
  const several = selectedCount > 1 || picked.length > 0;

  return (
    <div
      ref={workspaceRef}
      data-editor-workspace
      data-focus={layout.focus || undefined}
      onKeyDown={onZoomKey}
      className={cn(
        'flex w-full flex-col gap-2 px-4 py-2 sm:px-6 lg:pb-1',
        layout.focus
          ? 'fixed inset-0 z-[55] h-dvh overflow-y-auto bg-surface'
          : 'lg:h-[calc(100dvh-var(--editor-top,4rem))] lg:min-h-[28rem] lg:pt-1',
      )}
    >
      <EditorBar
        file={file}
        onClose={reset}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        onUndo={history.undo}
        onRedo={history.redo}
        view={compact ? null : view}
        actions={
          <>
            {/* Where the work stands: unsaved, saved on this device, downloaded. */}
            <span
              aria-live="polite"
              title={
                dirty ? t.status.unsaved : downloaded === revision ? t.status.downloaded : t.status.saved
              }
              className="flex items-center gap-1 text-label-md whitespace-nowrap text-on-surface-variant empty:hidden"
            >
              {dirty ? (
                <>
                  <SvgIcon d={ic_pending} size={16} />
                  <span className="max-[120rem]:sr-only">{t.status.unsaved}</span>
                </>
              ) : revision > 0 ? (
                <>
                  <SvgIcon d={ic_check_circle} size={16} className="text-secondary" />
                  <span className="max-[120rem]:sr-only">
                    {downloaded === revision ? t.status.downloaded : t.status.saved}
                  </span>
                </>
              ) : null}
            </span>
            <button
              type="button"
              onClick={() => void save('save')}
              disabled={task.running || problem !== null || !pageSize || !dirty}
              aria-label={t.toolbar.save}
              title={t.toolbar.saveTitle}
              className="flex items-center gap-1.5 rounded-lg border border-outline-variant px-2 py-1 text-label-md hover:bg-surface-container-high disabled:opacity-50 pointer-coarse:py-2"
            >
              <SvgIcon d={ic_save} size={18} />
              <span className="max-[120rem]:sr-only">{t.toolbar.save}</span>
            </button>
            <button
              type="button"
              onClick={() => void download()}
              disabled={task.running || problem !== null || !pageSize}
              title={t.toolbar.downloadTitle}
              className="flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-label-md whitespace-nowrap text-on-primary shadow-sm hover:bg-primary disabled:opacity-50 pointer-coarse:py-2.5"
            >
              <SvgIcon d={ic_download} size={18} />
              <span className="max-md:sr-only">{t.toolbar.download}</span>
            </button>
            {quota?.limit != null && (
              <span
                data-free-limit
                className="text-label-sm leading-tight text-on-surface-variant max-sm:order-3 max-sm:basis-full sm:max-w-40 min-[120rem]:max-w-none"
              >
                {fmt(t.freeLimit.left, {
                  left: String(Math.max(0, quota.limit - quota.used)),
                  limit: String(quota.limit),
                })}{' '}
                <Link href="/pricing" target="_blank" className="text-primary underline underline-offset-2">
                  {t.freeLimit.unlimited}
                </Link>
              </span>
            )}
          </>
        }
      />

      {problem ? (
        <ErrorNotice message={problem} />
      ) : (
        <>
          <ToolStrip
            end={
              compact ? (
                // With the tools: the page, the zoom and focus mode, then a menu (the selection's actions, the help).
                <>
                  <div className="flex items-center gap-0.5">{view}</div>
                  <Popover
                    label={t.bar.more}
                    triggerClass="relative shrink-0 rounded-lg p-2 hover:bg-surface-container-high"
                    trigger={
                      <>
                        <SvgIcon d={ic_more_vert} size={18} />
                        {/* How many are selected, as a badge: the line keeps its width whatever the number. */}
                        {selectedCount > 0 && (
                          <span
                            data-selected-count
                            className="absolute end-0 top-0 min-w-4 rounded-full bg-primary px-1 text-center text-label-sm leading-4 text-on-primary tabular-nums"
                          >
                            {selectedCount}
                          </span>
                        )}
                      </>
                    }
                  >
                    <button type="button" className={MENU_ITEM} data-close onClick={selectAllNow}>
                      {t.hintBar.selectAll}
                    </button>
                    <button
                      type="button"
                      className={MENU_ITEM}
                      data-close
                      disabled={!selectedCount}
                      onClick={copy}
                    >
                      {t.hintBar.copy}
                    </button>
                    <button type="button" className={MENU_ITEM} data-close disabled={!clip} onClick={paste}>
                      {t.hintBar.paste}
                    </button>
                    <button
                      type="button"
                      className={MENU_ITEM}
                      data-close
                      disabled={!selectedCount}
                      onClick={duplicate}
                    >
                      {t.hintBar.duplicate}
                    </button>
                    <button
                      type="button"
                      className={cn(MENU_ITEM, 'text-error')}
                      data-close
                      disabled={!selectedCount}
                      onClick={removeSelected}
                    >
                      {t.hintBar.delete}
                    </button>
                    <div className="border-t border-hairline pt-1">
                      <HelpText hint={hint} />
                    </div>
                  </Popover>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="rounded-lg px-2 py-1.5 text-label-md whitespace-nowrap text-primary hover:bg-surface-container-high"
                    onClick={selectAllNow}
                  >
                    {t.hintBar.selectAll}
                  </button>
                  {selectedCount > 0 && (
                    <span className="flex items-center gap-2 text-label-md whitespace-nowrap">
                      {several && plural(locale, t.hintBar.selected, selectedCount)}
                      <button
                        type="button"
                        className="text-primary"
                        title={t.hintBar.copyTitle}
                        onClick={copy}
                      >
                        {t.hintBar.copy}
                      </button>
                      {several && (
                        <>
                          <button type="button" className="text-primary" onClick={duplicate}>
                            {t.hintBar.duplicate}
                          </button>
                          <button type="button" className="text-error" onClick={removeSelected}>
                            {t.hintBar.delete}
                          </button>
                        </>
                      )}
                    </span>
                  )}
                  {clip && (
                    <button
                      type="button"
                      className="text-label-md whitespace-nowrap text-primary"
                      title={t.hintBar.pasteTitle}
                      onClick={paste}
                    >
                      {t.hintBar.paste}
                    </button>
                  )}
                  <HelpButton hint={hint} />
                </>
              )
            }
          >
            {toolIds.map((id) => {
              const def = ALL_TOOLS[id];
              const text = t.tools[def.key];
              const active = tool === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  title={text.hint}
                  disabled={task.running}
                  onClick={() => chooseTool(id)}
                  className={cn(
                    'flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-label-md whitespace-nowrap transition-colors motion-reduce:transition-none pointer-coarse:py-2.5',
                    active
                      ? 'bg-primary-fixed text-primary'
                      : 'text-on-surface hover:bg-surface-container-high',
                    (id === 'whiteout' || id === 'signature') && !active && 'text-on-surface',
                  )}
                >
                  <SvgIcon d={def.icon} size={18} />
                  {text.label}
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
            <input
              ref={replaceInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              tabIndex={-1}
              onChange={(e) => {
                void onReplaceFiles(e.currentTarget.files);
                e.currentTarget.value = '';
              }}
            />
          </ToolStrip>

          {notice === t.notices.scanReading || notice === t.notices.pictureReading ? (
            // Reading a scan takes seconds: said in the middle of the screen, gone when the lines are read.
            <div
              role="status"
              data-scan-reading
              className="fixed top-1/2 left-1/2 z-40 flex w-[min(26rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-2xl border border-hairline bg-surface-container-lowest p-5 text-body-md text-on-surface shadow-xl"
            >
              <span
                aria-hidden
                className="size-6 shrink-0 animate-spin rounded-full border-[3px] border-primary border-t-transparent motion-reduce:animate-none"
              />
              {notice}
            </div>
          ) : (
            notice && (
              // A floating toast: appearing mid-drag must not shift the page under the pointer.
              <div
                role="status"
                className="fixed bottom-4 left-1/2 z-40 flex w-[min(40rem,calc(100vw-2rem))] -translate-x-1/2 items-start justify-between gap-2 rounded-xl border border-hairline bg-secondary-fixed p-3 text-body-sm text-on-secondary-fixed shadow-lg"
              >
                <span className="flex items-start gap-2">
                  <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-secondary" />
                  {notice}
                  {offerAgain && notice === t.notices.alreadyDownloaded && (
                    <button
                      type="button"
                      onClick={() => void download(true)}
                      className="font-semibold underline"
                    >
                      {t.notices.downloadAgain}
                    </button>
                  )}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotice(null);
                    setOfferAgain(false);
                  }}
                  aria-label={t.notices.dismiss}
                  className="rounded p-0.5 hover:bg-secondary-fixed"
                >
                  <SvgIcon d={ic_close} size={16} />
                </button>
              </div>
            )
          )}

          <div
            className={cn(
              'relative grid grid-cols-1 items-start gap-2 lg:min-h-0 lg:flex-1 lg:grid-rows-[minmax(0,1fr)] lg:items-stretch',
              layout.focus && 'min-h-0 flex-1 grid-rows-[minmax(0,1fr)] items-stretch',
              layout.pages && layout.pinned
                ? 'lg:grid-cols-[92px_minmax(0,1fr)_244px] xl:grid-cols-[108px_minmax(0,1fr)_252px]'
                : layout.pages
                  ? 'lg:grid-cols-[92px_minmax(0,1fr)] xl:grid-cols-[108px_minmax(0,1fr)]'
                  : layout.pinned
                    ? 'lg:grid-cols-[minmax(0,1fr)_244px] xl:grid-cols-[minmax(0,1fr)_252px]'
                    : 'lg:grid-cols-[minmax(0,1fr)]',
            )}
          >
            {layout.pages && (
              <aside className="hidden min-h-0 flex-col lg:flex" aria-label={t.pages.label}>
                <StudioPanel
                  title={fmt(t.pages.title, { count: pageCount })}
                  className="min-h-0 flex-1 gap-2 p-2"
                >
                  <VirtualPages
                    fill
                    file={file.file}
                    count={pageCount}
                    page={page}
                    counts={counts}
                    onPage={goToPage}
                  />
                </StudioPanel>
              </aside>
            )}

            <div className="relative flex min-h-0 min-w-0 flex-col">
              {!layout.hintSeen && hint && pageSize && (
                // Over the top of the page, not a row of its own: the page does not move when it goes.
                <div
                  role="note"
                  data-editor-hint
                  className="absolute inset-x-2 top-1 z-10 mx-auto flex w-fit max-w-[calc(100%-1rem)] items-center gap-2 rounded-lg border border-hairline bg-secondary-fixed px-3 py-1 text-body-sm text-on-secondary-fixed shadow-md"
                >
                  <span>{hint}</span>
                  <button
                    type="button"
                    onClick={layout.dismissHint}
                    aria-label={t.notices.dismiss}
                    title={t.notices.dismiss}
                    className="shrink-0 rounded p-1"
                  >
                    <SvgIcon d={ic_close} size={16} />
                  </button>
                </div>
              )}
              <div
                ref={viewport}
                data-page-viewport
                onPointerDownCapture={layout.dismissHint}
                className={cn(
                  'min-w-0 [scrollbar-gutter:stable] overflow-auto rounded-xl bg-surface-container-high/60 p-4 lg:min-h-0 lg:flex-1',
                  layout.focus ? 'min-h-0 flex-1' : 'max-lg:max-h-[calc(100dvh-180px)]',
                )}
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
                      // A press on an opened, unchanged paragraph is not a move: it stays a preview.
                      onCommit={() => !pristine && history.commit()}
                      onCancel={history.cancel}
                      toolDefaults={toolDefaults[tool]}
                      onCreate={onCreate}
                      onStartEdit={startEditing}
                      onEditText={(id, text, caret) => {
                        const o = objects.find((x) => x.id === id);
                        if (o?.type === 'text') update(typedText(o, localLayoutOf(o), text, caret), true);
                      }}
                      onStopEdit={(keep) => editingId && finishEditing(keep)}
                      onPickRun={onPickRun}
                      onLift={onLift}
                      onPickPicture={(point, additive) => void onPickPicture(point, additive)}
                      picked={picked}
                      onSelectRun={selectRun}
                      onSelectArea={(area, additive) => void selectArea(area, additive)}
                      canvasRef={pageCanvas}
                      base={pageBase}
                      plate={pagePlateNow}
                      shapes={freeShapes}
                      onPickShape={onPickShape}
                      baseStale={baseStale}
                    />
                  </div>
                ) : (
                  <ProcessingNotice step={t.export.openingPages} />
                )}
              </div>
            </div>

            {/* One elevated card holding the Inspector and Export panels (shadow: globals.css). Unpinned, it floats
                over the end side of the page and takes no column of its own. */}
            <aside
              data-inspector
              className={cn(
                'flex min-w-0 flex-col divide-y divide-surface-container rounded-xl bg-surface-container-lowest lg:min-h-0 lg:overflow-y-auto',
                !layout.pinned &&
                  (layout.focus
                    ? 'absolute end-0 top-0 z-20 max-h-full w-[min(252px,100%)] overflow-y-auto'
                    : 'lg:absolute lg:end-0 lg:top-0 lg:z-20 lg:max-h-full lg:w-[252px]'),
                !layout.pinned && !inspectorNeeded && (layout.focus ? 'hidden' : 'lg:hidden'),
              )}
              aria-label={t.inspector.title}
            >
              <StudioPanel
                title={t.inspector.title}
                icon={ic_tune}
                actions={
                  <button
                    type="button"
                    onClick={layout.toggleInspector}
                    aria-pressed={layout.pinned}
                    aria-label={layout.pinned ? t.bar.unpin : t.bar.pin}
                    title={layout.pinned ? t.bar.unpin : t.bar.pin}
                    className={cn(
                      'ms-auto rounded-lg p-1 hover:bg-surface-container-high aria-pressed:text-primary',
                      !layout.focus && 'max-lg:hidden',
                    )}
                  >
                    <SvgIcon d={ic_keep} size={16} />
                  </button>
                }
              >
                {selectedCount > 1 ? (
                  <div className="space-y-2 text-label-md">
                    <p>{plural(locale, t.inspector.multi.summary, selectedCount)}</p>
                    <button type="button" className="block text-primary" onClick={duplicate}>
                      {t.inspector.multi.duplicate}
                    </button>
                    <button type="button" className="block text-error" onClick={removeSelected}>
                      {t.inspector.multi.delete}
                    </button>
                    {(['left', 'center', 'top', 'distribute'] as const).map((alignment) => (
                      <button
                        key={alignment}
                        type="button"
                        className="me-2 rounded bg-surface-container-low px-2 py-1"
                        disabled={alignment === 'distribute' && selectedCount < 3}
                        onClick={() => {
                          editSelection((list, ids) => {
                            const items = list
                              .filter((o) => ids.includes(o.id))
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
                            return list.map((o) => moved.find((m) => m.id === o.id) ?? o);
                          });
                        }}
                      >
                        {t.inspector.multi[ALIGN_LABEL[alignment]]}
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
                    documentFonts={documentFonts}
                    onChange={(o, mergeKey) => {
                      if (!selected) return setToolDefaults((previous) => ({ ...previous, [tool]: o }));
                      update(o, false, mergeKey);
                      rememberTextStyle(o);
                    }}
                    onPatch={(patch, mergeKey) => {
                      if (selected) rememberTextStyle({ ...selected, ...patch } as EditorObject);
                      if (!selected)
                        return setToolDefaults((previous) => ({
                          ...previous,
                          [tool]: { ...previous[tool], ...patch } as EditorObject,
                        }));
                      // As in update: opening an unchanged paragraph becomes its own step first.
                      if (pristine) history.commit();
                      history.set((list) => patchObject(list, selected.id, patch), mergeKey);
                    }}
                    onDelete={removeSelected}
                    onDuplicate={duplicate}
                    onLayer={layer}
                    onReplacePicture={() => {
                      replaceId.current = selected?.id ?? null;
                      replaceInput.current?.click();
                    }}
                  />
                ) : (
                  <div className="flex flex-col gap-2 text-body-sm text-on-surface-variant">
                    <p>
                      {tool === 'edit-text' ? t.inspector.empty.editTextHelp : t.inspector.empty.chooseTool}
                    </p>
                    {/* What is not visible until it is tried: pictures can be clicked, Whiteout rebuilds paper. */}
                    {mode === 'edit' && tool !== 'edit-text' && (
                      <p data-picture-tip>{t.inspector.empty.pictureTip}</p>
                    )}
                    <p>
                      {fmt(t.inspector.empty.summary, {
                        changes: plural(locale, t.inspector.empty.changes, objects.length),
                        pages: plural(locale, t.inspector.empty.pagesWithChanges, Object.keys(counts).length),
                      })}
                    </p>
                  </div>
                )}
              </StudioPanel>
              <StudioPanel title={t.export.title}>
                {task.state.status === 'running' && (
                  <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
                )}
                {task.state.status === 'error' && (
                  <ErrorNotice message={task.state.message} onDismiss={task.reset} />
                )}
                {task.state.status === 'done' && sameValue(task.state.result.snapshot, current) ? (
                  <ResultCard
                    files={task.state.result.files}
                    checksum={task.state.result.checksum}
                    onDownload={() => void download(true)}
                    onReset={task.reset}
                  />
                ) : (
                  <p className="text-body-sm text-on-surface-variant">{t.export.note}</p>
                )}
                {signed?.file === docSource && signed.signed && (
                  <p role="note" className="text-body-sm text-error">
                    {t.export.signed}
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
      <FreeLimitDialog limit={limitHit} onClose={() => setLimitHit(null)} />
    </div>
  );
}

/**
 * S24: reopen the saved PDF with the already-loaded pdf.js and check every edited text line
 * (position, size, font). Advisory: the download is never blocked, and a check that cannot run
 * says nothing rather than claiming success.
 */
async function checkSavedText(
  out: Uint8Array,
  source: Blob,
  objects: EditorObject[],
  t: EditorMessages,
  locale: string,
): Promise<string | null> {
  const saved = pdfBlob(out);
  try {
    const [opened, original] = await Promise.all([openPdf(saved), openPdf(source)]);
    if (!opened.ok || !original.ok) return null;
    const report = await verifyTextExport(opened.doc, objects, {
      original: original.doc,
      messages: t.verify,
      locale,
    });
    if (report.ok) return null;
    const shown = report.problems.slice(0, 3);
    const more = report.problems.length - shown.length;
    const text = fmt(t.export.differs, { problems: shown.join(' ') });
    return more > 0 ? `${text} ${fmt(t.export.more, { count: more })}` : text;
  } catch {
    return null;
  } finally {
    await closePdf(saved);
  }
}
