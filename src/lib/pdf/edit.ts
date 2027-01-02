import fontkit from '@pdf-lib/fontkit';
import type { Bidi } from 'bidi-js';
import type { ErrorKey, ErrorParams } from '@/i18n/errors';
import { validateUploadedFont } from './font-validation';
import {
  beginText,
  BlendMode,
  cmyk,
  concatTransformationMatrix,
  endText,
  grayscale,
  LineCapStyle,
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFOperator,
  PDFOperatorNames,
  PDFRef,
  PDFString,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setCharacterSpacing,
  setCharacterSqueeze,
  setFillingColor,
  setFontAndSize,
  setGraphicsState,
  setLineWidth,
  setStrokingColor,
  setTextRenderingMode,
  setTextMatrix,
  setTextRise,
  showText,
  StandardFontEmbedder,
  StandardFonts,
  type Color,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import {
  BASELINE,
  fitText,
  hexToRgb,
  inkPath,
  isRtlText,
  lineLayout,
  LINE_HEIGHT,
  linkError,
  linkUri,
  missingExactChars,
  mixesPdfFont,
  ownFonts,
  ownGlyphPieces,
  paragraphEnds,
  SPACE_GAP,
  styledMeasure,
  TEXT_PADDING,
  wrapText,
  type Box,
  type EditorObject,
  type EmbeddedFont,
  type FontFamily,
  type ImageObject,
  type RemovalTarget,
  type SourceGlyph,
  type TextFill,
  type TextObject,
  type TextPaint,
  type WhiteoutObject,
} from './editor-model';
import { toUserSpace, visualBox, type VisualBox } from './geometry';
import { loadPdf, PdfOpError } from './ops';
import { loadBidi, shapingFeatures, visualRuns } from './bidi';
import { glyphWidth, readFontDescriptor, reusableGlyphs } from './pdf-fonts';
import {
  coverShift,
  faceKern,
  layoutOverflow,
  localLayout,
  restyled,
  type Face,
  type LocalLayout,
  type LocalLine,
} from './local-edit';
import { changeImages, IMAGE_REFUSED, type ImageChange } from './page-images';
import { changeShapes, SHAPE_REFUSED } from './page-shapes';
import { shapeChanges } from './shape-objects';
import { KEPT, removeText, substituteText, type AddedGlyph, type Substitution } from './remove-text';

const color = (hex: string) => {
  const { r, g, b } = hexToRgb(hex);
  return rgb(r, g, b);
};

const FONT_NAMES: Record<FontFamily, [StandardFonts, StandardFonts, StandardFonts, StandardFonts]> = {
  // regular, bold, italic, bold-italic
  Helvetica: [
    StandardFonts.Helvetica,
    StandardFonts.HelveticaBold,
    StandardFonts.HelveticaOblique,
    StandardFonts.HelveticaBoldOblique,
  ],
  Times: [
    StandardFonts.TimesRoman,
    StandardFonts.TimesRomanBold,
    StandardFonts.TimesRomanItalic,
    StandardFonts.TimesRomanBoldItalic,
  ],
  Courier: [
    StandardFonts.Courier,
    StandardFonts.CourierBold,
    StandardFonts.CourierOblique,
    StandardFonts.CourierBoldOblique,
  ],
};

export function standardFontName(font: FontFamily, bold: boolean, italic: boolean): StandardFonts {
  return FONT_NAMES[font][(bold ? 1 : 0) + (italic ? 2 : 0)];
}

/**
 * Wrap the page's existing content in q … Q so graphics state it leaves
 * behind (an unbalanced transform, clip or colour) can't distort what we add.
 */
export function isolatePageContent(doc: PDFDocument, page: PDFPage): void {
  const current = page.node.get(PDFName.of('Contents'));
  if (!current) return;
  const open = doc.context.register(doc.context.stream('q'));
  const close = doc.context.register(doc.context.stream('Q'));
  const resolved = doc.context.lookup(current);
  if (resolved instanceof PDFArray) {
    resolved.insert(0, open);
    resolved.push(close);
  } else {
    page.node.set(PDFName.of('Contents'), doc.context.obj([open, current, close]));
  }
}

/** Matrix mapping visual coordinates (bottom-left origin, y up) to the page's user space. */
export function visualMatrix(box: VisualBox): [number, number, number, number, number, number] {
  const { x0, y0, width: W, height: H, rotation } = box;
  switch (rotation) {
    case 90:
      return [0, 1, -1, 0, x0 + W, y0];
    case 180:
      return [-1, 0, 0, -1, x0 + W, y0 + H];
    case 270:
      return [0, -1, 1, 0, x0, y0 + H];
    default:
      return [1, 0, 0, 1, x0, y0];
  }
}

/** Clockwise rotation (screen) about a centre, expressed in y-up coordinates. */
function rotateAbout(page: PDFPage, cx: number, cy: number, degreesCw: number): void {
  const t = (-degreesCw * Math.PI) / 180;
  const a = Math.cos(t);
  const b = Math.sin(t);
  const c = -Math.sin(t);
  const d = Math.cos(t);
  page.pushOperators(concatTransformationMatrix(a, b, c, d, cx - a * cx - c * cy, cy - b * cx - d * cy));
}

const standardEmbedders = new Map<string, StandardFontEmbedder>();

/**
 * Advance of text in a standard font, WITHOUT kerning: a Tj of the WinAnsi codes advances exactly this
 * (pdf-lib's widthOfTextAtSize adds AFM kerning, which no Tj applies). Throws for characters the font
 * cannot encode.
 */
export function standardTextWidth(name: StandardFonts, text: string, size: number): number {
  let e = standardEmbedders.get(name);
  if (!e) {
    e = StandardFontEmbedder.for(name as unknown as Parameters<typeof StandardFontEmbedder.for>[0]);
    standardEmbedders.set(name, e);
  }
  let width = 0;
  for (const ch of text)
    width += e.font.getWidthOfGlyph(e.encoding.encodeUnicodeCodePoint(ch.codePointAt(0)!).name) || 0;
  return (width * size) / 1000;
}

/** A font as the text writer uses it. */
interface WriterFont {
  ref: PDFRef;
  /** Shown bytes of a piece of text, with no spacing. */
  encode(text: string): PDFHexString;
  /** Advance of text at size 1 without Tc, Tw or kerning: what a Tj of encode(text) moves. */
  width(text: string): number;
  /** Characters the font cannot write. */
  missing(text: string): string[];
  /** False when the font has no space glyph: spaces are then written as TJ gaps of SPACE_GAP. */
  hasSpace: boolean;
  /** Message when text has characters the font cannot write. */
  error: { key: ErrorKey; params?: ErrorParams };
  /** A mixed text (mixesPdfFont): the pieces of a line and the font each is written in. */
  pieces?: (text: string) => { font: WriterFont; text: string }[];
}

const chars = (text: string) => [...new Set(text.replace(/\n/g, ''))];

function standardWriter(font: PDFFont, name: StandardFonts): WriterFont {
  return {
    ref: font.ref,
    encode: (text) => font.encodeText(text),
    width: (text) => standardTextWidth(name, text, 1),
    missing: (text) =>
      chars(text).filter((ch) => {
        try {
          font.encodeText(ch);
          return false;
        } catch {
          return true;
        }
      }),
    hasSpace: true,
    error: { key: 'pdf.standardFontChars' },
  };
}

function customWriter(font: PDFFont, parsed: ReturnType<typeof fontkit.create>): WriterFont {
  return {
    ref: font.ref,
    encode: (text) => font.encodeText(text),
    width: (text) => font.widthOfTextAtSize(text, 1),
    missing: (text) =>
      'hasGlyphForCodePoint' in parsed
        ? chars(text).filter((ch) => !parsed.hasGlyphForCodePoint(ch.codePointAt(0)!))
        : chars(text),
    hasSpace: true,
    error: { key: 'pdf.customFontChars' },
  };
}

/**
 * A text written in several fonts: each character in the first of the PDF's own fonts that has it, the rest in
 * the stand-in face, if any (see ownGlyphPieces). Its width is the sum of the pieces', exactly as the editor
 * measures it.
 */
function mixedWriter(owns: OriginalWriter[], standIn?: WriterFont): WriterFont {
  const pieces = (text: string) =>
    ownGlyphPieces(
      text,
      owns.map((f) => f.has),
      !!standIn,
    ).map((p) => ({ font: owns[p.font] ?? standIn!, text: p.text }));
  return {
    ...(standIn ?? owns[0]),
    width: (text) => pieces(text).reduce((w, p) => w + p.font.width(p.text), 0),
    missing: (text) =>
      standIn
        ? standIn.missing(
            pieces(text)
              .filter((p) => p.font === standIn)
              .map((p) => p.text)
              .join(''),
          )
        : missingExactChars(text, (ch) => owns.some((f) => f.has(ch))),
    pieces,
  };
}

type OriginalWriter = WriterFont & { has: (ch: string) => boolean };

/** The source PDF's own font resource, written with its own character codes (EXACT). */
function originalWriter(dict: PDFDict, ref: PDFRef, resourceName: string): OriginalWriter | null {
  const d = readFontDescriptor(dict, resourceName, ref);
  const glyphs = reusableGlyphs(d);
  if (!glyphs.size) return null;
  const digits = d.bytesPerCode * 2;
  return {
    ref,
    encode: (text) =>
      PDFHexString.of([...text].map((ch) => glyphs.get(ch)![0].toString(16).padStart(digits, '0')).join('')),
    width: (text) => {
      let width = 0;
      for (const ch of text) width += glyphs.get(ch)?.[1] ?? (ch === ' ' ? SPACE_GAP : 0);
      return width;
    },
    missing: (text) => missingExactChars(text, (ch) => glyphs.has(ch)),
    has: (ch) => glyphs.has(ch),
    hasSpace: glyphs.has(' '),
    error: d.baseFont.display
      ? { key: 'pdf.originalFontCharsNamed', params: { font: d.baseFont.display } }
      : { key: 'pdf.originalFontChars' },
  };
}

/** A colour as written: its original colour space and components while unchanged, else RGB from the hex. */
function pdfColor(fill: TextFill | undefined, hex: string): Color {
  const comps = (fill?.comps ?? []).map((v) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0)));
  if (fill?.space === 'gray' && comps.length === 1) return grayscale(comps[0]);
  if (fill?.space === 'rgb' && comps.length === 3) return rgb(comps[0], comps[1], comps[2]);
  if (fill?.space === 'cmyk' && comps.length === 4) return cmyk(comps[0], comps[1], comps[2], comps[3]);
  return color(hex);
}

