/**
 * A Type 3 font as a TrueType program. Pure: no pdf-lib or pdf.js.
 *
 * Chromium (Skia) writes every variable web font (Fraunces, DM Sans, Inter…) as Type 3 fonts: each glyph is a small
 * content stream that fills an outline. A browser cannot use such a font, and pdf.js gives no font program for it, so
 * the editor had no face to preview it with. Glyph procedures that only fill outlines (`d1`, a path, `f`) are turned
 * into a TrueType font here: the preview and the typing box then draw the PDF's own glyphs, and new text can be
 * written with the font's own codes (pdf-fonts.ts reuseIssue). Anything else (coloured glyphs, images, strokes,
 * clips, even-odd fills) gives null: such a font is left alone.
 */
import { mul, tokenizeContent, type Matrix } from './content-stream';

/** One glyph of the font: its character, advance in glyph space, and procedure (decoded content stream). */
export interface Type3Glyph {
  text: string;
  width: number;
  proc: Uint8Array;
}

interface Point {
  x: number;
  y: number;
  on: boolean;
}

const MAX_OPS = 20_000;
const MAX_GLYPHS = 1024;
const MAX_POINTS = 60_000;
/** A cubic is one quadratic when its two candidate control points agree within this (em): 0.01 pt at 50 pt. */
const FLAT = 0.0002;

const num = (v: unknown): number => (typeof v === 'number' && Number.isFinite(v) ? v : NaN);

/**
 * The outline a glyph procedure fills, in em (the font matrix applied, y up), as TrueType contours. Null when the
 * procedure does anything but fill paths with the non-zero rule.
 */
export function type3Outline(proc: Uint8Array, fontMatrix: Matrix): Point[][] | null {
  const { ops, truncated } = tokenizeContent(proc, { maxOps: MAX_OPS, maxArgs: 16 });
  if (truncated) return null;
  let ctm: Matrix = [1, 0, 0, 1, 0, 0];
  const stack: Matrix[] = [];
  const done: Point[][] = [];
  let path: Point[][] = [];
  let contour: Point[] | null = null;
  let last: [number, number] | null = null;
  let count = 0;
  const at = (x: number, y: number): [number, number] => {
    const m = mul(ctm, fontMatrix);
    return [x * m[0] + y * m[2] + m[4], x * m[1] + y * m[3] + m[5]];
  };
  const add = (p: [number, number], on: boolean) => {
    contour!.push({ x: p[0], y: p[1], on });
    count++;
  };
  const move = (p: [number, number]) => {
    contour = [];
    path.push(contour);
    add(p, true);
    last = p;
  };
  /** A cubic as quadratics: one when it is a raised quadratic (Skia writes TrueType curves so), else halves. */
  const curve = (p0: number[], c1: number[], c2: number[], p3: number[], depth: number) => {
    const q1 = [(3 * c1[0] - p0[0]) / 2, (3 * c1[1] - p0[1]) / 2];
    const q2 = [(3 * c2[0] - p3[0]) / 2, (3 * c2[1] - p3[1]) / 2];
    if (depth >= 5 || Math.hypot(q1[0] - q2[0], q1[1] - q2[1]) <= FLAT * 4) {
      add([(q1[0] + q2[0]) / 2, (q1[1] + q2[1]) / 2], false);
      add([p3[0], p3[1]], true);
      return;
    }
    const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const [a, b, c] = [mid(p0, c1), mid(c1, c2), mid(c2, p3)];
    const [d, e] = [mid(a, b), mid(b, c)];
    const f = mid(d, e);
    curve(p0, a, d, f, depth + 1);
    curve(f, e, c, p3, depth + 1);
  };
  for (const { op, args } of ops) {
    const a = args.map(num);
    if (count > MAX_POINTS) return null;
    switch (op) {
      // d0 too: a glyph that sets no colour of its own (nothing below does) is painted in the text's colour.
      case 'd0':
      case 'd1':
        break;
      case 'q':
        if (stack.length > 32) return null;
        stack.push(ctm);
        break;
      case 'Q':
        ctm = stack.pop() ?? ctm;
        break;
      case 'cm':
        if (a.length < 6 || a.some(Number.isNaN)) return null;
        ctm = mul(a.slice(0, 6) as Matrix, ctm);
        break;
      case 'm':
        if (a.length < 2 || a.some(Number.isNaN)) return null;
        move(at(a[0], a[1]));
        break;
      case 'l':
        if (!contour || !last || a.length < 2 || a.some(Number.isNaN)) return null;
        last = at(a[0], a[1]);
        add(last, true);
        break;
      case 'c':
      case 'v':
      case 'y': {
        const need = op === 'c' ? 6 : 4;
        if (!contour || !last || a.length < need || a.some(Number.isNaN)) return null;
        const end = at(a[need - 2], a[need - 1]);
        const c1 = op === 'v' ? last : at(a[0], a[1]);
        const c2 = op === 'y' ? end : op === 'v' ? at(a[0], a[1]) : at(a[2], a[3]);
        curve(last, c1, c2, end, 0);
        last = end;
        break;
      }
      case 're': {
        if (a.length < 4 || a.some(Number.isNaN)) return null;
        const [x, y, w, h] = a;
        move(at(x, y));
        add(at(x + w, y), true);
        add(at(x + w, y + h), true);
        add(at(x, y + h), true);
        contour = null;
        break;
      }
      case 'h':
        contour = null;
        break;
      case 'f':
      case 'F':
        done.push(...path);
        path = [];
        contour = null;
        break;
      case 'n':
        path = [];
        contour = null;
        break;
      default:
        // Colours of its own, images, strokes, clips, even-odd fills, text, shadings…
        return null;
    }
  }
  if (path.length) return null; // a path that is never painted: not a plain outline
  // A contour's last point back on its first is the closing line TrueType draws itself.
  return done
    .map((c) => {
      const [first, end] = [c[0], c.at(-1)!];
      return c.length > 1 && end.on && Math.hypot(end.x - first.x, end.y - first.y) < 1e-9
        ? c.slice(0, -1)
        : c;
    })
    .filter((c) => c.length >= 3);
}

