/**
 * PDF content-stream tokenizer and text-state interpreter. Pure: no pdf-lib or pdf.js.
 *
 * Content streams are hostile input. Every function here is total: any byte sequence
 * tokenizes without throwing, every loop advances, and container nesting, operand counts,
 * graphics-state depth, form recursion and the total operator budget are capped.
 *
 * Matrices are [a b c d e f] with PDF's row-vector convention: mul(A, B) applies A first.
 * "User space" below is the default user space of the page (before /Rotate and CropBox),
 * the same space as pdf.js textContent item transforms.
 */

export type Matrix = [number, number, number, number, number, number];

interface PdfNameToken {
  type: 'name';
  name: string;
}
export interface PdfStringToken {
  type: 'string';
  bytes: Uint8Array;
  hex: boolean;
  /** Byte range of the whole token, delimiters included. */
  start: number;
  end: number;
}
export interface PdfDictToken {
  type: 'dict';
  entries: Map<string, Operand>;
}
export type Operand = number | boolean | null | PdfNameToken | PdfStringToken | PdfDictToken | Operand[];

interface ContentOp {
  /** Operator keyword ("Tj", "BT"…). An inline image is one op "BI" with its dictionary as the only arg. */
  op: string;
  args: Operand[];
  /** Position in this stream's op list. */
  index: number;
  /** Byte range from the first operand to the end of the operator (BI..EI for inline images). */
  start: number;
  end: number;
}

export interface TokenizeOptions {
  /** Stop after this many operators (result.truncated = true). */
  maxOps?: number;
  /** Operands kept per operator; extra operands are dropped. */
  maxArgs?: number;
  /** Array/dictionary nesting kept; deeper containers are skipped. */
  maxDepth?: number;
}

export interface TokenizeResult {
  ops: ContentOp[];
  truncated: boolean;
}

const MAX_KEYWORD = 64;
const MAX_NAME = 4096;

const isWhite = (c: number) =>
  c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0x00;
const isDelimiter = (c: number) =>
  c === 0x28 ||
  c === 0x29 ||
  c === 0x3c ||
  c === 0x3e ||
  c === 0x5b ||
  c === 0x5d ||
  c === 0x7b ||
  c === 0x7d ||
  c === 0x2f ||
  c === 0x25;
const isRegular = (c: number) => !isWhite(c) && !isDelimiter(c);
const isDigit = (c: number) => c >= 0x30 && c <= 0x39;
const hexValue = (c: number) =>
  c >= 0x30 && c <= 0x39
    ? c - 0x30
    : c >= 0x41 && c <= 0x46
      ? c - 0x37
      : c >= 0x61 && c <= 0x66
        ? c - 0x57
        : -1;

interface Frame {
  kind: 'array' | 'dict';
  items: Operand[];
}

function toDict(items: Operand[]): PdfDictToken {
  const entries = new Map<string, Operand>();
  for (let i = 0; i + 1 < items.length; i += 2) {
    const key = items[i];
    if (key && typeof key === 'object' && !Array.isArray(key) && key.type === 'name')
      entries.set(key.name, items[i + 1]);
  }
  return { type: 'dict', entries };
}