/** The text matrix's slant (synthetic italic), bounded like detection; 0 for upright glyphs. */
const slant = (o: TextObject) => (Number.isFinite(o.skew) ? Math.max(-0.5, Math.min(0.5, o.skew!)) : 0);

const textColor = (o: TextObject): Color => pdfColor(o.fill, o.color);

/** The paint of a text object as a whole. */
const paintOfText = (o: TextObject): TextPaint => ({
  color: o.color,
  fill: o.fill,
  ...(o.outline ? { outline: o.outline } : {}),
});

/** Fill colour, and the render mode, stroke colour and line width of outlined text (render modes 1 and 2). */
function paintOps(p: TextPaint): PDFOperator[] {
  const ops = [setFillingColor(pdfColor(p.fill, p.color))];
  const outline = p.outline;
  if (!outline) return [...ops, setTextRenderingMode(0)];
  const width = Number.isFinite(outline.width) && outline.width >= 0 ? outline.width : 1;
  return [
    ...ops,
    setStrokingColor(pdfColor(outline.stroke, outline.color)),
    setLineWidth(width),
    setTextRenderingMode(outline.mode),
  ];
}

/**
 * One line of text: BT, Tf, Tm, Tc, Tz, then Tj, or TJ when spaces need extra room (word spacing, a
 * justified gap, or a font without a space glyph), then ET. Right-to-left lines are one Tj: their
 * words cannot be placed one by one yet.
 */
function showLine(
  doc: PDFDocument,
  font: WriterFont,
  keyOf: (font: WriterFont) => PDFName,
  o: TextObject,
  x: number,
  y: number,
  line: string,
  gap: number,
  bidi: Bidi | null,
): PDFOperator[] {
  // A zero, negative or non-finite Tz (damaged input) is written as normal width, never as an infinite TJ gap.
  const hScale = Number.isFinite(o.hScale) && o.hScale! > 0 ? o.hScale! : 100;
  const scale = hScale / 100;
  const tc = o.letterSpacing ?? 0;
  const ops = [beginText(), setFontAndSize(keyOf(font.pieces?.(line)[0]?.font ?? font), o.size)];
  ops.push(setTextMatrix(1, 0, slant(o), 1, x, y));
  if (tc) ops.push(setCharacterSpacing(tc));
  if (scale !== 1) ops.push(setCharacterSqueeze(hScale));
  // Room added after each space, in unscaled text space (TJ numbers are scaled by Tz like Tw is).
  const extra = isRtlText(line) ? 0 : (o.wordSpacing ?? 0) + gap / scale;
  // Right-to-left text: its bidi runs in visual order, each shaped on its own (bidi.ts), in one Tj.
  if (bidi && isRtlText(line))
    ops.push(
      showText(
        PDFHexString.of(
          visualRuns(bidi, line)
            .map((run) => font.encode(run).asString())
            .join(''),
        ),
      ),
    );
  else
    // A mixed line switches font between its pieces; the text position runs on from one show to the next.
    (font.pieces?.(line) ?? [{ font, text: line }]).forEach((piece, n) => {
      const f = piece.font;
      if (n) ops.push(setFontAndSize(keyOf(f), o.size));
      if (f.hasSpace && !extra) {
        ops.push(showText(f.encode(piece.text)));
        return;
      }
      const parts: (PDFHexString | number)[] = [];
      const words = piece.text.split(' ');
      words.forEach((word, i) => {
        const last = i === words.length - 1;
        const shown = f.hasSpace && !last ? `${word} ` : word;
        if (shown) parts.push(f.encode(shown));
        // A space with no glyph is a gap of its width plus the Tc a glyph would have had.
        const advance = last ? 0 : extra + (f.hasSpace ? 0 : SPACE_GAP * o.size + tc);
        if (advance) parts.push(-(advance * 1000) / o.size);
      });
      ops.push(PDFOperator.of(PDFOperatorNames.ShowTextAdjusted, [doc.context.obj(parts)]));
    });
  ops.push(endText());
  return ops;
}

