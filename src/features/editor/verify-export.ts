/**
 * Runtime check of an exported edit (plan step S24): reopen the OUTPUT with pdf.js and make sure each text
 * object came out where, at what size and in which font the editor showed it. Pure apart from reading the
 * pdf.js documents it is given, so the main thread passes the pdf.js it already loaded (render.ts openPdf)
 * and nothing here imports pdf.js at runtime.
 *
 * Only the pages of the checked objects are read. Nothing is logged: the messages are returned for the UI,
 * and may quote the object's own short text.
 */
import type { PDFDocumentProxy, PDFPageProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { fmt } from '@/i18n/format';
import { formatNumber } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/editor';
import {
  BASELINE,
  LINE_HEIGHT,
  TEXT_PADDING,
  isRtlText,
  lineLayout,
  mixesPdfFont,
  paragraphEnds,
  wrapText,
  type EditorObject,
  type TextObject,
} from '@/lib/pdf/editor-model';
import { turn } from '@/lib/pdf/local-edit';
import { fittedText, localLayoutOf, textMeasure } from './fonts';
import type { EditorMessages } from './messages';

/** What the check needs of a pdf.js document: a real PDFDocumentProxy satisfies it. */
export type PdfSource = Pick<PDFDocumentProxy, 'getPage'>;
type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');

export interface VerifyOptions {
  /**
   * The document before the export. Pass it for edits that replace existing text: a covered original stays
   * in the file, so without it an export that wrote nothing would still "find" the text. Objects whose
   * `removal.method` is 'content' (original removed from the file) are checked without it.
   */
  original?: PdfSource;
  /** Largest distance in points between the expected and the found start of a line. Default 1. */
  positionTolerance?: number;
  /** Largest size difference in points. Default 0.01. */
  sizeTolerance?: number;
  /** The messages in the page language (`verify` of the editor strings) and its locale; English by default. */
  messages?: EditorMessages['verify'];
  locale?: string;
}

/** The language of the messages one check writes. */
interface Words {
  t: EditorMessages['verify'];
  locale: string;
}

interface TextCheck {
  id: string;
  /** 0-based page index. */
  page: number;
  /** not-checked: nothing could be verified (right-to-left text, unreadable font); see notes. */
  status: 'ok' | 'problem' | 'not-checked';
  ok: boolean;
  /** User-facing messages. */
  problems: string[];
  /** What was left unchecked, for the UI to say honestly. */
  notes: string[];
}

export interface TextExportReport {
  /** No problems were found. Only say "verified" in the UI when `checked` is above 0. */
  ok: boolean;
  /** Text objects actually verified (ok or problem). */
  checked: number;
  notChecked: number;
  /** All user-facing problem messages, in object order. */
  problems: string[];
  results: TextCheck[];
}

/** A pdf.js text item in visual page points (top-left origin, /Rotate and the crop box applied). */
interface Item {
  compact: string;
  x: number;
  y: number;
  /** The direction of its baseline (unit vector, visual points): a turned line runs along it. */
  dir: [number, number];
  size: number;
  fontId: string;
  eol: boolean;
}
interface PageText {
  page: PDFPageProxy;
  items: Item[];
}
/** One expected line in visual points, with the text it must contain. */
interface Line {
  index: number;
  text: string;
  x: number;
  y: number;
  /** A locally edited line starts in its first glyph's own font and size (local-edit.ts), not the object's. */
  size?: number;
  fonts?: { name: string; exact: boolean }[];
}
/** A run of items that spells one line. */
type Found = Item[];

const compact = (s: string) => s.normalize('NFKC').replace(/\s+/g, '');
const round = (n: number, step = 100) => Math.round(n * step) / step;

async function readPage(doc: PdfSource, index: number, withFonts: boolean): Promise<PageText> {
  const page = await doc.getPage(index + 1);
  // Fonts reach page.commonObjs (and their names) only once the operator list has been read.
  if (withFonts) await page.getOperatorList();
  const viewport = page.getViewport({ scale: 1 });
  const items: Item[] = [];
  for (const item of (await page.getTextContent()).items) {
    if (!('str' in item) || !compact(item.str)) continue;
    const t = item.transform as number[];
    const [x, y] = viewport.convertToViewportPoint(t[4], t[5]);
    const [ax, ay] = viewport.convertToViewportPoint(t[4] + t[0], t[5] + t[1]);
    const along = Math.hypot(ax - x, ay - y) || 1;
    items.push({
      compact: compact(item.str),
      x,
      y,
      dir: [(ax - x) / along, (ay - y) / along],
      // The height across the baseline: slanted (synthetic italic) text keeps its size.
      size: Math.abs(t[0] * t[3] - t[1] * t[2]) / (Math.hypot(t[0], t[1]) || 1),
      fontId: item.fontName,
      eol: item.hasEOL,
    });
  }
  return { page, items };
}

/** The font's /BaseFont as pdf.js read it, or undefined when it never arrived. */
function fontName(page: PDFPageProxy, id: string): Promise<string | undefined> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(undefined), 3000);
    try {
      page.commonObjs.get(id, (font?: { name?: string }) => {
        clearTimeout(timer);
        resolve(font?.name);
      });
    } catch {
      clearTimeout(timer);
      resolve(undefined);
    }
  });
}