/** Tokenize a (decoded) content stream into operators with their operands and byte ranges. */
export function tokenizeContent(bytes: Uint8Array, options: TokenizeOptions = {}): TokenizeResult {
  const maxOps = options.maxOps ?? 2_000_000;
  const maxArgs = options.maxArgs ?? 100_000;
  const maxDepth = options.maxDepth ?? 32;
  const n = bytes.length;
  const ops: ContentOp[] = [];
  let pos = 0;
  let args: Operand[] = [];
  let opStart = -1;
  const stack: Frame[] = [];
  let skipped = 0; // containers opened beyond maxDepth, still being skipped
  // Inline image: BI <dict entries> ID <data> EI
  let inlineStart = -1;
  let truncated = false;

  const push = (value: Operand) => {
    if (skipped > 0) return;
    const target = stack.length ? stack[stack.length - 1].items : args;
    if (target.length < maxArgs) target.push(value);
  };
  const close = () => {
    const frame = stack.pop()!;
    push(frame.kind === 'array' ? frame.items : toDict(frame.items));
  };
  const emit = (op: string, start: number, end: number, opArgs: Operand[]) => {
    ops.push({ op, args: opArgs, index: ops.length, start, end });
    args = [];
    opStart = -1;
  };
  const finishInline = (end: number) => {
    emit('BI', inlineStart, end, [toDict(args)]);
    inlineStart = -1;
  };

  while (pos < n) {
    if (ops.length >= maxOps) {
      truncated = true;
      break;
    }
    const c = bytes[pos];
    if (isWhite(c)) {
      pos++;
      continue;
    }
    if (c === 0x25) {
      while (pos < n && bytes[pos] !== 0x0a && bytes[pos] !== 0x0d) pos++;
      continue;
    }
    const tokenStart = pos;
    if (opStart < 0 && inlineStart < 0) opStart = pos;
    if (c === 0x28) {
      const out: number[] = [];
      let depth = 1;
      pos++;
      while (pos < n) {
        const b = bytes[pos++];
        if (b === 0x5c) {
          if (pos >= n) break;
          const e = bytes[pos++];
          if (e === 0x6e) out.push(0x0a);
          else if (e === 0x72) out.push(0x0d);
          else if (e === 0x74) out.push(0x09);
          else if (e === 0x62) out.push(0x08);
          else if (e === 0x66) out.push(0x0c);
          else if (e >= 0x30 && e <= 0x37) {
            let v = e - 0x30;
            for (let k = 0; k < 2 && pos < n && bytes[pos] >= 0x30 && bytes[pos] <= 0x37; k++)
              v = v * 8 + bytes[pos++] - 0x30;
            out.push(v & 0xff);
          } else if (e === 0x0d) {
            if (bytes[pos] === 0x0a) pos++; // line continuation
          } else if (e !== 0x0a) out.push(e);
        } else if (b === 0x28) {
          depth++;
          out.push(b);
        } else if (b === 0x29) {
          if (--depth === 0) break;
          out.push(b);
        } else if (b === 0x0d) {
          // An unescaped end-of-line is a single LF.
          if (bytes[pos] === 0x0a) pos++;
          out.push(0x0a);
        } else out.push(b);
      }
      push({ type: 'string', bytes: Uint8Array.from(out), hex: false, start: tokenStart, end: pos });
    } else if (c === 0x3c && bytes[pos + 1] === 0x3c) {
      pos += 2;
      if (skipped > 0 || stack.length >= maxDepth) skipped++;
      else stack.push({ kind: 'dict', items: [] });
    } else if (c === 0x3c) {
      const out: number[] = [];
      let high = -1;
      pos++;
      while (pos < n && bytes[pos] !== 0x3e) {
        const v = hexValue(bytes[pos++]);
        if (v < 0) continue;
        if (high < 0) high = v;
        else {
          out.push(high * 16 + v);
          high = -1;
        }
      }
      if (high >= 0) out.push(high * 16);
      if (pos < n) pos++;
      push({ type: 'string', bytes: Uint8Array.from(out), hex: true, start: tokenStart, end: pos });
    } else if (c === 0x3e) {
      pos += bytes[pos + 1] === 0x3e ? 2 : 1;
      if (skipped > 0) skipped--;
      else if (stack.length && stack[stack.length - 1].kind === 'dict') close();
    } else if (c === 0x5b) {
      pos++;
      if (skipped > 0 || stack.length >= maxDepth) skipped++;
      else stack.push({ kind: 'array', items: [] });
    } else if (c === 0x5d) {
      pos++;
      if (skipped > 0) skipped--;
      else if (stack.length && stack[stack.length - 1].kind === 'array') close();
    } else if (c === 0x2f) {
      pos++;
      let name = '';
      while (pos < n && isRegular(bytes[pos])) {
        let b = bytes[pos++];
        if (b === 0x23 && pos + 1 < n && hexValue(bytes[pos]) >= 0 && hexValue(bytes[pos + 1]) >= 0) {
          b = hexValue(bytes[pos]) * 16 + hexValue(bytes[pos + 1]);
          pos += 2;
        }
        if (name.length < MAX_NAME) name += String.fromCharCode(b);
      }
      push({ type: 'name', name });
    } else if (isDigit(c) || c === 0x2b || c === 0x2d || c === 0x2e) {
      // Lenient like pdf.js: signs, digits and one decimal point; "12Tj" is 12 then Tj.
      let negative = false;
      while (pos < n && (bytes[pos] === 0x2b || bytes[pos] === 0x2d))
        negative = bytes[pos++] === 0x2d || negative;
      // Fraction digits are summed as an integer and divided once, so "0.102" reads as 0.102
      // (not 0.10200000000000001) and is written back unchanged.
      let whole = 0;
      let fraction = 0;
      let scale = 0;
      while (pos < n && (isDigit(bytes[pos]) || (bytes[pos] === 0x2e && scale === 0))) {
        const b = bytes[pos++];
        if (b === 0x2e) scale = 1;
        else if (scale) {
          // Digits past 15 places are dropped: a 400-digit fraction would overflow the divisor to NaN.
          if (scale < 1e15) {
            fraction = fraction * 10 + (b - 0x30);
            scale *= 10;
          }
        } else whole = whole * 10 + (b - 0x30);
      }
      if (pos === tokenStart) pos++;
      const value = scale > 1 ? (whole * scale + fraction) / scale : whole;
      push(negative ? -value : value);
    } else if (c === 0x28 || c === 0x29 || c === 0x7b || c === 0x7d) {
      pos++; // stray ")" or PostScript braces
    } else {
      let keyword = '';
      while (pos < n && isRegular(bytes[pos])) {
        if (keyword.length < MAX_KEYWORD) keyword += String.fromCharCode(bytes[pos]);
        pos++;
      }
      if (keyword === 'true' || keyword === 'false') push(keyword === 'true');
      else if (keyword === 'null') push(null);
      else {
        // A keyword closes any unterminated array or dictionary ("[(a) TJ" still shows "a").
        while (stack.length) close();
        skipped = 0;
        if (inlineStart >= 0) {
          if (keyword !== 'ID') {
            finishInline(tokenStart);
            opStart = tokenStart;
          } else {
            // One whitespace byte separates ID from the data.
            const dataStart = pos < n && isWhite(bytes[pos]) ? pos + 1 : pos;
            const end = inlineImageEnd(bytes, dataStart, toDict(args));
            pos = end;
            finishInline(end);
            continue;
          }
        }
        if (keyword === 'BI') {
          inlineStart = tokenStart;
          args = [];
          opStart = -1;
        } else emit(keyword, opStart < 0 ? tokenStart : opStart, pos, args);
      }
    }
  }
  if (inlineStart >= 0) finishInline(n);
  return { ops, truncated };
}