/** Write a text object (lines laid out exactly like the preview) in visual coordinates. */
function writeText(
  doc: PDFDocument,
  page: PDFPage,
  set: TextObject,
  H: number,
  font: WriterFont,
  keyOf: (font: WriterFont) => PDFName,
  bidi: Bidi | null,
): void {
  // The size and scale the overflow mode fits the text to, as in the preview (fitText).
  const o = fitText(set, (text, size) => font.width(text) * size);
  const measure = styledMeasure((text, size) => font.width(text) * size, o);
  const lines = wrapText(o.text, o.w, o.size, measure);
  const ends = o.align === 'justify' ? paragraphEnds(o.text, o.w, o.size, measure) : [];
  const fill = textColor(o);
  const opacity = o.opacity ?? 1;
  const ops: PDFOperator[] = [pushGraphicsState()];
  if (opacity < 1)
    ops.push(
      setGraphicsState(
        page.node.newExtGState('GS', doc.context.obj({ Type: 'ExtGState', ca: opacity, CA: opacity })),
      ),
    );
  ops.push(...paintOps(paintOfText(o)));
  const underlines: { x: number; y: number; width: number }[] = [];
  lines.forEach((line, i) => {
    if (!line) return;
    const inner = o.w - TEXT_PADDING * 2;
    const natural = measure(line, o.size);
    const { dx, gap } = lineLayout(o.align, inner, natural, line, ends[i] ?? true);
    const x = o.x + TEXT_PADDING + dx;
    const baseline = o.y + TEXT_PADDING + i * o.size * (o.lineHeight ?? LINE_HEIGHT) + o.size * BASELINE;
    ops.push(...showLine(doc, font, keyOf, o, x, H - baseline, line, gap, bidi));
    if (o.underline) underlines.push({ x, y: H - baseline - o.size * 0.12, width: gap ? inner : natural });
  });
  ops.push(popGraphicsState());
  page.pushOperators(...ops);
  for (const u of underlines)
    page.drawLine({
      start: { x: u.x, y: u.y },
      end: { x: u.x + u.width, y: u.y },
      thickness: Math.max(0.5, o.size * 0.06),
      color: fill,
      opacity,
    });
}

/** An original font of the page written again by code (a local edit's kept glyphs). */
interface CodeFont {
  ref: PDFRef;
  encode(code: number): PDFHexString;
  /** Advance of a code at size 1, without Tc or Tz. */
  width(code: number): number;
}

/**
 * The font each NEW character of a locally edited line is written in when no font of the original text has it
 * (undefined for the others): the text's own font (or the piece of a mixed text it falls in), else the look-alike
 * or standard face of the weight of the text it lands in.
 */
function standInFonts(
  o: TextObject,
  line: LocalLine,
  font: WriterFont,
  styled: (face: Face) => WriterFont,
): (WriterFont | undefined)[] {
  const added = line.text
    .split('')
    .map((ch, k) => (line.glyphs[k] === undefined && !restyled(o, line.styles?.[k]) ? ch : ''))
    .join('');
  const own: WriterFont[] = [];
  for (const piece of font.pieces?.(added) ?? [{ font, text: added }])
    for (let n = 0; n < piece.text.length; n++) own.push(piece.font);
  let next = 0;
  return [...line.text].map((_, k) => {
    if (line.glyphs[k] !== undefined) return undefined;
    const face = line.styles?.[k];
    return restyled(o, face) ? styled(face) : (own[next++] ?? font);
  });
}

/**
 * Write a line glyph by glyph at given positions (local-edit.ts). Kept characters are their original glyphs: the
 * same code in the same font, size and horizontal scaling, so they render exactly as before; new characters use the
 * text's font (or its stand-in). One show per run of the same font, each glyph placed with a TJ adjustment, so
 * every glyph lands exactly where the layout (and the preview) put it, and the line reads in order. A space without
 * a glyph is only a gap.
 */
