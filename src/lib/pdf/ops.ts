/**
 * Core PDF operations built on pdf-lib. Pure functions of bytes → bytes, so
 * they run identically in the browser Web Worker and in Node unit tests.
 * Never import DOM APIs here.
 */
import {
  clip,
  degrees,
  EncryptedPDFError,
  endPath,
  popGraphicsState,
  pushGraphicsState,
  rectangle,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFHexString,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFPage,
} from 'pdf-lib';
import { loadBidi, shapingFeatures, visualRuns } from './bidi';
import { isRtlText, type EmbeddedFont, type FontFamily } from './editor-model';
import {
  IMAGE_WATERMARK_MARGIN,
  MM_TO_PT,
  normalizeRotation,
  PAGE_SIZES,
  toUserSpace,
  visualBox,
  visualMarginsToUser,
  type Margins,
  type PageSizeId,
} from './geometry';
import { copyPagesSafely, saveReachable } from './safe-copy';
import { MessageError } from '@/i18n/english-errors';
import type { ErrorKey, ErrorParams } from '@/i18n/errors';

export type PdfErrorCode =
  | 'ENCRYPTED'
  | 'INVALID_PDF'
  | 'INVALID_INPUT'
  | 'UNSUPPORTED'
  | 'OUTPUT_INVALID'
  /** A document-token task ran before the worker had the document's bytes (see scan-page.ts). */
  | 'NEED_BYTES';

/** An engine error with a code and a message key (text: src/i18n/messages/en/workspaces/errors.ts). */
export class PdfOpError extends MessageError {
  constructor(
    readonly code: PdfErrorCode,
    key: ErrorKey,
    params?: ErrorParams,
  ) {
    super(key, params);
    this.name = 'PdfOpError';
  }
}

const PRODUCER = 'PDF NOVA';

export async function loadPdf(bytes: Uint8Array): Promise<PDFDocument> {
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (err) {
    // pdf-lib's error classes do not survive its ES5 build (instanceof is false there): go by the message too.
    if (err instanceof EncryptedPDFError || (err as Error)?.message?.includes('is encrypted')) {
      throw new PdfOpError('ENCRYPTED', 'pdf.encrypted');
    }
    throw new PdfOpError('INVALID_PDF', 'pdf.invalidPdf');
  }
}

async function newPdf(): Promise<PDFDocument> {
  const doc = await PDFDocument.create({ updateMetadata: false });
  doc.setProducer(PRODUCER);
  doc.setCreator(PRODUCER);
  const now = new Date();
  doc.setCreationDate(now);
  doc.setModificationDate(now);
  return doc;
}

/** Save without objects nothing refers to any more (an unlinked XMP packet or thumbnail stays readable otherwise). */
function save(doc: PDFDocument): Promise<Uint8Array> {
  return saveReachable(doc, { useObjectStreams: true });
}

function assertIndices(indices: number[], pageCount: number) {
  for (const i of indices) {
    if (!Number.isInteger(i) || i < 0 || i >= pageCount) {
      throw new PdfOpError('INVALID_INPUT', 'pdf.pageMissing', { page: i + 1 });
    }
  }
}

// ---------------------------------------------------------------------------
// Merge
// ---------------------------------------------------------------------------

export interface MergeInput {
  bytes: Uint8Array;
  /** 0-based page indices to include, in order. Omit for all pages. */
  pages?: number[];
  /** Extra clockwise rotation per included page (same order as `pages`). */
  rotations?: number[];
  /** Bookmark title for this file's first page. */
  title?: string;
}

export interface MergeOptions {
  /** Add one top-level bookmark per input file. */
  bookmarks?: boolean;
}