/** End of an inline image (just after "EI"), or the end of the stream. */
function inlineImageEnd(bytes: Uint8Array, dataStart: number, dict: PdfDictToken): number {
  const n = bytes.length;
  const isEI = (i: number) =>
    bytes[i] === 0x45 &&
    bytes[i + 1] === 0x49 &&
    (i + 2 >= n || isWhite(bytes[i + 2]) || isDelimiter(bytes[i + 2]));
  const length = dict.entries.get('L') ?? dict.entries.get('Length');
  if (typeof length === 'number' && length >= 0 && dataStart + length <= n) {
    let i = dataStart + length;
    while (i < n && isWhite(bytes[i])) i++;
    if (isEI(i)) return i + 2;
  }
  // Like pdf.js: "EI" after whitespace, followed by bytes that look like content, not data.
  for (let i = dataStart; i + 1 < n; i++) {
    if (!isEI(i) || (i > dataStart && !isWhite(bytes[i - 1]))) continue;
    let plausible = true;
    for (let j = i + 2; j < Math.min(n, i + 34); j++) {
      const b = bytes[j];
      if (b > 0x7e || (b < 0x20 && !isWhite(b))) {
        plausible = false;
        break;
      }
    }
    if (plausible) return i + 2;
  }
  return n;
}

// ---------------------------------------------------------------------------
// Matrices and colours
// ---------------------------------------------------------------------------

const IDENTITY: Matrix = [1, 0, 0, 1, 0, 0];

/** m1 × m2: apply m1, then m2. */
export function mul(m1: readonly number[], m2: readonly number[]): Matrix {
  return [
    m1[0] * m2[0] + m1[1] * m2[2],
    m1[0] * m2[1] + m1[1] * m2[3],
    m1[2] * m2[0] + m1[3] * m2[2],
    m1[2] * m2[1] + m1[3] * m2[3],
    m1[4] * m2[0] + m1[5] * m2[2] + m2[4],
    m1[4] * m2[1] + m1[5] * m2[3] + m2[5],
  ];
}