function writeLine(
  doc: PDFDocument,
  page: PDFPage,
  o: TextObject,
  H: number,
  font: WriterFont,
  keyOf: (font: { ref: PDFRef }) => PDFName,
  line: LocalLine,
  source: (index: number) => CodeFont,
  styled: (face: Face) => WriterFont,
): void {
  const fonts = o.source!.fonts;
  const textScale = Number.isFinite(o.hScale) && o.hScale! > 0 ? o.hScale! : 100;
  const standIns = standInFonts(o, line, font, styled);
  type Glyph = { x: number; bytes: PDFHexString; width: number };
  type Run = {
    key: { ref: PDFRef };
    size: number;
    hScale: number;
    tc: number;
    paint: TextPaint;
    rise: number;
    glyphs: Glyph[];
  };
  // Each glyph keeps the paint of the text it belongs to (a blue word next to a red one); while the text's style
  // is unchanged, a new character takes that of the text it lands in.
  const whole = paintOfText(o);
  const sourceAt = (k: number, ref: SourceGlyph | undefined) => {
    const index = ref ? ref[0] : line.paints?.[k];
    return index !== undefined ? fonts[index] : undefined;
  };
  const paintAt = (k: number, ref: SourceGlyph | undefined) => sourceAt(k, ref)?.paint ?? whole;
  const riseAt = (k: number, ref: SourceGlyph | undefined) => sourceAt(k, ref)?.rise ?? 0;
  const runs: Run[] = [];
  [...line.text].forEach((ch, k) => {
    const ref = line.glyphs[k];
    // A kept space that was only a gap stays a gap; a ligature is written once, for its first character.
    if (ref === null || (ref && ref === line.glyphs[k - 1])) return;
    const x = line.xs[k];
    const face = line.styles?.[k];
    let run: Omit<Run, 'glyphs'>;
    let glyph: Glyph | null;
    if (ref) {
      const f = fonts[ref[0]];
      const cf = source(ref[0]);
      run = {
        key: cf,
        size: f.size,
        hScale: f.hScale,
        tc: o.letterSpacing ?? 0,
        paint: paintAt(k, ref),
        rise: riseAt(k, ref),
      };
      glyph = { x, bytes: cf.encode(ref[1]), width: cf.width(ref[1]) };
    } else {
      // In the size of the text it lands in; in a standard face of that text's weight when not the text's own.
      const f = standIns[k]!;
      run = {
        key: f,
        size: face?.size ?? o.size,
        hScale: face?.hScale ?? textScale,
        tc: o.letterSpacing ?? 0,
        paint: paintAt(k, ref),
        rise: riseAt(k, ref),
      };
      glyph = ch === ' ' && !f.hasSpace ? null : { x, bytes: f.encode(ch), width: f.width(ch) };
    }
    if (!glyph) return;
    const last = runs.at(-1);
    if (
      last &&
      last.key.ref === run.key.ref &&
      last.size === run.size &&
      last.hScale === run.hScale &&
      last.tc === run.tc &&
      last.paint === run.paint &&
      last.rise === run.rise
    )
      last.glyphs.push(glyph);
    else runs.push({ ...run, glyphs: [glyph] });
  });
  if (!runs.length) return;
  const opacity = o.opacity ?? 1;
  const ops: PDFOperator[] = [pushGraphicsState()];
  if (opacity < 1)
    ops.push(
      setGraphicsState(
        page.node.newExtGState('GS', doc.context.obj({ Type: 'ExtGState', ca: opacity, CA: opacity })),
      ),
    );
  // One text object for the line, placed once: each run switches font and continues from the pen with a TJ
  // adjustment, so the line reads as one text (a space glyph at the start of a run is kept as a space).
  ops.push(beginText(), setTextMatrix(1, 0, slant(o), 1, runs[0].glyphs[0].x, H - line.baseline));
  let pen = runs[0].glyphs[0].x;
  let painted: TextPaint | undefined;
  let risen = 0;
  for (const run of runs) {
    // Colours, line width and render mode may change inside BT…ET.
    if (run.paint !== painted) ops.push(...paintOps((painted = run.paint)));
    if (run.rise !== risen) ops.push(setTextRise((risen = run.rise)));
    const scale = run.hScale / 100;
    // A TJ number n moves the pen by -n/1000 × size × Tz.
    const move = (from: number, to: number) => ((from - to) / scale) * (1000 / run.size);
    const parts: (PDFHexString | number)[] = [];
    if (Math.abs(run.glyphs[0].x - pen) > 1e-6) parts.push(move(pen, run.glyphs[0].x));
    run.glyphs.forEach((g, i) => {
      parts.push(g.bytes);
      // From this glyph's advance (and Tc) to where the next glyph goes.
      const advance = (g.width * run.size + run.tc) * scale;
      const after = run.glyphs[i + 1];
      if (after) parts.push(move(g.x + advance, after.x));
      else pen = g.x + advance;
    });
    ops.push(
      setFontAndSize(keyOf(run.key), run.size),
      setCharacterSpacing(run.tc),
      setCharacterSqueeze(run.hScale),
      PDFOperator.of(PDFOperatorNames.ShowTextAdjusted, [doc.context.obj(parts)]),
    );
  }
  ops.push(endText(), popGraphicsState());
  page.pushOperators(...ops);
}

/**
 * A local edit as in-place substitutions of its changed lines (remove-text.ts substituteText): the replaced glyphs,
 * the glyphs that move, and the new ones with the glyph whose show they join. A new character that is not a glyph
 * of that show's font is written at its place in another font, the rest of the show staying as it is: another font
 * of the file that has it (`source`, the same typeface), else the look-alike or standard face (`standIns`, per line
 * and character) — `lookAlike` then says the typography of that letter is close, not the original's. Null when a
 * line has no original glyph to join.
 */
function substitutions(
  o: TextObject,
  local: LocalLayout,
  source: (index: number) => CodeFont,
  standIns: (line: LocalLine) => (WriterFont | undefined)[],
): { lines: Substitution[]; lookAlike: boolean } | null {
  const src = o.source;
  if (!src) return null;
  const out: Substitution[] = [];
  let lookAlike = false;
  for (const e of local.edits) {
    const S = src.lines[e.line];
    const N = local.lines[e.line];
    // The first character of each glyph (a ligature's later characters share its glyph).
    const start = (k: number) => !!S.glyphs[k] && S.glyphs[k] !== S.glyphs[k - 1];
    const ref = (k: number) => ({ x: S.xs[k], code: S.glyphs[k]![1] });
    const remove = [];
    for (let k = e.from; k < e.replaced; k++) if (start(k)) remove.push(ref(k));
    const move = [];
    // Text before the change moves too in a line that keeps its right edge or its centre.
    for (let k = e.start; k < e.from; k++) {
      const dx = N.xs[k] - S.xs[k];
      if (start(k) && Math.abs(dx) > 1e-9) move.push({ ...ref(k), dx });
    }
    for (let k = e.replaced; k < e.to; k++) {
      const dx = N.xs[e.from + e.added + k - e.replaced] - S.xs[k];
      if (start(k) && Math.abs(dx) > 1e-9) move.push({ ...ref(k), dx });
    }
    // New glyphs join the show of the first replaced glyph, else of the glyph before, else of the one after; of
    // those, first one in the new glyphs' own font (a word typed over a look-alike letter of an earlier edit goes
    // back into the original font's show, not into the look-alike's under a second name).
    const typed = N.glyphs.slice(e.from, e.from + e.added).find(Boolean);
    const own = typed && src.fonts[typed[0]]?.ref.descriptorId;
    const hosts: [number, boolean][] = [];
    for (let j = e.from; j < e.replaced; j++) if (start(j)) hosts.push([j, false]);
    for (let j = e.from - 1; j >= 0; j--)
      if (start(j)) {
        hosts.push([j, true]);
        break;
      }
    for (let j = e.replaced; j < S.text.length; j++)
      if (start(j)) {
        hosts.push([j, false]);
        break;
      }
    const [k, after] = hosts.find(([j]) => own && src.fonts[S.glyphs[j]![0]]?.ref.descriptorId === own) ??
      hosts[0] ?? [S.text.length, false];
    const host = k < S.text.length ? src.fonts[S.glyphs[k]![0]] : undefined;
    const others = standIns(N);
    const add: AddedGlyph[] = [];
    for (let j = e.from; j < e.from + e.added; j++) {
      const g = N.glyphs[j];
      // A space that is only a gap needs no glyph.
      if (g === null) continue;
      if (!host) return null;
      const x = N.xs[j];
      if (g && src.fonts[g[0]]?.ref.descriptorId === host.ref.descriptorId) add.push({ x, code: g[1] });
      // A space of another font is only a gap too: it has no ink, and the next glyph is placed after it.
      else if (N.text[j] === ' ') continue;
      else if (g) {
        // Another font of the file (a second subset of the typeface).
        const f = source(g[0]);
        add.push({
          x,
          code: -1,
          foreign: { ref: f.ref, hex: f.encode(g[1]).asString(), width: f.width(g[1]) },
        });
      } else {
        const f = others[j];
        if (!f) return null;
        const ch = N.text[j];
        add.push({ x, code: -1, foreign: { ref: f.ref, hex: f.encode(ch).asString(), width: f.width(ch) } });
        // One of the PDF's own fonts (a mixed text's other subset) is the original typeface; anything else is not.
        if (!('has' in f)) lookAlike = true;
      }
    }
    out.push({
      ...(o.rotation ? { frame: { deg: o.rotation, cx: o.x + o.w / 2, cy: o.y + o.h / 2 } } : {}),
      baseline: S.baseline,
      size: o.size,
      remove,
      move,
      add,
      anchor: k < S.text.length ? { ...ref(k), after } : { x: 0, code: -1, after },
    });
  }
  return { lines: out, lookAlike };
}

