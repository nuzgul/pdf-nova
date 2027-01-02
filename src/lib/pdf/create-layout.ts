/**
 * Layout engine of Create PDF (create.ts): colours, text measuring and wrapping with a font character check, page
 * primitives in top-down coordinates, the body syntax parser and `Flow`, which pours parsed blocks into a column
 * and continues on new pages without ever drawing below the column's bottom.
 */
import {
  appendBezierCurve,
  clip,
  closePath,
  endPath,
  moveTo,
  popGraphicsState,
  pushGraphicsState,
  rgb,
  setCharacterSpacing,
  setTextRenderingMode,
  TextRenderingMode,
  type PDFDocument,
  type PDFFont,
  type PDFImage,
  type PDFPage,
} from 'pdf-lib';
import { PdfOpError } from './ops';
import type { TemplateDesign } from './create-designs';

export type Color = ReturnType<typeof rgb>;
export type Rgb = [number, number, number];
export const hexRgb = (value: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255) as Rgb;
export const mix = (a: Rgb, b: Rgb, t: number): Rgb => a.map((x, i) => x + (b[i] - x) * t) as Rgb;
export const color = (v: Rgb) => rgb(...v);
/** WCAG relative luminance. */
export const luminance = (v: Rgb) =>
  v
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
export const WHITE: Rgb = [1, 1, 1];
const INK: Rgb = [0.106, 0.133, 0.188];
const BLACK: Rgb = [0, 0, 0];

/** Colours of one column (the page, or a filled side column). */
export interface Scheme {
  ink: Color;
  muted: Color;
  /** Headings, markers, figures. */
  accent: Color;
  rule: Color;
  /** Light accent fill (callouts, bands, zebra rows) and the meter track. */
  tint: Color;
  track: Color;
  /** Alternate table rows. */
  stripe: Color;
  /** Filled accent boxes (stat boxes, table headers, totals) and the text on them. */
  strong: Color;
  onStrong: Color;
  /** The column's own background (rings around timeline dots). */
  paper: Color;
}
export function pageScheme(accentHex: string): Scheme {
  const a = hexRgb(accentHex);
  // A very light accent would be unreadable as text: darken it for text, keep it for fills.
  const text = luminance(a) > 0.35 ? mix(a, BLACK, 0.45) : a;
  return {
    ink: color(INK),
    muted: color([0.36, 0.4, 0.46]),
    accent: color(text),
    rule: color([0.85, 0.87, 0.9]),
    tint: color(mix(a, WHITE, 0.9)),
    track: color(mix(a, WHITE, 0.8)),
    stripe: color(mix(a, WHITE, 0.95)),
    strong: color(a),
    onStrong: color(luminance(a) > 0.45 ? INK : WHITE),
    paper: color(WHITE),
  };
}
/** Scheme of a column filled with `bg` (white text on dark fills, ink on light ones). */
export function fillScheme(bg: Rgb, accentHex: string, accent2?: string): Scheme {
  if (luminance(bg) > 0.45)
    return {
      ...pageScheme(accentHex),
      paper: color(bg),
      tint: color(mix(bg, WHITE, 0.6)),
      stripe: color(mix(bg, WHITE, 0.45)),
      track: color(mix(bg, BLACK, 0.09)),
    };
  const hi = accent2 ? hexRgb(accent2) : WHITE;
  return {
    ink: color(WHITE),
    muted: color(mix(WHITE, bg, 0.22)),
    accent: color(hi),
    rule: color(mix(bg, WHITE, 0.3)),
    tint: color(mix(bg, WHITE, 0.12)),
    track: color(mix(bg, WHITE, 0.25)),
    stripe: color(mix(bg, WHITE, 0.06)),
    strong: color(mix(bg, WHITE, 0.14)),
    onStrong: color(WHITE),
    paper: color(bg),
  };
}

export interface TextStyle {
  font: PDFFont;
  size: number;
  color: Color;
  /** Line height as a multiple of the size. */
  lh?: number;
  /** Extra space between letters, in points. */
  track?: number;
  upper?: boolean;
}
export const lineHeight = (st: TextStyle) => st.size * (st.lh ?? 1.45);
/**
 * Letter spacing as drawn: at most 0.09 em. Text readers (pdf.js, pdftotext, ATS parsers) read a gap wider than about
 * 0.1 em between letters as a space, so a more widely tracked heading came out as "S U M M A R Y" and an ATS found
 * no sections in a resume made here.
 */
const tracking = (st: TextStyle) => Math.min(st.track ?? 0, st.size * 0.09);

const charsets = new WeakMap<PDFFont, Set<number>>();
const BULLET = ['•', '·', '-'];
/**
 * Stand-ins, best first, for characters a design font often lacks. Text pasted from Word, read from a PDF or written
 * by the AI review brings these in (Word's Symbol-font bullets are private-use characters).
 */