export type ColorSpaceKind = 'gray' | 'rgb' | 'cmyk' | 'other';

export interface Fill {
  space: ColorSpaceKind;
  /** Components as written (0–1 for device spaces). */
  comps: number[];
  /** "#rrggbb" for gray/rgb/cmyk, null for other spaces. */
  hex: string | null;
  /** Colour-space resource name when the space is not a device space name ("CS0"). */
  name?: string;
}

const clamp01 = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const hex2 = (v: number) =>
  Math.round(clamp01(v) * 255)
    .toString(16)
    .padStart(2, '0');

/**
 * DeviceCMYK → sRGB 0–255 with the polynomial pdf.js renders with (pdf.js DeviceCmykCS, Apache-2.0), so a
 * swatch matches the canvas: (0,1,1,0) → #ff2e17, not the naive #ff0000. The components are kept exactly.
 */
function cmykToRgb(c: number, m: number, y: number, k: number): [number, number, number] {
  return [
    255 +
      c *
        (-4.387332384609988 * c +
          54.48615194189176 * m +
          18.82290502165302 * y +
          212.25662451639585 * k -
          285.2331026137004) +
      m * (1.7149763477362134 * m - 5.6096736904047315 * y - 17.873870861415444 * k - 5.497006427196366) +
      y * (-2.5217340131683033 * y - 21.248923337353073 * k + 17.5119270841813) +
      k * (-21.86122147463605 * k - 189.48180835922747),
    255 +
      c *
        (8.841041422036149 * c +
          60.118027045597366 * m +
          6.871425592049007 * y +
          31.159100130055922 * k -
          79.2970844816548) +
      m * (-15.310361306967817 * m + 17.575251261109482 * y + 131.35250912493976 * k - 190.9453302588951) +
      y * (4.444339102852739 * y + 9.8632861493405 * k - 24.86741582555878) +
      k * (-20.737325471181034 * k - 187.80453709719578),
    255 +
      c *
        (0.8842522430003296 * c +
          8.078677503112928 * m +
          30.89978309703729 * y -
          0.23883238689178934 * k -
          14.183576799673286) +
      m * (10.49593273432072 * m + 63.02378494754052 * y + 50.606957656360734 * k - 112.23884253719248) +
      y * (0.03296041114873217 * y + 115.60384449646641 * k - 193.58209356861505) +
      k * (-22.33816807309886 * k - 180.12613974708367),
  ];
}

/** sRGB hex for device colour components (CMYK as pdf.js renders it, not an ICC profile). */
export function colorHex(space: ColorSpaceKind, comps: readonly number[]): string | null {
  if (space === 'gray' && comps.length >= 1) return `#${hex2(comps[0]).repeat(3)}`;
  if (space === 'rgb' && comps.length >= 3) return `#${hex2(comps[0])}${hex2(comps[1])}${hex2(comps[2])}`;
  if (space === 'cmyk' && comps.length >= 4) {
    const [c, m, y, k] = comps.slice(0, 4).map(clamp01);
    return `#${cmykToRgb(c, m, y, k)
      .map((v) => hex2(v / 255))
      .join('')}`;
  }
  return null;
}

const DEFAULT_COMPS: Record<ColorSpaceKind, number[]> = {
  gray: [0],
  rgb: [0, 0, 0],
  cmyk: [0, 0, 0, 1],
  other: [],
};

function makeFill(space: ColorSpaceKind, comps: number[], name?: string): Fill {
  return { space, comps, hex: colorHex(space, comps), ...(name ? { name } : {}) };
}

const BLACK: Fill = makeFill('gray', [0]);

// ---------------------------------------------------------------------------
// Text-state interpreter
// ---------------------------------------------------------------------------

/** Glyph metrics for one font resource (see pdf-fonts.ts fontMetrics). */
export interface FontMetrics {
  /** Split shown bytes into character codes. Must cover the bytes in order. */
  codes(bytes: Uint8Array): { code: number; length: number }[];
  /** Horizontal advance in text space for a font size of 1 (glyph width / 1000). */
  width(code: number): number;
}

interface FormXObject {
  /** Decoded content stream of the form. */
  content: Uint8Array;
  /** The form's /Matrix (default identity). */
  matrix?: readonly number[];
}