/**
 * A URI action's string: ASCII as the format asks (URL percent-encodes the rest), with the characters a literal
 * string must escape escaped (a lone ")" would end the string and break the file).
 */
function uriString(uri: string): PDFString {
  let ascii: string;
  try {
    ascii = new URL(uri).href;
  } catch {
    ascii = encodeURI(uri);
  }
  return PDFString.of(ascii.replace(/[\\()]/g, '\\$&'));
}

/** Apply editor objects to a PDF and return the saved bytes (see exportEdits). */
export async function applyEdits(
  bytes: Uint8Array,
  objects: EditorObject[],
  progress?: (done: number, total: number) => void,
  loaded?: PDFDocument,
): Promise<Uint8Array> {
  return (await exportEdits(bytes, objects, progress, loaded)).pdf;
}

export interface EditExport {
  pdf: Uint8Array;
  /** Replacements whose original text was meant to be removed but stays in the file under its cover. */
  kept: { id: string; reason: string }[];
  /** Texts changed in place in the page content (substituteText): nothing else of the page was rewritten. */
  inPlace: string[];
  /**
   * How each edited original text was saved (EditLevel): 1 in place with the original font's own glyphs; 2 in
   * place or as a rewritten line, with a letter in a look-alike face or the line's drawing order changed; 3 the
   * paragraph laid out again; 5 covered, the original kept underneath (see `kept`).
   */
  levels: Record<string, EditLevel>;
  /** Texts kept in their lines (Layout Lock) that run past the room their line has, by id. */
  overflow: string[];
  /**
   * Pictures of the page (WhiteoutObject.pdfImage) whose draw could not be changed in the page content: the
   * original stays in the file under a cover and the picture is drawn on top like an added one.
   */
  keptImages: { id: string; reason: string }[];
  /** Shapes of the page (WhiteoutObject.pdfShape) whose path could not be changed: the page keeps them as they were. */
  keptShapes: { id: string; reason: string }[];
}

/**
 * Editing capability levels: 1 precision native edit, 2 high-fidelity native edit, 3 controlled layout edit,
 * 4 OCR-assisted reconstruction (not offered: scanned pages are not edited as text), 5 not safely editable.
 */
type EditLevel = 1 | 2 | 3 | 4 | 5;

/**
 * Apply editor objects to a PDF. Everything is drawn in visual space through
 * one transformation matrix per page, so rotated pages and CropBox offsets
 * come out exactly where they were placed in the editor. The original text of
 * lifted paragraphs is removed from the page content where that is safe (S26,
 * remove-text.ts); their covers are then not drawn.
 */