/** Where each wrapped line of a text object starts, as the export lays it out (see edit.ts writeText). */
function expectedLines(o: TextObject): Line[] {
  // Edited inside its lines (local-edit.ts): each changed line was written whole, in reading order, at its glyph
  // positions; the other lines are the page's own glyphs, untouched.
  const local = localLayoutOf(o);
  if (local)
    return local.edits.flatMap((e) => {
      const line = local.lines[e.line];
      const first = line.text.search(/\S/);
      if (first < 0) return [];
      const glyph = line.glyphs[first];
      const font = glyph ? o.source!.fonts[glyph[0]] : undefined;
      // Rotated text: its frame turns about the object's centre (the preview and the export do the same).
      const [x, y] = turn(
        line.xs[first],
        line.baseline - (font?.rise ?? 0),
        o.rotation ?? 0,
        o.x + o.w / 2,
        o.y + o.h / 2,
      );
      const start = { index: e.line, text: line.text, x, y };
      // Kept glyphs: the source font as named in the file (Type3 fonts have no name to compare).
      if (font)
        return [{ ...start, size: font.size, fonts: font.name ? [{ name: font.name, exact: false }] : [] }];
      const face = line.styles?.[first];
      return [face ? { ...start, size: face.size } : start];
    });
  const measure = textMeasure(o);
  const lines = wrapText(o.text, o.w, o.size, measure);
  const ends = o.align === 'justify' ? paragraphEnds(o.text, o.w, o.size, measure) : [];
  const angle = (((o.rotation ?? 0) % 360) * Math.PI) / 180;
  const [cx, cy] = [o.x + o.w / 2, o.y + o.h / 2];
  const inner = o.w - TEXT_PADDING * 2;
  return lines.flatMap((text, index) => {
    if (!compact(text)) return [];
    const { dx, gap } = lineLayout(o.align, inner, measure(text, o.size), text, ends[index] ?? true);
    // pdf.js starts an item at its first visible glyph: leading spaces (with their Tc, Tw and justified gap) are before it.
    const lead = /^\s+/.exec(text)?.[0] ?? '';
    const indent = lead
      ? measure(`${lead}x`, o.size) - measure('x', o.size) + gap * (lead.split(' ').length - 1)
      : 0;
    const x = o.x + TEXT_PADDING + dx + indent;
    const y = o.y + TEXT_PADDING + index * o.size * (o.lineHeight ?? LINE_HEIGHT) + o.size * BASELINE;
    // A rotated object turns clockwise about its centre (y grows down, so this is the plain rotation).
    const [px, py] = [x - cx, y - cy];
    return [
      {
        index,
        text,
        x: cx + px * Math.cos(angle) - py * Math.sin(angle),
        y: cy + px * Math.sin(angle) + py * Math.cos(angle),
      },
    ];
  });
}

/**
 * Every run of consecutive items on one line of the page that spells `text` (whitespace aside: pdf.js
 * splits a line at wide gaps, justified lines included).
 */
function spelling(items: readonly Item[], text: string, size = 0): Found[] {
  const want = compact(text);
  const found: Found[] = [];
  for (let start = 0; start < items.length; start++) {
    let got = '';
    for (let k = start; k < items.length; k++) {
      if (k > start && items[k - 1].eol) break;
      // A superscript between the pieces of the line (an edit in place keeps it where it was) is not part of it:
      // off the line's baseline, across its direction (a turned line runs down or across the page).
      const [dx, dy] = items[start].dir;
      if (
        k > start &&
        size &&
        Math.abs((items[k].y - items[start].y) * dx - (items[k].x - items[start].x) * dy) > size * 0.3
      )
        continue;
      got += items[k].compact;
      if (!want.startsWith(got)) break;
      if (got === want) {
        found.push(items.slice(start, k + 1));
        break;
      }
    }
  }
  return found;
}