export interface InterpretOptions {
  /** Metrics for a font resource; without them glyph positions after the first are unknown. */
  font?: (resource: string, path: readonly string[]) => FontMetrics | null | undefined;
  /** ExtGState lookup for "gs": fill (ca) and stroke (CA) alpha. */
  extGState?: (
    name: string,
    path: readonly string[],
  ) => { ca?: number; CA?: number; LW?: number } | null | undefined;
  /** Kind of a colour-space resource for "cs"/"CS" (ICCBased N=3 → 'rgb', etc.). */
  colorSpace?: (name: string, path: readonly string[]) => ColorSpaceKind | null | undefined;
  /** XObject lookup for "Do". Return a form to recurse into it, 'image' to just report it. */
  xobject?: (name: string, path: readonly string[]) => FormXObject | 'image' | null | undefined;
  /** Form XObject nesting followed (default 3). */
  maxDepth?: number;
  /** Operators interpreted across the page and its forms (default 2,000,000). */
  maxOps?: number;
  /** q nesting kept (default 256); deeper q/Q pairs are counted but not saved. */
  maxStack?: number;
  /** Initial CTM (default identity). */
  ctm?: Matrix;
}

export interface Glyph {
  code: number;
  /** Bytes of this code (1 or 2). */
  length: number;
  /** Byte offset of the code within its string part. */
  offset: number;
  /** Index of the TJ part holding the code. */
  part: number;
  /** Glyph origin in user space. */
  x: number;
  y: number;
  /** Horizontal text-space advance, including Tc/Tw and scaled by Tz. */
  advance: number;
}

type TextPart =
  | { kind: 'string'; bytes: Uint8Array; hex: boolean; start: number; end: number }
  | { kind: 'adjust'; value: number };

export interface TextShow {
  op: 'Tj' | 'TJ' | "'" | '"';
  /** Index of the show operator in its stream; btIndex/etIndex bracket it (-1 when missing). */
  opIndex: number;
  btIndex: number;
  etIndex: number;
  /** Byte range of the show operator (operands included) in its stream. */
  start: number;
  end: number;
  /** Form XObject names from the page down; [] = page content. */
  path: string[];
  /**
   * The `Do` operators that led here, one per name of `path`: the byte offset of each in its own stream. Two
   * drawings of one form are told apart by it (remove-text.ts rewrites one drawing only).
   */
  chain: number[];
  /** Font resource name ("F1"), null before any Tf. */
  font: string | null;
  size: number;
  charSpacing: number;
  wordSpacing: number;
  /** Horizontal scaling in percent (Tz; 100 = normal). */
  hScale: number;
  leading: number;
  rise: number;
  renderMode: number;
  /** Tm and CTM when the show starts. */
  textMatrix: Matrix;
  ctm: Matrix;
  /** Text space → user space: [size·Tz, 0, 0, size, 0, rise] × Tm × CTM. Same as pdf.js item.transform. */
  matrix: Matrix;
  /** First glyph origin in user space (matrix e, f). */
  origin: [number, number];
  /** User-space pen position after the show, or null without font metrics. */
  endPoint: [number, number] | null;
  fill: Fill;
  stroke: Fill;
  alpha: number;
  strokeAlpha: number;
  /** Line width (w) in user space units of the CTM, for stroked text (Tr 1, 2, 5, 6). */
  lineWidth: number;
  /** All shown string bytes, concatenated. */
  bytes: Uint8Array;
  /** Tj/'/": one string part; TJ: its strings and kerning numbers in order. */
  parts: TextPart[];
  /** Per-code positions, or null without font metrics. */
  glyphs: Glyph[] | null;
}

interface XObjectUse {
  name: string;
  path: string[];
  /** The `Do` operators that led to the stream holding this one (TextShow.chain), and its own byte range there. */
  chain: number[];
  start: number;
  end: number;
  opIndex: number;
  ctm: Matrix;
  kind: 'form' | 'image' | 'unknown';
  /** True when the form's content was interpreted (within maxDepth and the op budget). */
  expanded: boolean;
}

export interface InterpretResult {
  shows: TextShow[];
  xobjects: XObjectUse[];
  /** Operators interpreted, including forms. */
  opCount: number;
  /** Paths filled (f, F, f*, B, B*, b, b*) and inline images drawn, forms included: what a page is made of. */
  fills: number;
  inlineImages: number;
  /** True when the op budget ran out. */
  truncated: boolean;
}