export async function exportEdits(
  bytes: Uint8Array,
  objects: EditorObject[],
  progress?: (done: number, total: number) => void,
  loaded?: PDFDocument,
): Promise<EditExport> {
  const doc = loaded ?? (await loadPdf(bytes));
  const pages = doc.getPages();
  doc.registerFontkit(fontkit);
  const fonts = new Map<string, PDFFont>();
  const getFont = async (name: StandardFonts) => {
    if (!fonts.has(name)) fonts.set(name, await doc.embedFont(name));
    return fonts.get(name)!;
  };

  const writers = new Map<string, WriterFont>();
  /** The source PDF's own font resource of a lifted text. */
  const ownFont = (pdfFont: NonNullable<TextObject['pdfFont']>): OriginalWriter => {
    const id = `pdf:${pdfFont.objectRef}`;
    if (!writers.has(id)) {
      const m = /^(\d+) (\d+) R$/.exec(pdfFont.objectRef ?? '');
      const ref = m ? PDFRef.of(Number(m[1]), Number(m[2])) : null;
      let dict: unknown;
      try {
        dict = ref ? doc.context.lookup(ref) : undefined;
      } catch {
        dict = undefined;
      }
      const font = ref && dict instanceof PDFDict ? originalWriter(dict, ref, pdfFont.resourceName) : null;
      if (!font)
        throw pdfFont.label
          ? new PdfOpError('UNSUPPORTED', 'pdf.originalFontUnusableNamed', { font: pdfFont.label })
          : new PdfOpError('UNSUPPORTED', 'pdf.originalFontUnusable');
      writers.set(id, font);
    }
    return writers.get(id) as OriginalWriter;
  };
  const codeFonts = new Map<string, CodeFont>();
  /** An original font of the page, written again by code (a local edit's kept glyphs). */
  const codeFont = (ref: NonNullable<TextObject['pdfFont']>): CodeFont => {
    const id = `code:${ref.objectRef}`;
    if (!codeFonts.has(id)) {
      const m = /^(\d+) (\d+) R$/.exec(ref.objectRef ?? '');
      const pdfRef = m ? PDFRef.of(Number(m[1]), Number(m[2])) : null;
      const dict = pdfRef ? doc.context.lookup(pdfRef) : undefined;
      if (!pdfRef || !(dict instanceof PDFDict))
        throw new PdfOpError('UNSUPPORTED', 'pdf.originalFontUnusable');
      const d = readFontDescriptor(dict, ref.resourceName, pdfRef);
      const digits = d.bytesPerCode * 2;
      codeFonts.set(id, {
        ref: pdfRef,
        encode: (code) => PDFHexString.of(code.toString(16).padStart(digits, '0')),
        width: (code) => glyphWidth(d, code),
      });
    }
    return codeFonts.get(id)!;
  };
  /** The face a text is written in when it is not the PDF's own font: a standard font or an embedded one. */
  const standInFont = async (o: TextObject): Promise<WriterFont> => {
    if (!o.embeddedFont) {
      const name = standardFontName(o.font, o.bold, o.italic);
      if (!writers.has(name)) writers.set(name, standardWriter(await getFont(name), name));
      return writers.get(name)!;
    }
    const asset = o.embeddedFont;
    if (!writers.has(asset.id)) {
      if (!asset.library) validateUploadedFont(asset.bytes);
      const parsed = fontkit.create(asset.bytes);
      const features = 'hasGlyphForCodePoint' in parsed ? shapingFeatures(parsed) : undefined;
      writers.set(
        asset.id,
        customWriter(await doc.embedFont(asset.bytes, { subset: asset.subset, features }), parsed),
      );
    }
    return writers.get(asset.id)!;
  };
  /** Width of text in an embedded face, as fonts.ts measures it for the preview. */
  const parsedFaces = new Map<string, ReturnType<typeof fontkit.create>>();
  const parsedFace = (asset: EmbeddedFont) => {
    let f = parsedFaces.get(asset.id);
    if (!f) parsedFaces.set(asset.id, (f = fontkit.create(asset.bytes)));
    return f;
  };
  const faceWidth = (asset: EmbeddedFont, text: string, size: number) => {
    const f = parsedFace(asset);
    if (!('layout' in f)) return text.length * size * 0.55;
    return (
      (f.layout(text, shapingFeatures(f)).glyphs.reduce((w, g) => w + g.advanceWidth, 0) * size) /
      f.unitsPerEm
    );
  };
  /** The text's own font, then the other fonts of its style that can still be written with. */
  const ownFontsOf = (o: TextObject) => [
    ownFont(o.pdfFont!),
    ...ownFonts({ otherFonts: o.otherFonts }).flatMap((f) => {
      try {
        return [ownFont(f)];
      } catch {
        return [];
      }
    }),
  ];
  const textFont = async (o: TextObject): Promise<WriterFont> => {
    if (o.fontStatus === 'exact' && o.pdfFont) {
      const owns = ownFontsOf(o);
      return owns.length > 1 ? mixedWriter(owns) : owns[0];
    }
    const standIn = await standInFont(o);
    return mixesPdfFont(o) ? mixedWriter(ownFontsOf(o), standIn) : standIn;
  };
  const keys = new Map<PDFPage, Map<PDFRef, PDFName>>();
  const fontKey = (page: PDFPage, font: { ref: PDFRef }) => {
    if (!keys.has(page)) keys.set(page, new Map());
    const map = keys.get(page)!;
    if (!map.has(font.ref)) map.set(font.ref, page.node.newFontDictionary('F', font.ref));
    return map.get(font.ref)!;
  };

  const byPage = new Map<number, EditorObject[]>();
  for (const o of objects) {
    if (o.page < 0 || o.page >= pages.length) throw new PdfOpError('INVALID_INPUT', 'pdf.editMissingPage');
    byPage.set(o.page, [...(byPage.get(o.page) ?? []), o]);
  }

  // Validate text encodability and links up front so nothing is half-applied.
  for (const o of objects) {
    if (o.type === 'text' && o.text.trim()) {
      const font = await textFont(o);
      if (font.missing(o.text).length) throw new PdfOpError('UNSUPPORTED', font.error.key, font.error.params);
    }
    if (o.type === 'link') {
      const err = linkError(o.target, pages.length);
      if (err) throw new PdfOpError('INVALID_INPUT', err.key, err.params);
    }
  }

  // Lifted paragraphs whose original glyphs come out of the page content, by page and cover id. A paragraph
  // edited inside one line (local-edit.ts) loses only that line's glyphs from the first change on; one whose text
  // is as it was loses none and is not drawn: the page keeps its original glyphs.
  const planned = new Map<number, Map<string, { text: string; target: RemovalTarget }>>();
  const locals = new Map<string, LocalLayout>();
  /** Local edits that can change their glyphs in place, by cover id. */
  const inPlace = new Map<string, { text: string; lines: Substitution[]; lookAlike: boolean }>();
  /** Per locally edited text: the faces of letters in another weight than the text's (look-alike or standard). */
  const faceSets = new Map<string, Map<string, WriterFont>>();
  const faceKey = (o: TextObject, f: Face) => f.standIn?.id ?? standardFontName(o.font, f.bold, f.italic);
  const levels: EditExport['levels'] = {};
  const overflow: string[] = [];
  const done = new Set<string>();
  /** Covers of local edits: where they hide the original when its glyphs cannot be removed (cutBox). */
  const cuts = new Map<string, Box[]>();
  const removed = new Set<string>();
  for (const o of objects) {
    const cover = o.type === 'text' && o.coverId ? objects.find((c) => c.id === o.coverId) : undefined;
    // An original that cannot be rewritten (clipping text, an unreadable font) is covered and kept: level 5.
    if (o.type === 'text' && cover?.type === 'whiteout' && o.removal?.method === 'cover') levels[o.id] = 5;
    if (
      o.type !== 'text' ||
      cover?.type !== 'whiteout' ||
      o.removal?.method !== 'content' ||
      !o.removal.target
    )
      continue;
    let target = o.removal.target;
    if (o.source) {
      const font = await textFont(o);
      // A new character in another weight than the text's (a regular value after a bold label) is measured, and
      // written, in the standard face of that weight (writeLine).
      const local = localLayout(
        o,
        (ch, face) => {
          const size = face?.size ?? o.size;
          if (!restyled(o, face)) return font.width(ch) * size;
          if (face.standIn) return faceWidth(face.standIn, ch, face.size);
          try {
            return standardTextWidth(standardFontName(o.font, face.bold, face.italic), ch, face.size);
          } catch {
            return face.size * 0.55;
          }
        },
        // The look-alike face's kerning, as fonts.ts gives it to the preview.
        (pair, face) => {
          const asset = face?.standIn ?? o.embeddedFont;
          const f = asset && parsedFace(asset);
          return f && 'layout' in f
            ? (faceKern(f, pair) * (face?.size ?? o.size) * (face?.hScale ?? o.hScale ?? 100)) / 100
            : 0;
        },
      );
      if (local) {
        locals.set(o.id, local);
        if (layoutOverflow(local) > 0) overflow.push(o.id);
        // Each changed line comes out whole and is written again in reading order (writeLine). Rotated text: in
        // the cover's frame, which turns about the paragraph's centre.
        const [sx, sy] = coverShift(o, cover);
        const lines = local.edits.map((e) => {
          const src = o.source!.lines[e.line];
          const x = src.xs[src.glyphs.findIndex(Boolean)];
          return { x: x - sx, baseline: src.baseline - sy, w: src.end - x, cut: true };
        });
        // Unchanged: nothing is removed or written, and no cover is drawn.
        if (!lines.length) {
          removed.add(cover.id);
          continue;
        }
        // Letters in another weight than the text's: that text's look-alike face, else a standard one.
        const faces = new Map<string, WriterFont>();
        for (const e of local.edits)
          for (const f of local.lines[e.line].styles ?? [])
            if (restyled(o, f) && !faces.has(faceKey(o, f)))
              faces.set(
                faceKey(o, f),
                await standInFont({ ...o, embeddedFont: f.standIn, bold: f.bold, italic: f.italic }),
              );
        faceSets.set(o.id, faces);
        let subs: ReturnType<typeof substitutions> = null;
        try {
          subs = substitutions(
            o,
            local,
            (i) => codeFont(o.source!.fonts[i].ref),
            (line) => standInFonts(o, line, font, (f) => faces.get(faceKey(o, f))!),
          );
        } catch {
          subs = null;
        }
        if (subs) inPlace.set(cover.id, { text: o.id, ...subs });
        // If the page content cannot be rewritten after all, a cover hides only the changed lines.
        cuts.set(
          cover.id,
          lines.map((l) => ({ x: l.x, y: l.baseline - o.size, w: l.w + o.size * 0.05, h: o.size * 1.3 })),
        );
        target = { ...target, lines };
      }
    }
    if (!planned.has(cover.page)) planned.set(cover.page, new Map());
    planned.get(cover.page)!.set(cover.id, { text: o.id, target });
  }
  // A text of the page that was deleted leaves its cover alone: its glyphs come out of the page content as well,
  // so nothing of it stays in the file. Where they cannot, the cover hides them and it is reported as kept.
  for (const c of objects) {
    if (c.type !== 'whiteout' || c.removal?.method !== 'content' || !c.removal.target) continue;
    if (objects.some((o) => o.type === 'text' && o.coverId === c.id)) continue;
    if (!planned.has(c.page)) planned.set(c.page, new Map());
    planned.get(c.page)!.set(c.id, { text: c.id, target: c.removal.target });
  }
  const kept: EditExport['kept'] = [];
  const keptShapes: EditExport['keptShapes'] = [];

  // The page's own pictures taken off it (ImageObject.pdfImage and its cover): their draws are removed, moved or
  // replaced in the page content itself (page-images.ts), before anything else of the page is rewritten. Such a
  // picture is then the page's own image again, not re-compressed, and neither it nor its cover is drawn here.
  const inContent = new Set<string>();
  const keptImages: EditExport['keptImages'] = [];
  // The page's own shapes taken up for a change (ShapeObject.pdfShape and its cover): their paths are moved,
  // resized, recoloured or removed in the page content itself (page-shapes.ts), first of all, since their place
  // among the page's paths is the one the editor read. Nothing is drawn for them: a shape that could not be
  // changed stays as the file has it, and is reported.
  for (const [index, list] of byPage) {
    const { changes, ids } = shapeChanges(list);
    for (const id of ids) inContent.add(id);
    const result = changeShapes(doc, index, changes);
    if (!result.ok)
      for (const o of list)
        if (o.type === 'whiteout' && o.pdfShape)
          keptShapes.push({ id: o.id, reason: result.reason ?? SHAPE_REFUSED.check });
  }
  for (const [index, list] of byPage) {
    const covers = list.filter((o): o is WhiteoutObject => o.type === 'whiteout' && !!o.pdfImage);
    if (!covers.length) continue;
    const changes: ImageChange[] = [];
    const own: string[] = [];
    for (const cover of covers) {
      const at = cover.pdfImage!.index;
      const picture = list.find(
        (o): o is ImageObject => o.type === 'image' && o.coverId === cover.id && o.pdfImage?.index === at,
      );
      // The page's draw cannot take an opacity of its own: such a picture is drawn on top like an added one.
      if (!picture || (picture.opacity ?? 1) !== 1) {
        changes.push({ index: at, action: 'remove' });
        continue;
      }
      own.push(picture.id);
      const from = picture.pdfImage!;
      const box = { x: picture.x, y: picture.y, w: picture.w, h: picture.h };
      const rotation = picture.rotation ?? 0;
      const still =
        [box.x - from.frame.x, box.y - from.frame.y, box.w - from.frame.w, box.h - from.frame.h].every(
          (d) => Math.abs(d) < 1e-6,
        ) && Math.abs(((((rotation - from.rotation) % 360) + 540) % 360) - 180) < 1e-6;
      if (from.replaced)
        changes.push({
          index: at,
          action: 'replace',
          bytes: picture.bytes,
          mime: picture.mime,
          box,
          rotation,
        });
      else if (!still) changes.push({ index: at, action: 'place', box, rotation });
    }
    const result = await changeImages(doc, index, changes);
    if (result.ok) for (const id of [...covers.map((c) => c.id), ...own]) inContent.add(id);
    else for (const c of covers) keptImages.push({ id: c.id, reason: result.reason ?? IMAGE_REFUSED.check });
  }

  // The bidi algorithm is loaded only when some text is right-to-left.
  const bidi = objects.some((o) => o.type === 'text' && isRtlText(o.text)) ? await loadBidi() : null;

  const images = new Map<Uint8Array, PDFImage>();
  for (const [index, list] of [...byPage.entries()].sort(([a], [b]) => a - b)) {
    const page = pages[index];
    const box = visualBox(page);
    const H = box.visualHeight;
    // Local edits change their glyphs in place first; the others come out of the content and are written again.
    for (const cover of [...(planned.get(index)?.keys() ?? [])]) {
      const sub = inPlace.get(cover);
      if (sub && substituteText(doc, page, sub.lines)) {
        removed.add(cover);
        done.add(sub.text);
        levels[sub.text] = sub.lookAlike ? 2 : 1;
        planned.get(index)!.delete(cover);
      }
    }
    const removals = [...(planned.get(index) ?? [])];
    let reasons: (string | null)[];
    try {
      reasons = removeText(
        doc,
        page,
        removals.map(([, r]) => r.target),
      );
    } catch {
      reasons = removals.map(() => KEPT.check);
    }
    removals.forEach(([cover, r], i) => {
      if (reasons[i] === null) removed.add(cover);
      else kept.push({ id: r.text, reason: reasons[i]! });
      levels[r.text] = reasons[i] !== null ? 5 : locals.has(r.text) ? 2 : 3;
    });
    // A page whose edits all changed its glyphs in place gets nothing drawn on it: its content stays as rewritten.
    const draws = list.some(
      (o) =>
        o.type !== 'link' &&
        o.type !== 'note' &&
        !(o.type === 'text' && (!o.text.trim() || done.has(o.id) || locals.get(o.id)?.edits.length === 0)) &&
        !(o.type === 'whiteout' && removed.has(o.id)) &&
        !inContent.has(o.id),
    );
    if (draws) {
      isolatePageContent(doc, page);
      page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...visualMatrix(box)));
    }

    for (const o of draws ? list : []) {
      if (o.type === 'link' || o.type === 'note' || inContent.has(o.id)) continue;
      const rotation = o.rotation ?? 0;
      const rotated = rotation % 360 !== 0 && o.type !== 'line' && o.type !== 'ink';
      if (rotated && 'w' in o) {
        page.pushOperators(pushGraphicsState());
        rotateAbout(page, o.x + o.w / 2, H - (o.y + o.h / 2), rotation);
      }
      switch (o.type) {
        case 'text': {
          if (!o.text.trim() || done.has(o.id)) break;
          const font = await textFont(o);
          const local = locals.get(o.id);
          if (!local) writeText(doc, page, o, H, font, (f) => fontKey(page, f), bidi);
          else
            for (const e of local.edits) {
              const line = local.lines[e.line];
              const faces = faceSets.get(o.id)!;
              writeLine(
                doc,
                page,
                o,
                H,
                font,
                (f) => fontKey(page, f),
                line,
                (i) => codeFont(o.source!.fonts[i].ref),
                (f) => faces.get(faceKey(o, f))!,
              );
            }
          break;
        }
        case 'image': {
          let img = images.get(o.bytes);
          if (!img) {
            try {
              img = o.mime === 'image/png' ? await doc.embedPng(o.bytes) : await doc.embedJpg(o.bytes);
            } catch {
              throw new PdfOpError('UNSUPPORTED', 'pdf.imageEmbed');
            }
            images.set(o.bytes, img);
          }
          page.drawImage(img, {
            x: o.x,
            y: H - (o.y + o.h),
            width: o.w,
            height: o.h,
            opacity: o.opacity ?? 1,
          });
          break;
        }
        case 'rect':
          page.drawRectangle({
            x: o.x,
            y: H - (o.y + o.h),
            width: o.w,
            height: o.h,
            color: o.fill ? color(o.fill) : undefined,
            opacity: o.fill ? o.opacity : undefined,
            borderColor: o.stroke ? color(o.stroke) : undefined,
            borderWidth: o.stroke ? o.strokeWidth : 0,
            borderOpacity: o.stroke ? o.opacity : undefined,
          });
          break;
        case 'ellipse':
          page.drawEllipse({
            x: o.x + o.w / 2,
            y: H - (o.y + o.h / 2),
            xScale: o.w / 2,
            yScale: o.h / 2,
            color: o.fill ? color(o.fill) : undefined,
            opacity: o.fill ? o.opacity : undefined,
            borderColor: o.stroke ? color(o.stroke) : undefined,
            borderWidth: o.stroke ? o.strokeWidth : 0,
            borderOpacity: o.stroke ? o.opacity : undefined,
          });
          break;
        case 'line': {
          const stroke = color(o.stroke);
          const start = { x: o.x1, y: H - o.y1 };
          const end = { x: o.x2, y: H - o.y2 };
          page.drawLine({
            start,
            end,
            thickness: o.strokeWidth,
            color: stroke,
            opacity: o.opacity ?? 1,
            lineCap: LineCapStyle.Round,
          });
          if (o.arrow) {
            const angle = Math.atan2(end.y - start.y, end.x - start.x);
            const len = Math.max(8, o.strokeWidth * 4);
            for (const side of [-1, 1]) {
              const a = angle + Math.PI - side * (Math.PI / 7);
              page.drawLine({
                start: end,
                end: { x: end.x + len * Math.cos(a), y: end.y + len * Math.sin(a) },
                thickness: o.strokeWidth,
                color: stroke,
                opacity: o.opacity ?? 1,
                lineCap: LineCapStyle.Round,
              });
            }
          }
          break;
        }
        case 'ink':
          page.drawSvgPath(inkPath(o.strokes), {
            x: 0,
            y: H,
            borderColor: color(o.stroke),
            borderWidth: o.strokeWidth,
            borderOpacity: o.opacity ?? 1,
            borderLineCap: LineCapStyle.Round,
          });
          break;
        case 'whiteout':
          // The original under a removed paragraph's cover is gone: the page shows through instead.
          if (removed.has(o.id)) break;
          // A local edit's cover hides only the glyphs it replaces (cutBoxes), never the rest of the paragraph.
          for (const b of cuts.get(o.id) ?? [o])
            page.drawRectangle({
              x: b.x,
              y: H - (b.y + b.h),
              width: b.w,
              height: b.h,
              color: color(o.color),
            });
          break;
        case 'highlight':
          page.drawRectangle({
            x: o.x,
            y: H - (o.y + o.h),
            width: o.w,
            height: o.h,
            color: color(o.color),
            opacity: o.opacity ?? 0.4,
            blendMode: BlendMode.Multiply,
          });
          break;
      }
      if (rotated && 'w' in o) page.pushOperators(popGraphicsState());
    }
    if (draws) page.pushOperators(popGraphicsState());

    // Annotations use user-space rectangles.
    for (const o of list) {
      if (o.type !== 'link' && o.type !== 'note') continue;
      const w = o.type === 'link' ? o.w : 20;
      const h = o.type === 'link' ? o.h : 20;
      const p1 = toUserSpace(box, o.x, H - (o.y + h));
      const p2 = toUserSpace(box, o.x + w, H - o.y);
      const rect = [Math.min(p1.x, p2.x), Math.min(p1.y, p2.y), Math.max(p1.x, p2.x), Math.max(p1.y, p2.y)];
      let annot;
      if (o.type === 'link') {
        const uri = linkUri(o.target);
        annot = doc.context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: rect,
          Border: [0, 0, 0],
          F: 4,
          ...(uri
            ? { A: { Type: 'Action', S: 'URI', URI: uriString(uri) } }
            : {
                Dest: [
                  pages[(o.target as { page: number }).page - 1].ref,
                  PDFName.of('XYZ'),
                  PDFNull,
                  PDFNull,
                  PDFNull,
                ],
              }),
        });
      } else {
        const { r, g, b } = hexToRgb(o.color);
        annot = doc.context.obj({
          Type: 'Annot',
          Subtype: 'Text',
          Rect: rect,
          Contents: PDFHexString.fromText(o.text),
          Name: 'Comment',
          C: [r, g, b],
          F: 4,
          Open: false,
        });
      }
      page.node.addAnnot(doc.context.register(annot));
    }
    progress?.(index + 1, pages.length);
  }
  progress?.(pages.length, pages.length);
  return {
    pdf: await doc.save({ useObjectStreams: true }),
    kept,
    inPlace: [...done],
    levels,
    overflow,
    keptImages,
    keptShapes,
  };
}