const apart = (a: Item, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

/** `found` minus the runs the original already had at the same place (one for one). */
function fresh(found: Found[], before: Found[]): Found[] {
  const unmatched = [...before];
  return found.filter((run) => {
    const i = unmatched.findIndex((b) => apart(b[0], run[0]) < 0.05);
    if (i < 0) return true;
    unmatched.splice(i, 1);
    return false;
  });
}

const alnum = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// pdf.js names a Type0 font by its encoding too ("Arial-Identity-H") in one document and not in another.
const untagged = (name: string) => name.replace(/^[A-Z]{6}\+/, '').replace(/-Identity-[HV]$/, '');

/**
 * The font name the PDF should now show for this object: the name pdf.js gave the original font (not
 * /BaseFont, which it does not always report: a Type0 font comes back under its descendant's name), or the
 * family written.
 */
function expectedFonts(o: TextObject): { name: string; exact: boolean }[] {
  const own = o.pdfFont && (o.pdfFont.pdfjsName || o.sourceFont);
  // A line written in several fonts starts in any of them.
  const owns = [own, ...(o.otherFonts ?? []).map((f) => f.pdfjsName)]
    .filter((name): name is string => !!name)
    .map((name) => ({ name, exact: true }));
  if (o.fontStatus === 'exact' && o.pdfFont) return own ? owns : [];
  const standIn = { name: o.embeddedFont?.name ?? o.font, exact: false };
  return own && mixesPdfFont(o) ? [...owns, standIn] : [standIn];
}

const sameFont = (found: string, want: { name: string; exact: boolean }) =>
  want.exact
    ? untagged(found) === untagged(want.name)
    : alnum(found).includes(alnum(untagged(want.name))) || alnum(untagged(want.name)).includes(alnum(found));

const quote = ({ t }: Words, text: string) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return fmt(t.quote, { text: flat.length > 24 ? `${flat.slice(0, 23)}…` : flat });
};
// "+ 0" turns -0 into 0.
const pt = ({ t, locale }: Words, n: number) =>
  fmt(t.points, { n: formatNumber(locale, round(n, 10) + 0, { useGrouping: false }) });

async function checkObject(
  set: TextObject,
  out: PageText,
  before: PageText | undefined,
  tolerance: { position: number; size: number },
  words: Words,
): Promise<TextCheck> {
  const { t } = words;
  const result: TextCheck = { id: set.id, page: set.page, status: 'ok', ok: true, problems: [], notes: [] };
  // Unchanged (local-edit.ts): nothing was written; the page keeps its own glyphs.
  if (localLayoutOf(set)?.edits.length === 0) return result;
  let lines: Line[];
  // The text as written: at the size its overflow mode fits it to.
  let o = set;
  try {
    o = fittedText(set);
    lines = expectedLines(o);
  } catch {
    return { ...result, status: 'not-checked', ok: false, notes: [t.noLayout] };
  }
  // One message per kind of problem, from the first line that has it.
  const text = quote(words, o.text);
  const found = new Map<string, string>();
  const problem = (kind: string, line: Line, message: string) => {
    if (!found.has(kind)) {
      const where =
        lines.length > 1
          ? fmt(t.whereLine, { page: o.page + 1, text, line: line.index + 1 })
          : fmt(t.where, { page: o.page + 1, text });
      found.set(kind, fmt(t.problem, { where, message }));
    }
  };
  const fonts = expectedFonts(o);
  let verified = 0;
  let fontUnread = false;
  for (const line of lines) {
    if (isRtlText(line.text)) {
      if (!result.notes.length) result.notes.push(t.rtl);
      continue;
    }
    verified++;
    const was = before ? spelling(before.items, line.text, line.size ?? o.size) : [];
    const now = fresh(spelling(out.items, line.text, line.size ?? o.size), was);
    if (!now.length) {
      problem('missing', line, t.missing);
      continue;
    }
    // ponytail: nearest new run wins; two objects with the same line at the same place stand in for each other.
    const best = now.reduce((a, b) => (apart(b[0], line) < apart(a[0], line) ? b : a));
    const off = apart(best[0], line);
    if (off > tolerance.position)
      problem(
        'moved',
        line,
        fmt(t.moved, {
          distance: pt(words, off),
          across: pt(words, best[0].x - line.x),
          down: pt(words, best[0].y - line.y),
        }),
      );
    const size = line.size ?? o.size;
    if (Math.abs(best[0].size - size) > tolerance.size)
      problem('size', line, fmt(t.size, { actual: pt(words, best[0].size), expected: pt(words, size) }));
    const want = line.fonts ?? fonts;
    if (want.length) {
      const name = await fontName(out.page, best[0].fontId);
      if (name === undefined) fontUnread = true;
      else if (!want.some((f) => sameFont(name, f)))
        problem('font', line, fmt(t.font, { actual: untagged(name), expected: untagged(want[0].name) }));
    }
  }
  if (!fonts.length) result.notes.push(t.noFontName);
  if (fontUnread) result.notes.push(t.fontUnread);
  result.problems = [...found.values()];
  if (result.problems.length) return { ...result, status: 'problem', ok: false };
  if (!verified) return { ...result, status: 'not-checked', ok: false };
  return result;
}