const STAND_INS: Record<string, string[]> = {
  '\uF0B7': BULLET,
  '\uF0A7': BULLET,
  '\uF076': BULLET,
  '\uF0D8': BULLET,
  '\uF0FC': ['✓', '•', '-'],
  '●': BULLET,
  '○': BULLET,
  '◦': BULLET,
  '▪': BULLET,
  '▫': BULLET,
  '■': BULLET,
  '□': BULLET,
  '◆': BULLET,
  '◇': BULLET,
  '►': BULLET,
  '▸': BULLET,
  '▶': BULLET,
  '➢': BULLET,
  '➤': BULLET,
  '❖': BULLET,
  '⁃': BULLET,
  '‣': BULLET,
  '∙': BULLET,
  '★': ['*'],
  '☆': ['*'],
  '✓': ['•', '-'],
  '✔': ['✓', '•', '-'],
  '✗': ['x'],
  '✘': ['x'],
  '‘': ["'"],
  '’': ["'"],
  '‚': [','],
  '‛': ["'"],
  '′': ["'"],
  '“': ['"'],
  '”': ['"'],
  '„': ['"'],
  '″': ['"'],
  '«': ['"'],
  '»': ['"'],
  '‹': ["'"],
  '›': ["'"],
  '‐': ['-'],
  '‑': ['-'],
  '‒': ['–', '-'],
  '–': ['-'],
  '—': ['–', '-'],
  '―': ['—', '–', '-'],
  '−': ['-'],
  '…': ['...'],
  '→': ['->'],
  '⇒': ['=>'],
  '➔': ['->'],
  '←': ['<-'],
  '↔': ['<->'],
  '≥': ['>='],
  '≤': ['<='],
  '≠': ['!='],
  '×': ['x'],
  '÷': ['/'],
  '™': ['TM'],
  '©': ['(c)'],
  '®': ['(R)'],
  '€': ['EUR'],
  '£': ['GBP'],
  '¥': ['JPY'],
  '₹': ['INR'],
  '₺': ['TRY'],
  '₽': ['RUB'],
  '₩': ['KRW'],
  '°': [' deg'],
};
/** Spaces of every width. */
const SPACE = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/u;
/** Characters that draw nothing or cannot be drawn by a text font: zero-width, joiners, soft hyphen, emoji. */
const INVISIBLE =
  /[\u00AD\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFEFF\uFE00-\uFE0F]|\p{Extended_Pictographic}|\p{Co}/u;
/**
 * The text with only characters the font can draw: a character it lacks is replaced by a stand-in it has (bullets,
 * quotes, dashes, arrows, ligatures split by NFKC), an invisible one is dropped. What still cannot be drawn is
 * reported by name, because standard fonts would throw and embedded ones would draw empty boxes.
 */
export function fitChars(text: string, has: (char: string) => boolean): string {
  let out = '';
  const missing = new Set<string>();
  const ok = (s: string) => [...s].every(has);
  for (const char of text) {
    if (char === '\n' || (has(char) && !INVISIBLE.test(char))) out += char;
    else if (SPACE.test(char)) out += has(' ') ? ' ' : '';
    else {
      const nfkc = char.normalize('NFKC');
      const pick = [...(STAND_INS[char] ?? []), ...(nfkc !== char ? [nfkc] : [])].find(ok);
      if (pick !== undefined) out += pick;
      else if (!INVISIBLE.test(char)) missing.add(char);
    }
  }
  if (missing.size)
    throw new PdfOpError('UNSUPPORTED', 'pdf.createFontChars', { chars: [...missing].slice(0, 8).join(' ') });
  return out;
}
function fontHas(font: PDFFont) {
  let set = charsets.get(font);
  if (!set) charsets.set(font, (set = new Set(font.getCharacterSet())));
  const chars = set;
  return (char: string) => chars.has(char.codePointAt(0)!);
}
const shown = (text: string, st: TextStyle) =>
  fitChars(
    (st.upper ? text.toUpperCase() : text).replace(/\t/g, '    ').replace(/\r/g, ''),
    fontHas(st.font),
  );
const advances = new WeakMap<PDFFont, Map<string, number>>();
/**
 * Width as the sum of cached character advances: pdf-lib measures embedded fonts by running a full text layout
 * per call, which made wrapping take seconds. Ligatures can only make the drawn text narrower than this.
 */
export function textWidth(text: string, st: TextStyle) {
  let map = advances.get(st.font);
  if (!map) advances.set(st.font, (map = new Map()));
  let units = 0,
    n = 0;
  for (const char of text) {
    let w = map.get(char);
    if (w === undefined) map.set(char, (w = st.font.widthOfTextAtSize(char, 1000)));
    units += w;
    n++;
  }
  return (units * st.size) / 1000 + tracking(st) * Math.max(0, n - 1);
}

/** Word wrapping; a word longer than the line (a URL) is broken by character so nothing leaves the page. */
export function wrap(text: string, st: TextStyle, width: number): string[] {
  const out: string[] = [];
  for (const raw of shown(text, st).split('\n')) {
    let current = '';
    // Only ordinary spaces break lines (tabs are spaces by now): a no-break space keeps words together.
    for (const token of raw.split(/( +)/)) {
      if (!token) continue;
      if (textWidth(current + token, st) <= width) {
        current += token;
        continue;
      }
      if (current.trim()) {
        out.push(current.trimEnd());
        current = '';
      }
      for (const char of token.trimStart()) {
        if (current && textWidth(current + char, st) > width) {
          out.push(current);
          current = '';
        }
        current += char;
      }
    }
    out.push(current.trimEnd());
  }
  return out;
}