export async function mergePdfs(inputs: MergeInput[], options: MergeOptions = {}): Promise<Uint8Array> {
  if (inputs.length === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.mergeNoInput');
  const out = await newPdf();
  const starts: { title: string; pageIndex: number }[] = [];
  for (const [n, input] of inputs.entries()) {
    const src = await loadPdf(input.bytes);
    const indices = input.pages ?? src.getPageIndices();
    assertIndices(indices, src.getPageCount());
    if (indices.length === 0) continue;
    starts.push({ title: input.title ?? `Document ${n + 1}`, pageIndex: out.getPageCount() });
    const copied = copyPagesSafely(out, src, indices);
    copied.forEach((page, i) => {
      const extra = input.rotations?.[i] ?? 0;
      if (extra) page.setRotation(degrees(normalizeRotation(page.getRotation().angle + extra)));
      out.addPage(page);
    });
  }
  if (out.getPageCount() === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.noPagesSelected');
  if (options.bookmarks && starts.length > 0) addFlatOutline(out, starts);
  return save(out);
}

/** Create a flat outline (bookmarks) pointing at the given pages. */
function addFlatOutline(doc: PDFDocument, entries: { title: string; pageIndex: number }[]) {
  const ctx = doc.context;
  const outlinesRef = ctx.nextRef();
  const itemRefs = entries.map(() => ctx.nextRef());
  entries.forEach((entry, i) => {
    const page = doc.getPage(entry.pageIndex);
    const item = ctx.obj({
      Title: PDFHexString.fromText(entry.title),
      Parent: outlinesRef,
      Dest: ctx.obj([page.ref, PDFName.of('XYZ'), null, null, null]),
    }) as PDFDict;
    if (i > 0) item.set(PDFName.of('Prev'), itemRefs[i - 1]);
    if (i < entries.length - 1) item.set(PDFName.of('Next'), itemRefs[i + 1]);
    ctx.assign(itemRefs[i], item);
  });
  ctx.assign(
    outlinesRef,
    ctx.obj({
      Type: 'Outlines',
      First: itemRefs[0],
      Last: itemRefs[itemRefs.length - 1],
      Count: PDFNumber.of(entries.length),
    }),
  );
  doc.catalog.set(PDFName.of('Outlines'), outlinesRef);
  doc.catalog.set(PDFName.of('PageMode'), PDFName.of('UseOutlines'));
}

// ---------------------------------------------------------------------------
// Split / extract / organize
// ---------------------------------------------------------------------------

/**
 * Create one PDF per group of 0-based page indices. Pages are copied with only what they draw (safe-copy.ts):
 * links to pages outside the group are dropped, links within it keep working.
 */
export async function splitPdf(bytes: Uint8Array, groups: number[][]): Promise<Uint8Array[]> {
  const src = await loadPdf(bytes);
  if (groups.length === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.splitNoRange');
  const results: Uint8Array[] = [];
  for (const group of groups) {
    assertIndices(group, src.getPageCount());
    const out = await newPdf();
    for (const page of copyPagesSafely(out, src, group)) out.addPage(page);
    results.push(await save(out));
  }
  return results;
}

export interface PagePlan {
  /** 0-based source page index. */
  index: number;
  /** Additional clockwise rotation in degrees (multiple of 90). */
  rotate?: number;
}

/** Rebuild the document with pages in the given order (omitted pages are deleted) and rotations applied. */
export async function organizePages(bytes: Uint8Array, plan: PagePlan[]): Promise<Uint8Array> {
  if (plan.length === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.needOnePage');
  const src = await loadPdf(bytes);
  assertIndices(
    plan.map((p) => p.index),
    src.getPageCount(),
  );
  const out = await newPdf();
  const copied = copyPagesSafely(
    out,
    src,
    plan.map((p) => p.index),
  );
  copied.forEach((page, i) => {
    const extra = plan[i].rotate ?? 0;
    if (extra % 90 !== 0) throw new PdfOpError('INVALID_INPUT', 'pdf.rotationStep');
    page.setRotation(degrees(normalizeRotation(page.getRotation().angle + extra)));
    out.addPage(page);
  });
  return save(out);
}

export interface AssembleEntry {
  /** Index into the `sources` array. */
  source: number;
  /** 0-based page index within that source. */
  index: number;
  /** Additional clockwise rotation (multiple of 90). */
  rotate?: number;
}

/**
 * Build a document from pages of one or more source PDFs in any order —
 * pages can be reordered, repeated, rotated or dropped. Used by Organize PDF.
 */
export async function assemblePages(sources: Uint8Array[], plan: AssembleEntry[]): Promise<Uint8Array> {
  if (plan.length === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.needOnePage');
  const docs = await Promise.all(sources.map((b) => loadPdf(b)));
  const out = await newPdf();
  // Copy each source's pages in one batch (preserves shared resources; a page placed twice gets two copies).
  const copied = new Map<number, PDFPage[]>();
  for (const [s, doc] of docs.entries()) {
    const wanted = plan.filter((e) => e.source === s).map((e) => e.index);
    if (wanted.length === 0) continue;
    assertIndices(wanted, doc.getPageCount());
    copied.set(s, copyPagesSafely(out, doc, wanted));
  }
  for (const entry of plan) {
    if (!docs[entry.source]) throw new PdfOpError('INVALID_INPUT', 'pdf.unknownSource');
    const page = copied.get(entry.source)!.shift()!;
    const extra = entry.rotate ?? 0;
    if (extra % 90 !== 0) throw new PdfOpError('INVALID_INPUT', 'pdf.rotationStep');
    if (extra) page.setRotation(degrees(normalizeRotation(page.getRotation().angle + extra)));
    out.addPage(page);
  }
  return save(out);
}

// ---------------------------------------------------------------------------
// Crop / resize
// ---------------------------------------------------------------------------

export interface CropOptions {
  /** Margins to trim, in points, measured on the page as displayed. */
  margins: Margins;
  /** 0-based pages to crop; omit for all. */
  pages?: number[];
}

export async function cropPdf(bytes: Uint8Array, { margins, pages }: CropOptions): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  const targets = pages ?? doc.getPageIndices();
  assertIndices(targets, doc.getPageCount());
  for (const i of targets) {
    const page = doc.getPage(i);
    const box = visualBox(page);
    const m = visualMarginsToUser(box.rotation, margins);
    const width = box.width - m.left - m.right;
    const height = box.height - m.top - m.bottom;
    if (width < 36 || height < 36) {
      throw new PdfOpError('INVALID_INPUT', 'pdf.marginsTooLarge', { page: i + 1 });
    }
    page.setCropBox(box.x0 + m.left, box.y0 + m.bottom, width, height);
  }
  return save(doc);
}

export interface ResizeOptions {
  size: PageSizeId;
  orientation?: 'auto' | 'portrait' | 'landscape';
}

/**
 * Change page size, scaling content proportionally and centring it. Content
 * and annotations are scaled with page.scale(); the page box is then expanded
 * around the scaled content (no content re-writing needed).
 */
export async function resizePdf(
  bytes: Uint8Array,
  { size, orientation = 'auto' }: ResizeOptions,
): Promise<Uint8Array> {
  const target = PAGE_SIZES[size];
  if (!target) throw new PdfOpError('INVALID_INPUT', 'pdf.unknownPageSize');
  const doc = await loadPdf(bytes);
  for (const page of doc.getPages()) {
    const box = visualBox(page);
    const landscape =
      orientation === 'landscape' || (orientation === 'auto' && box.visualWidth > box.visualHeight);
    let tw: number = landscape ? target.height : target.width;
    let th: number = landscape ? target.width : target.height;
    // Target in user space (swap for rotated pages).
    if (box.rotation === 90 || box.rotation === 270) [tw, th] = [th, tw];
    const s = Math.min(tw / box.width, th / box.height);
    page.scale(s, s);
    const { x, y, width, height } = page.getCropBox();
    const cx = x + width / 2;
    const cy = y + height / 2;
    page.setMediaBox(cx - tw / 2, cy - th / 2, tw, th);
    page.setCropBox(cx - tw / 2, cy - th / 2, tw, th);
  }
  return save(doc);
}

// ---------------------------------------------------------------------------
// Stamping: page numbers and watermarks
// ---------------------------------------------------------------------------

export type Position =
  'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';

export interface PageNumberOptions {
  position: Position;
  /** Pattern with {n} (page number) and {total}; e.g. "Page {n} of {total}". */
  format: string;
  /** Number printed on the first numbered page. */
  startAt?: number;
  /** 0-based index of the first page to number (earlier pages are skipped). */
  firstPage?: number;
  fontSize?: number;
  /** Distance from the page edge in points. */
  margin?: number;
  /** Optional header/footer text drawn opposite the numbers (same side of the page). */
  text?: string;
  /** Extra header/footer texts at any position. Supports {n}, {total} and {date}. */
  extraTexts?: { text: string; position: Position }[];
  color?: [number, number, number];
  /** Value for the {date} token (defaults to today, ISO yyyy-mm-dd). */
  date?: string;
  /** A standard font (Latin only) or a Font Library / uploaded face for any script; Helvetica when omitted. */
  font?: EmbeddedFont | FontFamily;
}

function hexToRgb(color: [number, number, number] | undefined) {
  const [r, g, b] = color ?? [0.2, 0.2, 0.25];
  return rgb(r, g, b);
}

/** The built-in fonts only encode Latin text (WinAnsi): say so instead of failing with a generic error. */
function assertFontText(font: { encodeText(text: string): unknown }, text: string) {
  try {
    font.encodeText(text.replace(/\n/g, ''));
  } catch (e) {
    throw e instanceof PdfOpError ? e : new PdfOpError('INVALID_INPUT', 'pdf.standardFontChars');
  }
}

const STANDARD_FONTS: Record<FontFamily, [StandardFonts, StandardFonts]> = {
  Helvetica: [StandardFonts.Helvetica, StandardFonts.HelveticaBold],
  Times: [StandardFonts.TimesRoman, StandardFonts.TimesRomanBold],
  Courier: [StandardFonts.Courier, StandardFonts.CourierBold],
};

/**
 * The stamp font: a standard font (Latin only), or a picked Font Library / uploaded face for any script.
 * `sample` is all the text to be drawn; a picked face must have its characters. Its encodeText writes
 * right-to-left lines as bidi runs in visual order (bidi.ts), as the editor's writer does, so page.drawText
 * can draw Arabic.
 */
async function stampFont(
  doc: PDFDocument,
  bold: boolean,
  sample: string,
  face: EmbeddedFont | FontFamily = 'Helvetica',
): Promise<PDFFont> {
  if (typeof face === 'string') return doc.embedFont(STANDARD_FONTS[face][bold ? 1 : 0]);
  const [{ default: fontkit }, { validateUploadedFont }] = await Promise.all([
    import('@pdf-lib/fontkit'),
    import('./font-validation'),
  ]);
  if (!face.library) validateUploadedFont(face.bytes);
  const parsed = fontkit.create(face.bytes);
  if (!('hasGlyphForCodePoint' in parsed)) throw new PdfOpError('UNSUPPORTED', 'pdf.customFontChars');
  doc.registerFontkit(fontkit);
  const font = await doc.embedFont(face.bytes, { subset: face.subset, features: shapingFeatures(parsed) });
  const bidi = isRtlText(sample) ? await loadBidi() : null;
  const encode = font.encodeText.bind(font);
  return Object.assign(Object.create(font) as PDFFont, {
    encodeText(text: string) {
      if ([...text].some((ch) => !/\s/.test(ch) && !parsed.hasGlyphForCodePoint(ch.codePointAt(0)!)))
        throw new PdfOpError('INVALID_INPUT', 'pdf.customFontChars');
      if (!bidi || !isRtlText(text)) return encode(text);
      return PDFHexString.of(
        visualRuns(bidi, text)
          .map((run) => encode(run).asString())
          .join(''),
      );
    },
  });
}

/** Draw text on a page using visual coordinates and alignment. */
function drawVisualText(
  page: PDFPage,
  text: string,
  opts: {
    font: Awaited<ReturnType<PDFDocument['embedFont']>>;
    size: number;
    position: Position;
    margin: number;
    color: ReturnType<typeof rgb>;
  },
) {
  assertFontText(opts.font, text);
  const box = visualBox(page);
  const textWidth = opts.font.widthOfTextAtSize(text, opts.size);
  const [vertical, horizontal] = opts.position.split('-') as ['top' | 'bottom', 'left' | 'center' | 'right'];
  const vx =
    horizontal === 'left'
      ? opts.margin
      : horizontal === 'right'
        ? box.visualWidth - opts.margin - textWidth
        : (box.visualWidth - textWidth) / 2;
  const vy = vertical === 'top' ? box.visualHeight - opts.margin - opts.size : opts.margin;
  const { x, y } = toUserSpace(box, vx, vy);
  page.drawText(text, {
    x,
    y,
    size: opts.size,
    font: opts.font,
    color: opts.color,
    rotate: degrees(box.rotation),
  });
}

export async function addPageNumbers(bytes: Uint8Array, options: PageNumberOptions): Promise<Uint8Array> {
  if (!options.format.includes('{n}')) {
    throw new PdfOpError('INVALID_INPUT', 'pdf.numberFormat');
  }
  const doc = await loadPdf(bytes);
  const sample = [options.format, options.text, ...(options.extraTexts ?? []).map((e) => e.text)].join(' ');
  const font = await stampFont(doc, false, sample, options.font);
  const pages = doc.getPages();
  const first = options.firstPage ?? 0;
  const startAt = options.startAt ?? 1;
  const total = pages.length - first + startAt - 1;
  const size = options.fontSize ?? 11;
  const margin = options.margin ?? 28;
  const color = hexToRgb(options.color);
  const date = options.date ?? new Date().toISOString().slice(0, 10);
  pages.forEach((page, i) => {
    if (i < first) return;
    const fill = (template: string) =>
      template
        .replaceAll('{n}', String(i - first + startAt))
        .replaceAll('{total}', String(total))
        .replaceAll('{date}', date);
    drawVisualText(page, fill(options.format), { font, size, position: options.position, margin, color });
    if (options.text) {
      const [vertical, horizontal] = options.position.split('-');
      const opposite = (horizontal === 'left' ? `${vertical}-right` : `${vertical}-left`) as Position;
      drawVisualText(page, fill(options.text), { font, size, position: opposite, margin, color });
    }
    for (const extra of options.extraTexts ?? []) {
      if (extra.text.trim())
        drawVisualText(page, fill(extra.text), { font, size, position: extra.position, margin, color });
    }
  });
  return save(doc);
}

interface WatermarkImage {
  bytes: Uint8Array;
  /** PNG keeps its transparency; JPEG has none. Convert other formats first. */
  type: 'image/png' | 'image/jpeg';
}

export interface WatermarkOptions {
  /** Text watermark. Ignored when `image` is set. */
  text?: string;
  /** Image watermark (a logo or stamp) instead of text. */
  image?: WatermarkImage;
  /** Image width as a fraction of the visual page width, 0.05–1 (default 0.4, or 0.2 when tiled). */
  imageScale?: number;
  fontSize?: number;
  /** 0–1 */
  opacity?: number;
  /** Degrees counter-clockwise on the visual page. */
  angle?: number;
  color?: [number, number, number];
  /** 'tile' repeats the mark across the whole page. */
  position?: 'center' | 'tile' | Position;
  /** 0-based pages; omit for all. */
  pages?: number[];
  /** Value for the {date} token (defaults to today, ISO yyyy-mm-dd). */
  date?: string;
  /** A standard font (Latin only, bold) or a Font Library / uploaded face for any script; Helvetica Bold when omitted. */
  font?: EmbeddedFont | FontFamily;
}

export async function addWatermark(bytes: Uint8Array, options: WatermarkOptions): Promise<Uint8Array> {
  const text = options.text?.trim() ?? '';
  const image = options.image;
  if (!image && !text) throw new PdfOpError('INVALID_INPUT', 'pdf.watermarkText');
  const doc = await loadPdf(bytes);
  let picture: Awaited<ReturnType<PDFDocument['embedPng']>> | undefined;
  if (image) {
    try {
      picture =
        image.type === 'image/png' ? await doc.embedPng(image.bytes) : await doc.embedJpg(image.bytes);
    } catch {
      throw new PdfOpError('UNSUPPORTED', 'pdf.watermarkImage');
    }
  }
  const font = picture ? undefined : await stampFont(doc, true, text, options.font);
  if (font) assertFontText(font, text);
  const size = options.fontSize ?? 48;
  const opacity = Math.min(1, Math.max(0.05, options.opacity ?? 0.2));
  const angle = options.angle ?? 45;
  const color = hexToRgb(options.color ?? [0.73, 0.1, 0.1]);
  const targets = options.pages ?? doc.getPageIndices();
  assertIndices(targets, doc.getPageCount());
  const date = options.date ?? new Date().toISOString().slice(0, 10);
  const rad = (angle * Math.PI) / 180;
  const position = options.position ?? 'center';
  for (const i of targets) {
    const page = doc.getPage(i);
    const box = visualBox(page);
    const label = text.replaceAll('{n}', String(i + 1)).replaceAll('{date}', date);
    // Size of the mark before rotation, in visual points.
    let w: number;
    let h: number;
    if (picture) {
      const fraction = Math.min(1, Math.max(0.05, options.imageScale ?? (position === 'tile' ? 0.2 : 0.4)));
      w = box.visualWidth * fraction;
      h = (w * picture.height) / picture.width;
    } else {
      w = font!.widthOfTextAtSize(label, size);
      h = size * 0.7;
    }
    // Draw the mark so its centre lands on the visual point (cx, cy).
    const drawAt = (cx: number, cy: number) => {
      const vx = cx - (Math.cos(rad) * w) / 2 + (Math.sin(rad) * h) / 2;
      const vy = cy - (Math.sin(rad) * w) / 2 - (Math.cos(rad) * h) / 2;
      const { x, y } = toUserSpace(box, vx, vy);
      const rotate = degrees(box.rotation + angle);
      if (picture) page.drawImage(picture, { x, y, width: w, height: h, rotate, opacity });
      else page.drawText(label, { x, y, size, font, color, opacity, rotate });
    };
    // Bounding box of the rotated image mark.
    const bw = w * Math.abs(Math.cos(rad)) + h * Math.abs(Math.sin(rad));
    const bh = w * Math.abs(Math.sin(rad)) + h * Math.abs(Math.cos(rad));
    if (position === 'tile') {
      const stepX = picture
        ? Math.max(bw * 1.5, 24)
        : Math.max(w * Math.abs(Math.cos(rad)) + size * 2, size * 4);
      const stepY = picture
        ? Math.max(bh * 1.5, 24)
        : Math.max(w * Math.abs(Math.sin(rad)) + size * 2.5, size * 3);
      for (let row = 0, cy = stepY / 2; cy < box.visualHeight + stepY / 2; row++, cy += stepY) {
        for (let cx = row % 2 ? stepX : stepX / 2; cx < box.visualWidth + stepX / 2; cx += stepX)
          drawAt(cx, cy);
      }
    } else if (position === 'center') {
      drawAt(box.visualWidth / 2, box.visualHeight / 2);
    } else {
      const [vertical, horizontal] = position.split('-');
      if (picture) {
        const m = IMAGE_WATERMARK_MARGIN;
        const cx =
          horizontal === 'left'
            ? m + bw / 2
            : horizontal === 'right'
              ? box.visualWidth - m - bw / 2
              : box.visualWidth / 2;
        drawAt(cx, vertical === 'top' ? box.visualHeight - m - bh / 2 : m + bh / 2);
      } else {
        const pad = 36 + w / 2;
        const cx =
          horizontal === 'left' ? pad : horizontal === 'right' ? box.visualWidth - pad : box.visualWidth / 2;
        const cy = vertical === 'top' ? box.visualHeight - 36 - size : 36 + size;
        drawAt(cx, cy);
      }
    }
  }
  return save(doc);
}

// ---------------------------------------------------------------------------
// Images → PDF
// ---------------------------------------------------------------------------

export interface ImageInput {
  bytes: Uint8Array;
  /** Only JPEG and PNG can be embedded; convert other formats first. */
  type: 'image/jpeg' | 'image/png';
  /** Extra clockwise rotation chosen by the user. */
  rotation?: 0 | 90 | 180 | 270;
  /** Pixels per inch the image is laid out at when the page fits the image (scans); 96 when absent. */
  dpi?: number;
}

export interface ImagesToPdfOptions {
  /** 'fit' = page matches each image; otherwise a fixed paper size. */
  pageSize: 'fit' | PageSizeId;
  orientation?: 'auto' | 'portrait' | 'landscape';
  /** Margin in mm. */
  marginMm?: number;
  /** On fixed paper sizes: 'contain' shows the whole image, 'cover' fills the area and crops the overflow. */
  fit?: 'contain' | 'cover';
}

export async function imagesToPdf(images: ImageInput[], options: ImagesToPdfOptions): Promise<Uint8Array> {
  if (images.length === 0) throw new PdfOpError('INVALID_INPUT', 'pdf.noImages');
  const doc = await newPdf();
  const margin = (options.marginMm ?? 0) * MM_TO_PT;
  for (const img of images) {
    let embedded;
    try {
      embedded = img.type === 'image/png' ? await doc.embedPng(img.bytes) : await doc.embedJpg(img.bytes);
    } catch {
      throw new PdfOpError('UNSUPPORTED', 'pdf.imageUnreadable');
    }
    // 96 DPI → points. Rotated by 90/270 the image occupies a swapped box.
    const rotation = ((img.rotation ?? 0) % 360) as 0 | 90 | 180 | 270;
    const sideways = rotation === 90 || rotation === 270;
    const toPoints = 72 / (img.dpi && img.dpi > 0 ? img.dpi : 96);
    const iw = embedded.width * toPoints;
    const ih = embedded.height * toPoints;
    const vw = sideways ? ih : iw;
    const vh = sideways ? iw : ih;
    let pw: number;
    let ph: number;
    if (options.pageSize === 'fit') {
      pw = vw + margin * 2;
      ph = vh + margin * 2;
    } else {
      const paper = PAGE_SIZES[options.pageSize];
      const landscape =
        options.orientation === 'landscape' || ((options.orientation ?? 'auto') === 'auto' && vw > vh);
      pw = landscape ? paper.height : paper.width;
      ph = landscape ? paper.width : paper.height;
    }
    const page = doc.addPage([pw, ph]);
    const maxW = pw - margin * 2;
    const maxH = ph - margin * 2;
    const cover = options.pageSize !== 'fit' && options.fit === 'cover';
    const scale =
      options.pageSize === 'fit'
        ? 1
        : cover
          ? Math.max(maxW / vw, maxH / vh)
          : Math.min(maxW / vw, maxH / vh);
    // Visual box of the (rotated) image, centred in the content area.
    const bw = vw * scale;
    const bh = vh * scale;
    const bx = (pw - bw) / 2;
    const by = (ph - bh) / 2;
    // Unrotated draw size, and the origin that puts the rotated image into the box
    // (pdf-lib rotates counter-clockwise about the origin; we rotate clockwise).
    const dw = iw * scale;
    const dh = ih * scale;
    const origin =
      rotation === 90
        ? { x: bx, y: by + bh }
        : rotation === 180
          ? { x: bx + bw, y: by + bh }
          : rotation === 270
            ? { x: bx + bw, y: by }
            : { x: bx, y: by };
    if (cover) {
      page.pushOperators(pushGraphicsState(), rectangle(margin, margin, maxW, maxH), clip(), endPath());
    }
    page.drawImage(embedded, { ...origin, width: dw, height: dh, rotate: degrees(-rotation) });
    if (cover) page.pushOperators(popGraphicsState());
  }
  return save(doc);
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export interface PdfMetadata {
  title?: string;
  author?: string;
  subject?: string;
  keywords?: string;
  creator?: string;
  producer?: string;
  creationDate?: string;
  modificationDate?: string;
  hasXmp: boolean;
  pageCount: number;
}

export async function readMetadata(bytes: Uint8Array): Promise<PdfMetadata> {
  const doc = await loadPdf(bytes);
  const opt = (fn: () => string | Date | undefined) => {
    try {
      const v = fn();
      return v instanceof Date ? v.toISOString() : v || undefined;
    } catch {
      return undefined;
    }
  };
  return {
    title: opt(() => doc.getTitle()),
    author: opt(() => doc.getAuthor()),
    subject: opt(() => doc.getSubject()),
    keywords: opt(() => doc.getKeywords()),
    creator: opt(() => doc.getCreator()),
    producer: opt(() => doc.getProducer()),
    creationDate: opt(() => doc.getCreationDate()),
    modificationDate: opt(() => doc.getModificationDate()),
    hasXmp: doc.catalog.has(PDFName.of('Metadata')),
    pageCount: doc.getPageCount(),
  };
}

export interface MetadataUpdate {
  /** Remove every Info field and the XMP packet. */
  removeAll?: boolean;
  /** Fields to set (empty string removes the field). */
  set?: Partial<Record<'title' | 'author' | 'subject' | 'keywords', string>>;
}

export async function updateMetadata(bytes: Uint8Array, update: MetadataUpdate): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  const infoRef = doc.context.trailerInfo.Info;
  const info = infoRef ? doc.context.lookup(infoRef, PDFDict) : undefined;
  if (update.removeAll) {
    if (info) for (const key of info.keys()) info.delete(key);
    doc.catalog.delete(PDFName.of('Metadata')); // the packet itself goes when saving (nothing refers to it)
  }
  const keys = { title: 'Title', author: 'Author', subject: 'Subject', keywords: 'Keywords' } as const;
  for (const [field, value] of Object.entries(update.set ?? {}) as [keyof typeof keys, string][]) {
    if (value === undefined) continue;
    if (value === '') info?.delete(PDFName.of(keys[field]));
    else if (info) info.set(PDFName.of(keys[field]), PDFHexString.fromText(value));
    else if (field === 'title') doc.setTitle(value);
    else if (field === 'author') doc.setAuthor(value);
    else if (field === 'subject') doc.setSubject(value);
    else doc.setKeywords([value]);
  }
  return save(doc);
}