/** A cmap with a (3,1) format 4 subtable for the Basic Multilingual Plane and a (3,10) format 12 for all. */
export function cmapTable(map: [number, number][]): Uint8Array {
  const bmp = map.filter(([cp]) => cp < 0xffff);
  const segs = bmp.length + 1;
  const f4Len = 16 + segs * 8;
  const f12Len = 16 + map.length * 12;
  const out = new DataView(new ArrayBuffer(20 + f4Len + f12Len));
  out.setUint16(2, 2); // version 0, two subtables
  out.setUint16(4, 3);
  out.setUint16(6, 1);
  out.setUint32(8, 20);
  out.setUint16(12, 3);
  out.setUint16(14, 10);
  out.setUint32(16, 20 + f4Len);
  // Format 4: one segment per character, then the closing 0xFFFF segment.
  let at = 20;
  const pow = 2 ** Math.floor(Math.log2(segs));
  for (const v of [4, f4Len, 0, segs * 2, pow * 2, Math.log2(pow), segs * 2 - pow * 2]) {
    out.setUint16(at, v);
    at += 2;
  }
  const ends = at;
  const starts = ends + segs * 2 + 2;
  const deltas = starts + segs * 2;
  [...bmp, [0xffff, 0] as const].forEach(([cp, gid], i) => {
    out.setUint16(ends + i * 2, cp);
    out.setUint16(starts + i * 2, cp);
    out.setUint16(deltas + i * 2, cp === 0xffff ? 1 : (gid - cp) & 0xffff);
  });
  // idRangeOffset stays 0.
  at = 20 + f4Len;
  out.setUint16(at, 12);
  out.setUint32(at + 4, f12Len);
  out.setUint32(at + 12, map.length);
  map.forEach(([cp, gid], i) => {
    out.setUint32(at + 16 + i * 12, cp);
    out.setUint32(at + 20 + i * 12, cp);
    out.setUint32(at + 24 + i * 12, gid);
  });
  return new Uint8Array(out.buffer);
}

const pad4 = (n: number) => (n + 3) & ~3;
const checksum = (b: Uint8Array) => {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let sum = 0;
  for (let i = 0; i + 4 <= b.length; i += 4) sum = (sum + v.getUint32(i)) >>> 0;
  return sum;
};

/** A table of `size` bytes (padded to four) and a view to fill it. */
function table(size: number): [Uint8Array, DataView] {
  const bytes = new Uint8Array(pad4(size));
  return [bytes, new DataView(bytes.buffer)];
}

/**
 * The TrueType program of a Type 3 font: glyph 0 is empty, then one glyph per character of `glyphs` (the first
 * glyph of a character wins), mapped by Unicode. Advances are the font's /Widths through its matrix. Null when the
 * matrix turns or mirrors the advance, or any glyph is not a plain outline (type3Outline).
 */