/** Shrinks a one-line text's size until it fits `width` (names, totals, figures). */
export function fit(text: string, st: TextStyle, width: number, min = 8): TextStyle {
  let size = st.size;
  const s = shown(text, st);
  while (size > min && textWidth(s, { ...st, size }) > width) size -= 0.5;
  return { ...st, size };
}

export class Canvas {
  readonly pages: PDFPage[] = [];
  constructor(
    readonly doc: PDFDocument,
    readonly W: number,
    readonly H: number,
    private decorate: (page: PDFPage, index: number) => void,
  ) {}
  page(i: number) {
    while (this.pages.length <= i) {
      if (this.pages.length >= 300) throw new PdfOpError('INVALID_INPUT', 'pdf.createTooManyPages');
      const page = this.doc.addPage([this.W, this.H]);
      this.pages.push(page);
      this.decorate(page, this.pages.length - 1);
    }
    return this.pages[i];
  }
  /** One line of text whose line box starts at `top`; `align` positions it in [x, x + w]. */
  text(
    i: number,
    text: string,
    x: number,
    top: number,
    st: TextStyle,
    align: 'start' | 'center' | 'end' = 'start',
    w = 0,
  ) {
    const s = shown(text, st);
    if (!s) return 0;
    const width = textWidth(s, st);
    const left = align === 'start' ? x : align === 'center' ? x + (w - width) / 2 : x + w - width;
    const baseline = top + lineHeight(st) / 2 + st.size * 0.33;
    const page = this.page(i);
    const track = tracking(st);
    if (track) page.pushOperators(setCharacterSpacing(track));
    page.drawText(s, { x: left, y: this.H - baseline, size: st.size, font: st.font, color: st.color });
    if (track) page.pushOperators(setCharacterSpacing(0));
    return width;
  }
  /**
   * Text that is not painted but is read by text extraction and ATS parsers: the "•" behind a drawn bullet shape,
   * so a list reads as a list.
   */
  hiddenText(i: number, text: string, x: number, top: number, st: TextStyle) {
    const page = this.page(i);
    page.pushOperators(setTextRenderingMode(TextRenderingMode.Invisible));
    this.text(i, text, x, top, st);
    page.pushOperators(setTextRenderingMode(TextRenderingMode.Fill));
  }
  /** Wrapped lines from `top`; returns the height used. Only for blocks known to fit (headers, covers). */
  lines(
    i: number,
    text: string,
    x: number,
    top: number,
    w: number,
    st: TextStyle,
    align: 'start' | 'center' | 'end' = 'start',
  ) {
    const L = lineHeight(st);
    const lines = wrap(text, st, w);
    lines.forEach((line, n) => this.text(i, line, x, top + n * L, st, align, w));
    return lines.length * L;
  }
  rect(
    i: number,
    x: number,
    top: number,
    w: number,
    h: number,
    fill?: Color,
    border?: Color,
    bw = 0.8,
    r = 0,
  ) {
    if (w <= 0 || h <= 0) return;
    const page = this.page(i);
    if (!r) {
      page.drawRectangle({
        x,
        y: this.H - top - h,
        width: w,
        height: h,
        color: fill,
        borderColor: border,
        borderWidth: border ? bw : 0,
      });
      return;
    }
    r = Math.min(r, w / 2, h / 2);
    page.drawSvgPath(
      `M ${r} 0 H ${w - r} A ${r} ${r} 0 0 1 ${w} ${r} V ${h - r} A ${r} ${r} 0 0 1 ${w - r} ${h} H ${r} A ${r} ${r} 0 0 1 0 ${h - r} V ${r} A ${r} ${r} 0 0 1 ${r} 0 Z`,
      { x, y: this.H - top, color: fill, borderColor: border, borderWidth: border ? bw : 0 },
    );
  }
  line(i: number, x1: number, top1: number, x2: number, top2: number, c: Color, thickness = 0.6) {
    this.page(i).drawLine({
      start: { x: x1, y: this.H - top1 },
      end: { x: x2, y: this.H - top2 },
      color: c,
      thickness,
    });
  }
  circle(i: number, cx: number, cy: number, r: number, fill?: Color, border?: Color, bw = 1) {
    this.page(i).drawCircle({
      x: cx,
      y: this.H - cy,
      size: r,
      color: fill,
      borderColor: border,
      borderWidth: border ? bw : 0,
    });
  }
  /** An SVG path (y down) whose origin is (x, top). */
  path(i: number, d: string, x: number, top: number, fill: Color) {
    this.page(i).drawSvgPath(d, { x, y: this.H - top, color: fill });
  }
  /** Small marker shapes (bullets, ornaments) centred on (cx, cy). */
  marker(
    i: number,
    kind: 'dot' | 'square' | 'dash' | 'diamond',
    cx: number,
    cy: number,
    s: number,
    c: Color,
  ) {
    if (kind === 'dot') this.circle(i, cx, cy, s * 0.5, c);
    else if (kind === 'square') this.rect(i, cx - s * 0.45, cy - s * 0.45, s * 0.9, s * 0.9, c);
    else if (kind === 'dash') this.rect(i, cx - s * 0.7, cy - 0.6, s * 1.4, 1.2, c);
    else
      this.page(i).drawSvgPath(`M 0 ${-s * 0.7} L ${s * 0.7} 0 L 0 ${s * 0.7} L ${-s * 0.7} 0 Z`, {
        x: cx,
        y: this.H - cy,
        color: c,
      });
  }
  /** A picture filling a circle (cover fit), e.g. a portrait. */
  photo(i: number, image: PDFImage, cx: number, cy: number, r: number) {
    const page = this.page(i);
    const y = this.H - cy;
    const k = r * 0.5523;
    page.pushOperators(
      pushGraphicsState(),
      moveTo(cx + r, y),
      appendBezierCurve(cx + r, y + k, cx + k, y + r, cx, y + r),
      appendBezierCurve(cx - k, y + r, cx - r, y + k, cx - r, y),
      appendBezierCurve(cx - r, y - k, cx - k, y - r, cx, y - r),
      appendBezierCurve(cx + k, y - r, cx + r, y - k, cx + r, y),
      closePath(),
      clip(),
      endPath(),
    );
    const scale = Math.max((2 * r) / image.width, (2 * r) / image.height);
    const w = image.width * scale,
      h = image.height * scale;
    page.drawImage(image, { x: cx - w / 2, y: y - h / 2, width: w, height: h });
    page.pushOperators(popGraphicsState());
  }
  /** A picture inside a box (contain fit), e.g. a logo; returns the drawn width. */
  logo(
    i: number,
    image: PDFImage,
    x: number,
    top: number,
    maxW: number,
    maxH: number,
    align: 'start' | 'center' | 'end',
  ) {
    const scale = Math.min(maxW / image.width, maxH / image.height);
    const w = image.width * scale,
      h = image.height * scale;
    const left = align === 'start' ? x : align === 'center' ? x + (maxW - w) / 2 : x + maxW - w;
    this.page(i).drawImage(image, { x: left, y: this.H - top - (maxH + h) / 2, width: w, height: h });
    return w;
  }
}