interface GState {
  ctm: Matrix;
  fill: Fill;
  stroke: Fill;
  alpha: number;
  strokeAlpha: number;
  lineWidth: number;
  font: string | null;
  metrics: FontMetrics | null;
  size: number;
  tc: number;
  tw: number;
  tz: number;
  tl: number;
  ts: number;
  tr: number;
}

const isName = (v: Operand | undefined): v is PdfNameToken =>
  !!v && typeof v === 'object' && !Array.isArray(v) && v.type === 'name';
const isString = (v: Operand | undefined): v is PdfStringToken =>
  !!v && typeof v === 'object' && !Array.isArray(v) && v.type === 'string';
const finite = (v: Operand | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

/** The last n operands when they are all numbers (operators ignore extra leading operands). */
function numbers(args: Operand[], n: number): number[] | null {
  if (args.length < n) return null;
  const out = args.slice(args.length - n);
  return out.every(finite) ? (out as number[]) : null;
}

function concat(chunks: Uint8Array[]): Uint8Array {
  if (chunks.length === 1) return chunks[0];
  const out = new Uint8Array(chunks.reduce((sum, c) => sum + c.length, 0));
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.length;
  }
  return out;
}

/**
 * Interpret a page (or form) content stream and report every text show with its full
 * text state, colour and position. Never throws on malformed content.
 */