export function type3Program(glyphs: readonly Type3Glyph[], fontMatrix: Matrix): Uint8Array | null {
  const [a, b, c] = fontMatrix;
  if (!(a > 0) || Math.abs(b) > 1e-9 * a || Math.abs(c) > 1e-9 * a || !fontMatrix.every(Number.isFinite))
    return null;
  const seen = new Set<string>();
  const list: { cp: number; advance: number; contours: Point[][] }[] = [];
  for (const g of glyphs) {
    if ([...g.text].length !== 1 || seen.has(g.text)) continue;
    if (list.length >= MAX_GLYPHS) return null;
    const contours = type3Outline(g.proc, fontMatrix);
    if (!contours || !Number.isFinite(g.width) || g.width < 0) return null;
    seen.add(g.text);
    list.push({ cp: g.text.codePointAt(0)!, advance: g.width * a, contours });
  }
  if (!list.length) return null;
  // Units per em: as fine as int16 coordinates (and their differences) allow.
  let reach = 1;
  for (const g of list) {
    reach = Math.max(reach, g.advance);
    for (const p of g.contours.flat()) reach = Math.max(reach, Math.abs(p.x), Math.abs(p.y));
  }
  if (!Number.isFinite(reach) || reach > 64) return null;
  const upm = Math.max(64, Math.min(16384, Math.floor(16000 / reach)));
  const unit = (v: number) => Math.round(v * upm);

  // glyf, loca, hmtx
  const records: Uint8Array[] = [new Uint8Array(0)];
  const metrics: [number, number][] = [[unit(0.5), 0]];
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  let [maxPoints, maxContours, minRsb, maxExtent] = [0, 0, Infinity, -Infinity];
  for (const g of list) {
    const advance = Math.min(0xffff, unit(g.advance));
    const points = g.contours.flat().map((p) => ({ x: unit(p.x), y: unit(p.y), on: p.on }));
    if (!points.length) {
      records.push(new Uint8Array(0));
      metrics.push([advance, 0]);
      continue;
    }
    const xs = points.map((p) => p.x);
    const ys = points.map((p) => p.y);
    const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    const n = g.contours.length;
    const [bytes, v] = table(10 + n * 2 + 2 + points.length * 5);
    v.setInt16(0, n);
    v.setInt16(2, x0);
    v.setInt16(4, y0);
    v.setInt16(6, x1);
    v.setInt16(8, y1);
    let end = -1;
    g.contours.forEach((contour, i) => v.setUint16(10 + i * 2, (end += contour.length)));
    let at = 10 + n * 2 + 2; // instructionLength stays 0
    // Flags: on-curve, and "contours may overlap" on the first (instances of variable fonts do).
    points.forEach((p, i) => v.setUint8(at + i, (p.on ? 1 : 0) | (i === 0 ? 0x40 : 0)));
    at += points.length;
    points.forEach((p, i) => v.setInt16(at + i * 2, p.x - (i ? points[i - 1].x : 0)));
    at += points.length * 2;
    points.forEach((p, i) => v.setInt16(at + i * 2, p.y - (i ? points[i - 1].y : 0)));
    records.push(bytes);
    metrics.push([advance, x0]);
    box[0] = Math.min(box[0], x0);
    box[1] = Math.min(box[1], y0);
    box[2] = Math.max(box[2], x1);
    box[3] = Math.max(box[3], y1);
    maxPoints = Math.max(maxPoints, points.length);
    maxContours = Math.max(maxContours, n);
    minRsb = Math.min(minRsb, advance - x1);
    maxExtent = Math.max(maxExtent, x1);
  }
  if (!Number.isFinite(box[0])) box.fill(0);
  const count = records.length;
  const glyfSize = records.reduce((sum, r) => sum + r.length, 0);
  const glyf = new Uint8Array(glyfSize);
  const [loca, locaView] = table((count + 1) * 4);
  let offset = 0;
  records.forEach((r, i) => {
    locaView.setUint32(i * 4, offset);
    glyf.set(r, offset);
    offset += r.length;
  });
  locaView.setUint32(count * 4, offset);
  const [hmtx, hmtxView] = table(count * 4);
  metrics.forEach(([advance, lsb], i) => {
    hmtxView.setUint16(i * 4, advance);
    hmtxView.setInt16(i * 4 + 2, lsb);
  });

  // A line's ascent and descent: what the glyphs reach, never less than a usual face's.
  const ascent = Math.min(32767, Math.max(box[3], unit(0.75)));
  const descent = Math.min(32767, Math.max(-box[1], unit(0.2)));
  const widest = Math.max(...metrics.map(([advance]) => advance));
  const average = Math.round(metrics.reduce((sum, [advance]) => sum + advance, 0) / count);

  const [head, headView] = table(54);
  headView.setUint32(0, 0x00010000);
  headView.setUint32(4, 0x00010000);
  headView.setUint32(12, 0x5f0f3cf5);
  headView.setUint16(16, 0x0003); // baseline at y = 0, left side bearing at x = 0
  headView.setUint16(18, upm);
  box.forEach((value, i) => headView.setInt16(36 + i * 2, value));
  headView.setUint16(46, 8);
  headView.setInt16(48, 2);
  headView.setInt16(50, 1); // long loca offsets

  const [hhea, hheaView] = table(36);
  hheaView.setUint32(0, 0x00010000);
  hheaView.setInt16(4, ascent);
  hheaView.setInt16(6, -descent);
  hheaView.setUint16(10, widest);
  hheaView.setInt16(12, Math.min(0, ...metrics.map(([, lsb]) => lsb)));
  hheaView.setInt16(14, Number.isFinite(minRsb) ? Math.max(-32768, minRsb) : 0);
  hheaView.setInt16(16, Number.isFinite(maxExtent) ? maxExtent : 0);
  hheaView.setInt16(18, 1);
  hheaView.setUint16(34, count);

  const [maxp, maxpView] = table(32);
  maxpView.setUint32(0, 0x00010000);
  maxpView.setUint16(4, count);
  maxpView.setUint16(6, maxPoints);
  maxpView.setUint16(8, maxContours);
  maxpView.setUint16(14, 2); // zones

  const cps = list.map((g) => g.cp);
  const [os2, os2View] = table(96);
  os2View.setUint16(0, 4);
  os2View.setInt16(2, average);
  os2View.setUint16(4, 400);
  os2View.setUint16(6, 5);
  'NOVA'.split('').forEach((ch, i) => os2View.setUint8(58 + i, ch.charCodeAt(0)));
  os2View.setUint16(62, 0x40); // regular
  os2View.setUint16(64, Math.min(0xffff, Math.min(...cps)));
  os2View.setUint16(66, Math.min(0xffff, Math.max(...cps)));
  os2View.setInt16(68, ascent);
  os2View.setInt16(70, -descent);
  os2View.setUint16(74, ascent);
  os2View.setUint16(76, descent);
  os2View.setUint32(78, 1); // code page 1252
  os2View.setInt16(86, unit(0.5));
  os2View.setInt16(88, unit(0.7));
  os2View.setUint16(92, 32);

  const names: [number, string][] = [
    [1, 'PDF NOVA Type3'],
    [2, 'Regular'],
    [4, 'PDF NOVA Type3'],
    [6, 'PDFNOVA-Type3'],
  ];
  const strings = names.reduce((sum, [, s]) => sum + s.length * 2, 0);
  const [name, nameView] = table(6 + names.length * 12 + strings);
  nameView.setUint16(2, names.length);
  nameView.setUint16(4, 6 + names.length * 12);
  let stringAt = 0;
  names.forEach(([id, s], i) => {
    const rec = 6 + i * 12;
    nameView.setUint16(rec, 3);
    nameView.setUint16(rec + 2, 1);
    nameView.setUint16(rec + 4, 0x409);
    nameView.setUint16(rec + 6, id);
    nameView.setUint16(rec + 8, s.length * 2);
    nameView.setUint16(rec + 10, stringAt);
    [...s].forEach((ch, k) => nameView.setUint16(6 + names.length * 12 + stringAt + k * 2, ch.charCodeAt(0)));
    stringAt += s.length * 2;
  });

  const [post, postView] = table(32);
  postView.setUint32(0, 0x00030000);
  postView.setInt16(8, -unit(0.1));
  postView.setInt16(10, unit(0.05));

  const cmap = cmapTable(
    list.map((g, i): [number, number] => [g.cp, i + 1]).sort((left, right) => left[0] - right[0]),
  );
  const tables: [string, Uint8Array][] = [
    ['OS/2', os2],
    ['cmap', cmap],
    ['glyf', glyf],
    ['head', head],
    ['hhea', hhea],
    ['hmtx', hmtx],
    ['loca', loca],
    ['maxp', maxp],
    ['name', name],
    ['post', post],
  ];
  const headerSize = 12 + tables.length * 16;
  const out = new Uint8Array(headerSize + tables.reduce((sum, [, t]) => sum + pad4(t.length), 0));
  const view = new DataView(out.buffer);
  const pow = 2 ** Math.floor(Math.log2(tables.length));
  view.setUint32(0, 0x00010000);
  view.setUint16(4, tables.length);
  view.setUint16(6, pow * 16);
  view.setUint16(8, Math.log2(pow));
  view.setUint16(10, tables.length * 16 - pow * 16);
  let at = headerSize;
  let headAt = 0;
  tables.forEach(([tag, bytes], i) => {
    const rec = 12 + i * 16;
    for (let k = 0; k < 4; k++) out[rec + k] = tag.charCodeAt(k);
    const padded = new Uint8Array(pad4(bytes.length));
    padded.set(bytes);
    view.setUint32(rec + 4, checksum(padded));
    view.setUint32(rec + 8, at);
    view.setUint32(rec + 12, bytes.length);
    out.set(padded, at);
    if (tag === 'head') headAt = at;
    at += padded.length;
  });
  view.setUint32(headAt + 8, (0xb1b0afba - checksum(out)) >>> 0);
  return out;
}