/** The body syntax (documented in the workspace hint). */
export type Block =
  | { t: 'heading'; text: string }
  | { t: 'entry'; title: string; meta: string }
  | { t: 'text'; text: string }
  | { t: 'bullet'; text: string; n?: string }
  | { t: 'meter'; label: string; value: number }
  | { t: 'callout'; text: string }
  | { t: 'table'; rows: string[][] }
  | { t: 'stats'; items: { value: string; label: string }[] }
  | { t: 'gap' }
  | { t: 'rule' };

/** Parses the body; with `split`, the blocks above the first `---` line are returned as `side`. */
export function parseBody(body: string, split = false): { main: Block[]; side: Block[] } {
  const blocks: Block[] = [];
  let side: Block[] | null = null;
  const cells = (row: string) =>
    row
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((c) => c.trim());
  for (const raw of body.replace(/\r/g, '').split('\n')) {
    const line = raw.replace(/\s+$/, '');
    const last = blocks.at(-1);
    let m: RegExpMatchArray | null;
    if (!line.trim()) {
      if (last && last.t !== 'gap') blocks.push({ t: 'gap' });
    } else if (/^-{3,}$/.test(line.trim())) {
      if (split && !side) {
        while (blocks.at(-1)?.t === 'gap') blocks.pop();
        side = blocks.splice(0);
      } else blocks.push({ t: 'rule' });
    } else if ((m = line.match(/^##\s+(.*)$/))) {
      const [title, ...meta] = m[1].split('|');
      blocks.push({ t: 'entry', title: title.trim(), meta: meta.join('|').trim() });
    } else if ((m = line.match(/^#\s+(.*)$/))) blocks.push({ t: 'heading', text: m[1].trim() });
    else if ((m = line.match(/^[-*•]\s+(.*?)\s*\[(\d{1,3})\s*%\]$/)))
      blocks.push({ t: 'meter', label: m[1], value: Math.min(100, Number(m[2])) / 100 });
    else if ((m = line.match(/^[-*•]\s+(.*)$/))) blocks.push({ t: 'bullet', text: m[1] });
    else if ((m = line.match(/^(\d{1,3})[.)]\s+(.*)$/)))
      blocks.push({ t: 'bullet', text: m[2], n: `${m[1]}.` });
    else if ((m = line.match(/^>\s?(.*)$/))) {
      if (last?.t === 'callout') last.text += '\n' + m[1];
      else blocks.push({ t: 'callout', text: m[1] });
    } else if (/^\|.*\|$/.test(line.trim())) {
      if (/^\|[\s:|-]+\|$/.test(line.trim())) continue; // Markdown separator row
      if (last?.t === 'table') last.rows.push(cells(line.trim()));
      else blocks.push({ t: 'table', rows: [cells(line.trim())] });
    } else if ((m = line.match(/^!\s+(.*)$/))) {
      const [value, ...label] = m[1].split('|');
      const item = { value: value.trim(), label: label.join('|').trim() };
      if (last?.t === 'stats') last.items.push(item);
      else blocks.push({ t: 'stats', items: [item] });
    } else blocks.push({ t: 'text', text: line });
  }
  while (blocks.at(-1)?.t === 'gap') blocks.pop();
  return { main: blocks, side: side ?? [] };
}

export interface Fonts {
  display: PDFFont;
  heading: PDFFont;
  body: PDFFont;
  bold: PDFFont;
  italic: PDFFont;
  script: PDFFont;
}
export interface FlowTheme {
  fonts: Fonts;
  scheme: Scheme;
  /** Body size in points. */
  size: number;
  design: TemplateDesign;
  /** A side column: compact headings and meters. */
  narrow?: boolean;
}

const NUMERIC = /^[(+\-−]?[$€£¥]?\s?\d[\d\s.,'’]*\s?(%|[kKMB]|[$€£¥]|[A-Z]{3})?\)?$/;

/** A column on the pages of a Canvas, filled from `y` down; continues at `cont` on the next page. */
export class Flow {
  /** x of the timeline rail while inside a section of entries. */
  private rail: number | null = null;
  private count = 0;
  private prev: Block['t'] | null = null;
  constructor(
    readonly c: Canvas,
    readonly x: number,
    readonly w: number,
    public pi: number,
    public y: number,
    readonly cont: number,
    readonly bottom: number,
    readonly theme: FlowTheme,
  ) {}
  get limit() {
    return this.c.H - this.bottom;
  }
  private get top() {
    return this.y <= this.cont + 0.5;
  }
  private get indent() {
    return this.rail === null ? 0 : 16;
  }
  get body(): TextStyle {
    return { font: this.theme.fonts.body, size: this.theme.size, color: this.theme.scheme.ink };
  }
  breakPage() {
    this.pi++;
    this.y = this.cont;
    this.c.page(this.pi);
  }
  need(h: number) {
    if (this.y + h > this.limit && !this.top) {
      this.pi++;
      this.y = this.cont;
    }
    this.c.page(this.pi);
  }
  private advance(h: number) {
    if (this.rail !== null)
      this.c.line(this.pi, this.rail, this.y, this.rail, this.y + h, this.theme.scheme.rule, 1);
    this.y += h;
  }
  space(h: number) {
    if (!this.top) this.y = Math.min(this.y + h, this.limit);
  }
  /** Wrapped text, line by line (each line may start a new page). */
  para(text: string, st: TextStyle, dx = 0) {
    const L = lineHeight(st);
    for (const line of wrap(text, st, this.w - dx)) {
      this.need(L);
      this.c.text(this.pi, line, this.x + dx, this.y, st);
      this.advance(L);
    }
  }
  render(blocks: Block[]) {
    blocks.forEach((b, i) => {
      // A blank line before a heading closes the timeline instead of drawing the rail into the gap.
      if (b.t === 'gap' && ['heading', 'rule', undefined].includes(blocks[i + 1]?.t)) this.rail = null;
      this.block(b);
      this.prev = b.t;
    });
  }
  private block(b: Block) {
    const { fonts, scheme: s, size: S, design } = this.theme;
    const body = this.body;
    const L = lineHeight(body);
    const narrow = this.theme.narrow;
    switch (b.t) {
      case 'gap':
        this.space(L * 0.55);
        return;
      case 'rule':
        this.rail = null;
        this.space(L * 0.4);
        this.need(8);
        this.c.line(this.pi, this.x, this.y + 4, this.x + this.w, this.y + 4, s.rule, 0.7);
        this.y += 8 + L * 0.4;
        return;
      case 'text':
        this.para(b.text, body, this.indent);
        return;
      case 'heading':
        return this.heading(b.text);
      case 'entry': {
        if (design.timeline && !narrow) this.rail = this.x + 4;
        if (this.prev && !['heading', 'gap'].includes(this.prev)) this.space(L * 0.35);
        const title: TextStyle = { font: fonts.bold, size: S * 1.04, color: s.ink };
        const meta: TextStyle = { font: fonts.italic, size: S * 0.88, color: s.muted };
        const dx = this.indent;
        const room = this.w - dx;
        const tw = b.title ? textWidth(wrap(b.title, title, room)[0], title) : 0;
        const mw = b.meta ? textWidth(wrap(b.meta, meta, room)[0], meta) : 0;
        const inline = !narrow && tw + mw + 14 <= room;
        this.need(lineHeight(title) + (inline ? 0 : lineHeight(meta)) + L);
        if (this.rail !== null)
          this.c.circle(this.pi, this.rail, this.y + lineHeight(title) / 2, 3.6, s.accent, s.paper, 1.6);
        if (inline) {
          this.c.text(
            this.pi,
            b.meta,
            this.x + dx,
            this.y,
            { ...meta, lh: lineHeight(title) / meta.size },
            'end',
            room,
          );
          this.c.text(this.pi, b.title, this.x + dx, this.y, title);
          this.advance(lineHeight(title));
        } else {
          if (b.title) this.para(b.title, title, dx);
          if (b.meta) this.para(b.meta, meta, dx);
        }
        this.advance(2);
        return;
      }
      case 'bullet': {
        const dx = this.indent;
        const lines = wrap(b.text, body, this.w - dx - 13);
        lines.forEach((line, n) => {
          this.need(L);
          if (n === 0) {
            if (b.n)
              this.c.text(
                this.pi,
                b.n,
                this.x + dx,
                this.y,
                { ...body, font: fonts.bold, color: s.accent },
                'end',
                9,
              );
            else {
              this.c.marker(
                this.pi,
                design.bullet ?? 'dot',
                this.x + dx + 3.5,
                this.y + L / 2,
                S * 0.36,
                s.accent,
              );
              this.c.hiddenText(this.pi, '•', this.x + dx, this.y, body);
            }
          }
          this.c.text(this.pi, line, this.x + dx + 13, this.y, body);
          this.advance(L);
        });
        return;
      }
      case 'meter':
        return this.meter(b.label, b.value);
      case 'callout':
        return this.callout(b.text);
      case 'table':
        return this.table(b.rows);
      case 'stats':
        return this.stats(b.items);
    }
  }
  heading(text: string) {
    const { fonts, scheme: s, size: S, design } = this.theme;
    const L = lineHeight(this.body);
    this.rail = null;
    const style = this.theme.narrow ? 'caps' : design.heading;
    if (this.prev) this.space(this.theme.narrow ? L * 0.9 : L * 1.05);
    const x = this.x,
      w = this.w;
    if (style === 'caps' || style === 'center') {
      const st: TextStyle = {
        font: fonts.heading,
        size: Math.max(8.5, S * (this.theme.narrow ? 0.9 : 0.98)),
        color: s.accent,
        track: style === 'center' ? 2 : 1.3,
        upper: true,
        lh: 1.5,
      };
      const lines = wrap(text, st, style === 'center' ? w - 60 : w);
      const h = lines.length * lineHeight(st);
      this.need(h + 6 + L * 2);
      lines.forEach((line, n) => {
        const top = this.y + n * lineHeight(st);
        if (style === 'center') {
          const tw = textWidth(line, st);
          const mid = top + lineHeight(st) / 2;
          this.c.line(this.pi, x, mid, x + (w - tw) / 2 - 10, mid, s.rule, 0.7);
          this.c.line(this.pi, x + (w + tw) / 2 + 10, mid, x + w, mid, s.rule, 0.7);
          this.c.text(this.pi, line, x, top, st, 'center', w);
        } else this.c.text(this.pi, line, x, top, st);
      });
      this.y += h;
      if (style === 'caps') {
        this.c.line(this.pi, x, this.y + 2, x + w, this.y + 2, s.rule, 0.7);
        this.y += 8;
      } else this.y += 5;
      return;
    }
    const st: TextStyle = {
      font: fonts.heading,
      size: S * (style === 'band' ? 1.12 : 1.28),
      color: style === 'accent' || style === 'band' ? s.accent : s.ink,
      lh: 1.3,
    };
    const num = style === 'num' ? String(++this.count).padStart(2, '0') : '';
    const numSt: TextStyle = { ...st, font: fonts.display, color: s.accent };
    const dx = style === 'bar' ? 11 : style === 'band' ? 9 : num ? textWidth(num, numSt) + 9 : 0;
    const lines = wrap(text, st, w - dx - (style === 'band' ? 9 : 0));
    const LH = lineHeight(st);
    const h = lines.length * LH + (style === 'band' ? 8 : 0);
    this.need(h + 8 + L * 2);
    if (style === 'band') this.c.rect(this.pi, x, this.y, w, h, s.tint, undefined, 0, 3);
    if (style === 'bar') this.c.rect(this.pi, x, this.y + LH * 0.18, 3.2, h - LH * 0.36, s.strong);
    if (num) this.c.text(this.pi, num, x, this.y, numSt);
    lines.forEach((line, n) =>
      this.c.text(this.pi, line, x + dx, this.y + n * LH + (style === 'band' ? 4 : 0), st),
    );
    this.y += h;
    if (style === 'under') {
      this.c.rect(this.pi, x, this.y + 2, 26, 2.2, s.strong);
      this.y += 6;
    }
    this.y += 6;
  }
  private meter(label: string, value: number) {
    const { scheme: s, size: S, design } = this.theme;
    const st: TextStyle = { ...this.body, size: S * 0.95 };
    const L = lineHeight(st);
    const kind = design.meter ?? 'bar';
    const dx = this.indent;
    const room = this.w - dx;
    const x = this.x + dx;
    if (kind === 'dots') {
      const dotsW = 5 * 9;
      const lines = wrap(label, st, room - dotsW - 8);
      this.need(lines.length * L);
      lines.forEach((line, n) => this.c.text(this.pi, line, x, this.y + n * L, st));
      for (let k = 0; k < 5; k++)
        this.c.circle(
          this.pi,
          x + room - dotsW + 4 + k * 9,
          this.y + L / 2,
          3,
          k < Math.round(value * 5) ? s.accent : s.track,
        );
      this.advance(lines.length * L + 1);
      return;
    }
    const h = kind === 'thin' ? 2 : 4.5;
    const stacked = this.theme.narrow || room < 260;
    if (stacked) {
      const lines = wrap(label, st, room);
      this.need(lines.length * L + h + 6);
      lines.forEach((line, n) => this.c.text(this.pi, line, x, this.y + n * L, st));
      const top = this.y + lines.length * L + 1;
      this.c.rect(this.pi, x, top, room, h, s.track, undefined, 0, h / 2);
      if (value > 0)
        this.c.rect(this.pi, x, top, Math.max(h, room * value), h, s.accent, undefined, 0, h / 2);
      this.advance(lines.length * L + h + 6);
      return;
    }
    const labelW = room * 0.42;
    const lines = wrap(label, st, labelW - 8);
    this.need(lines.length * L);
    lines.forEach((line, n) => this.c.text(this.pi, line, x, this.y + n * L, st));
    const top = this.y + L / 2 - h / 2;
    this.c.rect(this.pi, x + labelW, top, room - labelW, h, s.track, undefined, 0, h / 2);
    if (value > 0)
      this.c.rect(
        this.pi,
        x + labelW,
        top,
        Math.max(h, (room - labelW) * value),
        h,
        s.accent,
        undefined,
        0,
        h / 2,
      );
    this.advance(lines.length * L + 1);
  }
  private callout(text: string) {
    const { scheme: s, design, fonts } = this.theme;
    const kind = design.callout ?? 'bar';
    const st: TextStyle = {
      ...this.body,
      font: kind === 'bar' ? fonts.italic : fonts.body,
      color: kind === 'solid' ? s.onStrong : s.ink,
    };
    const L = lineHeight(st);
    const pad = 10,
      bar = kind === 'bar' ? 3 : 0;
    const x = this.x + this.indent,
      w = this.w - this.indent;
    const lines = wrap(text, st, w - 2 * pad - bar);
    this.space(L * 0.35);
    let n = 0;
    while (n < lines.length) {
      const room = Math.floor((this.limit - this.y - 2 * pad) / L);
      const fitsFresh = (lines.length - n) * L + 2 * pad <= this.limit - this.cont;
      if (!this.top && (room < 1 || (room < lines.length - n && fitsFresh))) {
        this.breakPage();
        continue;
      }
      const take = Math.max(1, Math.min(room, lines.length - n));
      const h = take * L + 2 * pad;
      if (kind === 'box') this.c.rect(this.pi, x, this.y, w, h, undefined, s.strong, 0.9, 4);
      else
        this.c.rect(
          this.pi,
          x,
          this.y,
          w,
          h,
          kind === 'solid' ? s.strong : s.tint,
          undefined,
          0,
          kind === 'solid' ? 4 : 0,
        );
      if (bar) this.c.rect(this.pi, x, this.y, bar, h, s.strong);
      lines
        .slice(n, n + take)
        .forEach((line, k) => this.c.text(this.pi, line, x + bar + pad, this.y + pad + k * L, st));
      n += take;
      this.advance(h);
    }
    this.space(L * 0.45);
  }
  /** A table (first row = header). `flex` is the column that takes the free width; numbers are right-aligned. */
  table(rows: string[][], flex?: number) {
    const { fonts, scheme: s, size: S, design } = this.theme;
    const kind = design.table ?? 'line';
    const cols = Math.max(...rows.map((r) => r.length));
    rows = rows.map((r) => Array.from({ length: cols }, (_, i) => r[i] ?? ''));
    const head: TextStyle = {
      font: fonts.bold,
      size: S * 0.88,
      color: kind === 'fill' ? s.onStrong : kind === 'zebra' ? s.accent : s.ink,
    };
    const cell: TextStyle = { ...this.body, size: S * 0.95 };
    const pad = 6,
      padY = 4.5;
    const x = this.x + this.indent,
      w = this.w - this.indent;
    const styleOf = (i: number) => (i ? cell : head);
    const numeric = Array.from({ length: cols }, (_, c) => {
      const values = rows
        .slice(1)
        .map((r) => r[c])
        .filter(Boolean);
      return values.length > 0 && values.every((v) => NUMERIC.test(v));
    });
    const natural = Array.from(
      { length: cols },
      (_, c) => Math.max(...rows.map((r, i) => textWidth(shown(r[c], styleOf(i)), styleOf(i)))) + 2 * pad + 1,
    );
    const least = Array.from({ length: cols }, (_, c) =>
      Math.min(
        natural[c],
        Math.max(
          28,
          ...rows.flatMap((r, i) =>
            r[c].split(/\s+/).map((word) => textWidth(shown(word, styleOf(i)), styleOf(i)) + 2 * pad),
          ),
        ),
      ),
    );
    const total = natural.reduce((a, b) => a + b, 0);
    let widths: number[];
    if (flex !== undefined && total <= w) widths = natural.map((n, c) => (c === flex ? n + w - total : n));
    else if (total <= w) {
      // Free width goes to the text columns; figures keep their natural width.
      const text = natural.reduce((a, n, c) => a + (numeric[c] ? 0 : n), 0);
      widths = natural.map((n, c) =>
        text ? (numeric[c] ? n : n + ((w - total) * n) / text) : (n * w) / total,
      );
    } else {
      const base = least.reduce((a, b) => a + b, 0);
      const extra = natural.reduce((a, n, c) => a + n - least[c], 0);
      widths =
        base >= w
          ? least.map((n) => (n * w) / base)
          : least.map((n, c) => n + ((natural[c] - n) * (w - base)) / (extra || 1));
    }
    const draw = (r: string[], i: number) => {
      const header = i === 0;
      const st = styleOf(i);
      const L = lineHeight(st);
      const lines = r.map((v, c) => wrap(v, st, widths[c] - 2 * pad));
      const count = Math.max(...lines.map((l) => l.length));
      // A row taller than the room left is split over pages (the header row is repeated on each page).
      for (let from = 0; from < count;) {
        const room = Math.floor((this.limit - this.y - 2 * padY) / L);
        const rest = count - from;
        if (room < Math.min(rest, header ? rest : 2) && !this.top) {
          this.breakPage();
          if (!header) draw(rows[0], 0);
          continue;
        }
        const take = Math.max(1, Math.min(rest, room));
        const h = take * L + 2 * padY;
        if (header && kind === 'fill') this.c.rect(this.pi, x, this.y, w, h, s.strong);
        else if (header && kind === 'zebra') this.c.rect(this.pi, x, this.y, w, h, s.tint);
        else if (!header && kind === 'zebra' && i % 2 === 0) this.c.rect(this.pi, x, this.y, w, h, s.stripe);
        let cx = x;
        lines.forEach((l, c) => {
          l.slice(from, from + take).forEach((line, k) =>
            this.c.text(
              this.pi,
              line,
              cx + pad,
              this.y + padY + k * L,
              st,
              numeric[c] ? 'end' : 'start',
              widths[c] - 2 * pad,
            ),
          );
          cx += widths[c];
        });
        if (header && kind !== 'fill')
          this.c.line(this.pi, x, this.y + h, x + w, this.y + h, s.strong, kind === 'line' ? 1.1 : 0.8);
        else if (!header && kind !== 'zebra')
          this.c.line(this.pi, x, this.y + h, x + w, this.y + h, s.rule, 0.6);
        this.y += h;
        from += take;
      }
    };
    this.space(lineHeight(cell) * 0.3);
    // Keep the header with the first row.
    if (this.y + (lineHeight(head) + lineHeight(cell)) * 1.2 + 4 * padY > this.limit) this.breakPage();
    rows.forEach((r, i) => draw(r, i));
    this.space(lineHeight(cell) * 0.6);
  }
  private stats(items: { value: string; label: string }[]) {
    const { fonts, scheme: s, size: S, design } = this.theme;
    const kind = design.stat ?? 'tint';
    const per = this.theme.narrow ? 1 : items.length <= 4 ? items.length : 3;
    const gap = 8,
      pad = 10;
    const x = this.x + this.indent,
      w = this.w - this.indent;
    const bw = (w - gap * (per - 1)) / per;
    const onBox = kind === 'solid' ? s.onStrong : s.ink;
    this.space(lineHeight(this.body) * 0.3);
    for (let r = 0; r < items.length; r += per) {
      const row = items.slice(r, r + per).map((item) => {
        const value = fit(
          item.value,
          {
            font: fonts.display,
            size: S * (this.theme.narrow ? 1.7 : 2.1),
            color: kind === 'solid' ? s.onStrong : s.accent,
            lh: 1.2,
          },
          bw - 2 * pad,
          9,
        );
        const label: TextStyle = {
          font: fonts.body,
          size: S * 0.82,
          color: kind === 'solid' ? s.onStrong : s.muted,
          lh: 1.35,
        };
        return { item, value, label, lines: wrap(item.label, label, bw - 2 * pad) };
      });
      const h =
        Math.max(...row.map((v) => lineHeight(v.value) + 2 + v.lines.length * lineHeight(v.label))) + 2 * pad;
      this.need(h);
      row.forEach((v, k) => {
        const bx = x + k * (bw + gap);
        if (kind === 'outline') {
          this.c.rect(this.pi, bx, this.y, bw, h, undefined, s.rule, 0.8, 4);
          this.c.rect(this.pi, bx + pad, this.y, 22, 2.5, s.strong);
        } else this.c.rect(this.pi, bx, this.y, bw, h, kind === 'solid' ? s.strong : s.tint, undefined, 0, 4);
        this.c.text(this.pi, v.item.value, bx + pad, this.y + pad, v.value);
        v.lines.forEach((line, n) =>
          this.c.text(
            this.pi,
            line,
            bx + pad,
            this.y + pad + lineHeight(v.value) + 2 + n * lineHeight(v.label),
            { ...v.label, color: kind === 'solid' ? onBox : v.label.color },
          ),
        );
      });
      this.y += h + (r + per < items.length ? gap : 0);
    }
    this.space(lineHeight(this.body) * 0.6);
  }
}