export function interpretContent(content: Uint8Array, options: InterpretOptions = {}): InterpretResult {
  const maxDepth = options.maxDepth ?? 3;
  const maxStack = options.maxStack ?? 256;
  const budget = { left: options.maxOps ?? 2_000_000, truncated: false };
  const shows: TextShow[] = [];
  const xobjects: XObjectUse[] = [];
  const fontCache = new Map<string, FontMetrics | null>();
  let opCount = 0;
  let fills = 0;
  let inlineImages = 0;

  let gs: GState = {
    ctm: options.ctm ?? IDENTITY,
    fill: BLACK,
    stroke: BLACK,
    alpha: 1,
    strokeAlpha: 1,
    lineWidth: 1,
    font: null,
    metrics: null,
    size: 0,
    tc: 0,
    tw: 0,
    tz: 100,
    tl: 0,
    ts: 0,
    tr: 0,
  };

  const lookupFont = (name: string, path: string[]): FontMetrics | null => {
    const key = `${path.join('\u0000')}\u0001${name}`;
    if (!fontCache.has(key)) {
      let metrics: FontMetrics | null = null;
      try {
        metrics = options.font?.(name, path) ?? null;
      } catch {
        metrics = null;
      }
      fontCache.set(key, metrics);
    }
    return fontCache.get(key) ?? null;
  };

  const run = (bytes: Uint8Array, path: string[], chain: number[]) => {
    if (budget.left <= 0) {
      budget.truncated = true;
      return;
    }
    const { ops, truncated } = tokenizeContent(bytes, { maxOps: budget.left });
    budget.left -= ops.length;
    opCount += ops.length;
    if (truncated) budget.truncated = true;

    const stack: GState[] = [];
    let overflow = 0;
    let tm: Matrix = IDENTITY;
    let tlm: Matrix = IDENTITY;
    let btIndex = -1;
    let blockShows: TextShow[] = [];

    const moveLine = (tx: number, ty: number) => {
      tlm = mul([1, 0, 0, 1, tx, ty], tlm);
      tm = tlm;
    };

    const show = (op: TextShow['op'], record: ContentOp, items: Operand[]) => {
      const th = gs.tz / 100;
      const size = gs.size;
      const textMatrix = tm;
      const scale = (m: Matrix): Matrix => mul([size * th, 0, 0, size, 0, gs.ts], m);
      const matrix = scale(mul(tm, gs.ctm));
      const parts: TextPart[] = [];
      const chunks: Uint8Array[] = [];
      const glyphs: Glyph[] | null = gs.metrics ? [] : null;
      for (const item of items) {
        if (finite(item)) {
          parts.push({ kind: 'adjust', value: item });
          tm = mul([1, 0, 0, 1, (-item / 1000) * size * th, 0], tm);
        } else if (isString(item)) {
          const index = parts.length;
          parts.push({ kind: 'string', bytes: item.bytes, hex: item.hex, start: item.start, end: item.end });
          chunks.push(item.bytes);
          if (!gs.metrics || !glyphs) continue;
          let codes: { code: number; length: number }[] = [];
          try {
            codes = gs.metrics.codes(item.bytes);
          } catch {
            codes = [];
          }
          let offset = 0;
          for (const { code, length } of codes) {
            const m = mul(tm, gs.ctm);
            let w = 0;
            try {
              w = gs.metrics.width(code);
            } catch {
              w = 0;
            }
            const advance =
              ((Number.isFinite(w) ? w : 0) * size + gs.tc + (length === 1 && code === 32 ? gs.tw : 0)) * th;
            glyphs.push({
              code,
              length,
              offset,
              part: index,
              x: gs.ts * m[2] + m[4],
              y: gs.ts * m[3] + m[5],
              advance,
            });
            offset += length;
            tm = mul([1, 0, 0, 1, advance, 0], tm);
          }
        }
      }
      const after = mul(tm, gs.ctm);
      const result: TextShow = {
        op,
        opIndex: record.index,
        btIndex,
        etIndex: -1,
        start: record.start,
        end: record.end,
        path,
        chain,
        font: gs.font,
        size,
        charSpacing: gs.tc,
        wordSpacing: gs.tw,
        hScale: gs.tz,
        leading: gs.tl,
        rise: gs.ts,
        renderMode: gs.tr,
        textMatrix,
        ctm: gs.ctm,
        matrix,
        origin: [matrix[4], matrix[5]],
        endPoint: glyphs ? [gs.ts * after[2] + after[4], gs.ts * after[3] + after[5]] : null,
        fill: gs.fill,
        stroke: gs.stroke,
        alpha: gs.alpha,
        strokeAlpha: gs.strokeAlpha,
        lineWidth: gs.lineWidth,
        bytes: concat(chunks),
        parts,
        glyphs,
      };
      shows.push(result);
      blockShows.push(result);
    };

    const setColor = (stroke: boolean, fill: Fill) => {
      if (stroke) gs.stroke = fill;
      else gs.fill = fill;
    };

    const spaceOf = (name: string): ColorSpaceKind => {
      if (name === 'DeviceGray' || name === 'G' || name === 'CalGray') return 'gray';
      if (name === 'DeviceRGB' || name === 'RGB' || name === 'CalRGB') return 'rgb';
      if (name === 'DeviceCMYK' || name === 'CMYK') return 'cmyk';
      if (name === 'Pattern') return 'other';
      try {
        return options.colorSpace?.(name, path) ?? 'other';
      } catch {
        return 'other';
      }
    };

    for (const record of ops) {
      const { op, args } = record;
      switch (op) {
        case 'q':
          if (stack.length < maxStack) stack.push({ ...gs });
          else overflow++;
          break;
        case 'Q':
          if (overflow > 0) overflow--;
          else if (stack.length) gs = stack.pop()!;
          break;
        case 'cm': {
          const m = numbers(args, 6);
          if (m) gs.ctm = mul(m, gs.ctm);
          break;
        }
        case 'BT':
          tm = tlm = IDENTITY;
          btIndex = record.index;
          blockShows = [];
          break;
        case 'ET':
          for (const s of blockShows) s.etIndex = record.index;
          blockShows = [];
          btIndex = -1;
          break;
        case 'Tf': {
          const font = args[args.length - 2];
          const size = args[args.length - 1];
          if (isName(font) && finite(size)) {
            gs.font = font.name;
            gs.size = size;
            gs.metrics = lookupFont(font.name, path);
          }
          break;
        }
        case 'w': {
          const v = numbers(args, 1)?.[0];
          if (v !== undefined && v >= 0) gs.lineWidth = v;
          break;
        }
        case 'Tc':
        case 'Tw':
        case 'Tz':
        case 'TL':
        case 'Ts':
        case 'Tr': {
          const v = numbers(args, 1)?.[0];
          if (v === undefined) break;
          if (op === 'Tc') gs.tc = v;
          else if (op === 'Tw') gs.tw = v;
          else if (op === 'Tz') gs.tz = v;
          else if (op === 'TL') gs.tl = v;
          else if (op === 'Ts') gs.ts = v;
          else gs.tr = v;
          break;
        }
        case 'Td':
        case 'TD': {
          const v = numbers(args, 2);
          if (!v) break;
          if (op === 'TD') gs.tl = -v[1];
          moveLine(v[0], v[1]);
          break;
        }
        case 'Tm': {
          const m = numbers(args, 6);
          if (m) tm = tlm = m as Matrix;
          break;
        }
        case 'T*':
          moveLine(0, -gs.tl);
          break;
        case 'Tj': {
          const s = args[args.length - 1];
          if (isString(s)) show('Tj', record, [s]);
          break;
        }
        case 'TJ': {
          const a = args[args.length - 1];
          if (Array.isArray(a)) show('TJ', record, a);
          break;
        }
        case "'": {
          const s = args[args.length - 1];
          moveLine(0, -gs.tl);
          if (isString(s)) show("'", record, [s]);
          break;
        }
        case '"': {
          const [aw, ac, s] = args.slice(-3);
          if (finite(aw) && finite(ac)) {
            gs.tw = aw;
            gs.tc = ac;
          }
          moveLine(0, -gs.tl);
          if (isString(s)) show('"', record, [s]);
          break;
        }
        case 'g':
        case 'G': {
          const v = numbers(args, 1);
          if (v) setColor(op === 'G', makeFill('gray', v));
          break;
        }
        case 'rg':
        case 'RG': {
          const v = numbers(args, 3);
          if (v) setColor(op === 'RG', makeFill('rgb', v));
          break;
        }
        case 'k':
        case 'K': {
          const v = numbers(args, 4);
          if (v) setColor(op === 'K', makeFill('cmyk', v));
          break;
        }
        case 'cs':
        case 'CS': {
          const name = args[args.length - 1];
          if (!isName(name)) break;
          const space = spaceOf(name.name);
          const device = /^(Device(Gray|RGB|CMYK)|G|RGB|CMYK)$/.test(name.name);
          setColor(op === 'CS', makeFill(space, DEFAULT_COMPS[space], device ? undefined : name.name));
          break;
        }
        case 'sc':
        case 'scn':
        case 'SC':
        case 'SCN': {
          const stroke = op === 'SC' || op === 'SCN';
          const current = stroke ? gs.stroke : gs.fill;
          const comps = args.filter(finite).slice(-33);
          // A trailing name is a pattern; pattern colours are not device colours.
          const space = isName(args[args.length - 1]) ? 'other' : current.space;
          setColor(stroke, makeFill(space, comps, current.name));
          break;
        }
        case 'f':
        case 'F':
        case 'f*':
        case 'B':
        case 'B*':
        case 'b':
        case 'b*':
          fills++;
          break;
        case 'BI':
          inlineImages++;
          break;
        case 'gs': {
          const name = args[args.length - 1];
          if (!isName(name)) break;
          let state: { ca?: number; CA?: number; LW?: number } | null | undefined = null;
          try {
            state = options.extGState?.(name.name, path);
          } catch {
            state = null;
          }
          if (finite(state?.ca)) gs.alpha = clamp01(state.ca);
          if (finite(state?.CA)) gs.strokeAlpha = clamp01(state.CA);
          if (finite(state?.LW) && state.LW >= 0) gs.lineWidth = state.LW;
          break;
        }
        case 'Do': {
          const name = args[args.length - 1];
          if (!isName(name)) break;
          let target: FormXObject | 'image' | null | undefined = null;
          try {
            target = options.xobject?.(name.name, path);
          } catch {
            target = null;
          }
          const use: XObjectUse = {
            name: name.name,
            path,
            chain,
            start: record.start,
            end: record.end,
            opIndex: record.index,
            ctm: gs.ctm,
            kind: target === 'image' ? 'image' : target ? 'form' : 'unknown',
            expanded: false,
          };
          xobjects.push(use);
          if (target && target !== 'image' && path.length < maxDepth && budget.left > 0) {
            const saved = gs;
            const matrix =
              target.matrix?.length === 6 && target.matrix.every(Number.isFinite) ? target.matrix : IDENTITY;
            gs = { ...gs, ctm: mul(matrix, gs.ctm) };
            use.expanded = true;
            run(target.content, [...path, name.name], [...chain, record.start]);
            gs = saved;
          }
          break;
        }
      }
    }
    // Shows of an unterminated BT keep etIndex -1.
  };

  run(content, [], []);
  return { shows, xobjects, opCount, fills, inlineImages, truncated: budget.truncated };
}
