import {
  BlendMode,
  concatTransformationMatrix,
  LineCapStyle,
  PDFArray,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFString,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  StandardFonts,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import {
  BASELINE,
  hexToRgb,
  inkPath,
  LINE_HEIGHT,
  linkError,
  linkUri,
  TEXT_PADDING,
  wrapText,
  type EditorObject,
  type FontFamily,
  type TextObject,
} from './editor-model';
import { toUserSpace, visualBox, type VisualBox } from './geometry';
import { loadPdf, PdfOpError } from './ops';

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

async function drawText(page: PDFPage, o: TextObject, H: number, font: PDFFont): Promise<void> {
  const measure = (s: string, size: number) => font.widthOfTextAtSize(s, size);
  const lines = wrapText(o.text, o.w, o.size, measure);
  const fill = color(o.color);
  lines.forEach((line, i) => {
    if (!line) return;
    const width = measure(line, o.size);
    const inner = o.w - TEXT_PADDING * 2;
    const x =
      o.x +
      TEXT_PADDING +
      (o.align === 'center' ? (inner - width) / 2 : o.align === 'right' ? inner - width : 0);
    const baseline = o.y + TEXT_PADDING + i * o.size * LINE_HEIGHT + o.size * BASELINE;
    const y = H - baseline;
    page.drawText(line, { x, y, size: o.size, font, color: fill });
    if (o.underline) {
      const uy = y - o.size * 0.12;
      page.drawLine({
        start: { x, y: uy },
        end: { x: x + width, y: uy },
        thickness: Math.max(0.5, o.size * 0.06),
        color: fill,
      });
    }
  });
}

/**
 * Apply editor objects to a PDF. Everything is drawn in visual space through
 * one transformation matrix per page, so rotated pages and CropBox offsets
 * come out exactly where they were placed in the editor.
 */
export async function applyEdits(bytes: Uint8Array, objects: EditorObject[]): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  const pages = doc.getPages();
  const fonts = new Map<StandardFonts, PDFFont>();
  const getFont = async (name: StandardFonts) => {
    if (!fonts.has(name)) fonts.set(name, await doc.embedFont(name));
    return fonts.get(name)!;
  };

  const byPage = new Map<number, EditorObject[]>();
  for (const o of objects) {
    if (o.page < 0 || o.page >= pages.length)
      throw new PdfOpError('INVALID_INPUT', 'An edit refers to a missing page.');
    byPage.set(o.page, [...(byPage.get(o.page) ?? []), o]);
  }

  // Validate text encodability and links up front so nothing is half-applied.
  for (const o of objects) {
    if (o.type === 'text' && o.text.trim()) {
      const font = await getFont(standardFontName(o.font, o.bold, o.italic));
      try {
        font.encodeText(o.text.replace(/\n/g, ''));
      } catch {
        throw new PdfOpError(
          'UNSUPPORTED',
          'Some characters in your text are not supported by the built-in PDF fonts (Latin alphabets only for now).',
        );
      }
    }
    if (o.type === 'link') {
      const err = linkError(o.target, pages.length);
      if (err) throw new PdfOpError('INVALID_INPUT', err);
    }
  }

  for (const [index, list] of byPage) {
    const page = pages[index];
    const box = visualBox(page);
    const H = box.visualHeight;
    isolatePageContent(doc, page);
    page.pushOperators(pushGraphicsState(), concatTransformationMatrix(...visualMatrix(box)));

    const images = new Map<string, PDFImage>();
    for (const o of list) {
      if (o.type === 'link' || o.type === 'note') continue;
      const rotation = o.rotation ?? 0;
      const rotated = rotation % 360 !== 0 && o.type !== 'line' && o.type !== 'ink';
      if (rotated && 'w' in o) {
        page.pushOperators(pushGraphicsState());
        rotateAbout(page, o.x + o.w / 2, H - (o.y + o.h / 2), rotation);
      }
      switch (o.type) {
        case 'text':
          if (o.text.trim())
            await drawText(page, o, H, await getFont(standardFontName(o.font, o.bold, o.italic)));
          break;
        case 'image': {
          let img = images.get(o.id);
          if (!img) {
            try {
              img = o.mime === 'image/png' ? await doc.embedPng(o.bytes) : await doc.embedJpg(o.bytes);
            } catch {
              throw new PdfOpError('UNSUPPORTED', 'One of the images could not be embedded.');
            }
            images.set(o.id, img);
          }
          page.drawImage(img, { x: o.x, y: H - (o.y + o.h), width: o.w, height: o.h });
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
          page.drawLine({ start, end, thickness: o.strokeWidth, color: stroke, lineCap: LineCapStyle.Round });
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
            borderLineCap: LineCapStyle.Round,
          });
          break;
        case 'whiteout':
          page.drawRectangle({ x: o.x, y: H - (o.y + o.h), width: o.w, height: o.h, color: color(o.color) });
          break;
        case 'highlight':
          page.drawRectangle({
            x: o.x,
            y: H - (o.y + o.h),
            width: o.w,
            height: o.h,
            color: color(o.color),
            opacity: 0.4,
            blendMode: BlendMode.Multiply,
          });
          break;
      }
      if (rotated && 'w' in o) page.pushOperators(popGraphicsState());
    }
    page.pushOperators(popGraphicsState());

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
            ? { A: { Type: 'Action', S: 'URI', URI: PDFString.of(uri) } }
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
  }
  return doc.save({ useObjectStreams: true });
}