/**
 * Check every non-empty text object of `objects` against the exported document `output`: each wrapped
 * line must be found in the page's text, starting within the tolerance of where the export puts it, at the
 * object's size, in the font it asked for (exact: the PDF's own /BaseFont; matched or fallback: the family
 * it embedded). Objects of other types are ignored.
 */
export async function verifyTextExport(
  output: PdfSource,
  objects: readonly EditorObject[],
  options: VerifyOptions = {},
): Promise<TextExportReport> {
  const texts = objects.filter((o): o is TextObject => o.type === 'text' && o.text.trim() !== '');
  const tolerance = { position: options.positionTolerance ?? 1, size: options.sizeTolerance ?? 0.01 };
  const words: Words = { t: options.messages ?? en.verify, locale: options.locale ?? 'en' };
  const outPages = new Map<number, Promise<PageText>>();
  const beforePages = new Map<number, Promise<PageText>>();
  const page = (cache: typeof outPages, doc: PdfSource, index: number, fonts: boolean) => {
    if (!cache.has(index)) cache.set(index, readPage(doc, index, fonts));
    return cache.get(index)!;
  };

  const results: TextCheck[] = [];
  for (const o of texts) {
    try {
      const out = await page(outPages, output, o.page, true);
      // A replacement whose original was removed from the file (S26) has nothing of the original to discount.
      const covered = o.removal?.method !== 'content';
      const before =
        options.original && covered ? await page(beforePages, options.original, o.page, false) : undefined;
      results.push(await checkObject(o, out, before, tolerance, words));
    } catch {
      results.push({
        id: o.id,
        page: o.page,
        status: 'problem',
        ok: false,
        problems: [
          fmt(words.t.problem, {
            where: fmt(words.t.where, { page: o.page + 1, text: quote(words, o.text) }),
            message: words.t.unreadable,
          }),
        ],
        notes: [],
      });
    }
  }
  const problems = results.flatMap((r) => r.problems);
  return {
    ok: problems.length === 0,
    checked: results.filter((r) => r.status !== 'not-checked').length,
    notChecked: results.filter((r) => r.status === 'not-checked').length,
    problems,
    results,
  };
}

/**
 * The same check from bytes, for tests and tools without a loaded document: opens both files with the
 * pdf.js module the caller already has (never loads its own) and closes them again.
 */
export async function verifyTextExportBytes(
  pdfjs: Pick<PdfJs, 'getDocument'>,
  files: { output: Uint8Array; original?: Uint8Array },
  objects: readonly EditorObject[],
  options: Omit<VerifyOptions, 'original'> = {},
  documentOptions: Record<string, unknown> = {},
): Promise<TextExportReport> {
  const open = (bytes: Uint8Array) =>
    pdfjs.getDocument({ data: new Uint8Array(bytes), ...documentOptions }).promise;
  const output = await open(files.output);
  const original = files.original ? await open(files.original) : undefined;
  try {
    return await verifyTextExport(output, objects, { ...options, original });
  } finally {
    await output.loadingTask.destroy();
    await original?.loadingTask.destroy();
  }
}
