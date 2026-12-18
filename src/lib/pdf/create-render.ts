/**
 * Page designs of Create PDF: headers, side columns, covers, invoice blocks, signatures and footers for the 48
 * catalogue designs (create-designs.ts), drawn with the layout engine (create-layout.ts).
 */
import type { PDFDocument, PDFImage } from 'pdf-lib';
import { PAIRINGS, type TemplateDesign } from './create-designs';
import {
  Canvas,
  Flow,
  WHITE,
  color,
  fillScheme,
  fit,
  hexRgb,
  lineHeight,
  luminance,
  mix,
  pageScheme,
  parseBody,
  textWidth,
  wrap,
  type Color,
  type Fonts,
  type Rgb,
  type Scheme,
  type TextStyle,
} from './create-layout';
import { computeTotals, minorDigits } from '@/lib/invoice/totals';
import type { CreateDocumentOptions, CreatePdfLabels } from './create';

interface Input {
  design: TemplateDesign;
  options: CreateDocumentOptions;
  labels: CreatePdfLabels;
  fonts: Fonts;
  image?: PDFImage;
  /** Invoice signature and stamp, already embedded. */
  signature?: PDFImage;
  stamp?: PDFImage;
  size: [number, number];
}
type X = ReturnType<typeof context>;
interface Item {
  text: string;
  st: TextStyle;
  gap?: number;
}

const NBSP = String.fromCharCode(0xa0),
  NNBSP = String.fromCharCode(0x202f),
  MINUS = String.fromCharCode(0x2212);
/** Separator of details on one line: no-break spaces keep the dot with the item before it. */
const SEP = `${NBSP}${NBSP}·   `;

const fillLabel = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, k: string) => (k in vars ? String(vars[k]) : all));

function context(doc: PDFDocument, input: Input) {
  const { design: d, options: o, fonts: f } = input;
  const [W, H] = input.size;
  const a = hexRgb(o.accent);
  const s = pageScheme(o.accent);
  const dark: Rgb = luminance(a) < 0.04 ? a : mix(a, [0, 0, 0], 0.5);
  const sideBg: Rgb | null =
    d.side && d.side.fill !== 'none'
      ? d.side.fill === 'accent'
        ? a
        : d.side.fill === 'dark'
          ? dark
          : mix(a, WHITE, 0.92)
      : null;
  const sw = d.side?.width ?? 0;
  const sideX = d.side?.at === 'left' ? 0 : W - sw;
  const a2rgb = d.accent2 ? hexRgb(d.accent2) : a;
  const footer = d.footer;
  const c = new Canvas(doc, W, H, (_page, i) => {
    if (d.cover && i === 0) return;
    if (sideBg) c.rect(i, sideX, 0, sw, H, color(sideBg));
    if (d.decor === 'stripe') c.rect(i, 0, 0, W, 5, s.strong);
    if (d.decor === 'frame') {
      c.rect(i, 22, 22, W - 44, H - 44, undefined, color(a2rgb), 0.9);
      c.rect(i, 26, 26, W - 52, H - 52, undefined, s.rule, 0.4);
    }
    if (i > 0) return;
    if (d.decor === 'corner') {
      c.path(i, 'M 0 0 L 150 0 L 150 150 Z', W - 150, 0, s.tint);
      c.path(i, 'M 0 0 L 64 0 L 64 64 Z', W - 64, 0, color(mix(a2rgb, WHITE, 0.35)));
      c.path(i, 'M 0 0 L 0 90 L 90 90 Z', 0, H - 90, s.tint);
    }
    if (d.decor === 'circles') {
      c.circle(i, W - 18, 22, 118, s.tint);
      c.circle(i, W - 128, 18, 40, color(mix(a2rgb, WHITE, 0.55)));
    }
  });
  const parts = o.subtitle
    .split('|')
    .map((p) => p.trim())
    .filter(Boolean);
  const initials = o.title
    .split(/\s+/)
    .filter((w) => /\p{L}/u.test(w))
    .slice(0, 2)
    .map((w) => [...w.replace(/^\P{L}+/u, '')][0]?.toUpperCase() ?? '')
    .join('');
  return {
    c,
    d,
    f,
    s,
    S: PAIRINGS[d.fonts].size,
    W,
    H,
    M: 54,
    B: footer ? 68 : 56,
    a,
    a2: color(a2rgb),
    a2rgb,
    dark,
    sideBg,
    sw,
    sideX,
    o,
    title: o.title,
    parts,
    initials,
    image: input.image,
    signature: input.signature,
    stamp: input.stamp,
    labels: input.labels,
  };
}

const theme = (x: X, scheme: Scheme = x.s, narrow = false) => ({
  fonts: x.f,
  scheme,
  size: narrow ? x.S * 0.94 : x.S,
  design: x.d,
  narrow,
});

const stackHeight = (items: Item[], w: number) =>
  items.reduce(
    (h, it) => h + (it.gap ?? 0) + (it.text ? wrap(it.text, it.st, w).length * lineHeight(it.st) : 0),
    0,
  );
function drawStack(
  x: X,
  items: Item[],
  left: number,
  top: number,
  w: number,
  align: 'start' | 'center' | 'end' = 'start',
  i = 0,
) {
  let y = top;
  for (const it of items) {
    if (!it.text) continue;
    y += it.gap ?? 0;
    y += x.c.lines(i, it.text, left, y, w, it.st, align);
  }
  return y;
}

/** Photo (photo designs with a picture) or monogram in a circle; false when there is neither. */
function badge(x: X, cx: number, cy: number, r: number, fill: Color, ink: Color, ring?: Color, i = 0) {
  if (x.d.image === 'photo' && x.image) {
    x.c.photo(i, x.image, cx, cy, r);
    if (ring) x.c.circle(i, cx, cy, r, undefined, ring, 2.5);
    return true;
  }
  if (!x.d.monogram || !x.initials) return false;
  x.c.circle(i, cx, cy, r, fill, ring, ring ? 1 : 0);
  const st = fit(x.initials, { font: x.f.display, size: r * 0.78, color: ink, lh: 1 }, r * 1.5);
  x.c.text(i, x.initials, cx - r, cy - lineHeight(st) / 2, st, 'center', 2 * r);
  return true;
}
/** Logo (logo designs with a picture) or monogram tile; returns the width used (0 = nothing drawn). */
function mark(
  x: X,
  left: number,
  top: number,
  maxW: number,
  h: number,
  align: 'start' | 'center' | 'end',
  onFill?: Color,
) {
  if (x.d.image === 'logo' && x.image) {
    if (onFill) {
      const w = Math.min(maxW, (x.image.width / x.image.height) * (h - 12) + 12);
      const l = align === 'start' ? left : align === 'center' ? left + (maxW - w) / 2 : left + maxW - w;
      x.c.rect(0, l, top, w, h, color(WHITE), undefined, 0, 6);
      x.c.logo(0, x.image, l + 6, top + 6, w - 12, h - 12, 'center');
      return w;
    }
    return x.c.logo(0, x.image, left, top, maxW, h, align);
  }
  if (!x.d.monogram || !x.initials || x.d.image === 'photo') return 0;
  const l = align === 'start' ? left : align === 'center' ? left + (maxW - h) / 2 : left + maxW - h;
  x.c.rect(0, l, top, h, h, onFill ? undefined : x.s.strong, onFill, 1, 7);
  const st = fit(
    x.initials,
    { font: x.f.display, size: h * 0.42, color: onFill ?? x.s.onStrong, lh: 1 },
    h * 0.8,
  );
  x.c.text(0, x.initials, l, top + (h - lineHeight(st)) / 2, st, 'center', h);
  return h;
}

/** Name, headline and details in the colours given. */
function identity(
  x: X,
  nameSize: number,
  nameColor: Color,
  headline: string,
  details: string[],
  colors: { head: Color; detail: Color },
  join: string,
  nameFont = x.f.display,
  upperName = false,
): Item[] {
  const kind = x.d.kind;
  const items: Item[] = [
    {
      text: x.title,
      st: {
        font: nameFont,
        size: nameSize,
        color: nameColor,
        lh: 1.16,
        ...(upperName ? { upper: true, track: 3 } : {}),
      },
    },
  ];
  if (headline)
    items.push(
      kind === 'report'
        ? { text: headline, st: { font: x.f.italic, size: x.S * 1.3, color: colors.head, lh: 1.35 }, gap: 3 }
        : {
            text: headline,
            st: { font: x.f.heading, size: x.S * 0.98, color: colors.head, upper: true, track: 1.5, lh: 1.5 },
            gap: 3,
          },
    );
  if (details.length)
    items.push({
      text: details.join(join),
      st: { font: x.f.body, size: x.S * 0.86, color: colors.detail, lh: 1.5 },
      gap: 5,
    });
  return items;
}

/** First-page header of letters, resumes and reports inside [left, left + w]; returns the y below it. */
function header(x: X, left: number, w: number, top: number, headline: string, details: string[]) {
  const { c, s, d } = x;
  const nameSize = d.kind === 'resume' ? 27 : d.kind === 'report' ? 25 : 23;
  const dot = SEP;
  switch (d.header) {
    case 'center': {
      let y = top;
      const lw = mark(x, left, y, w, 40, 'center');
      if (lw) y += 52;
      y = drawStack(
        x,
        identity(
          x,
          nameSize,
          d.kind === 'letter' ? s.accent : s.ink,
          headline,
          details,
          { head: s.accent, detail: s.muted },
          dot,
        ),
        left,
        y,
        w,
        'center',
      );
      y += 12;
      c.line(0, left, y, left + w, y, s.strong, 1);
      if (d.accent2) c.line(0, left, y + 2.6, left + w, y + 2.6, x.a2, 0.5);
      return y + 4;
    }
    case 'left':
    case 'rule': {
      let y = top;
      const lw = mark(x, left, y, 150, 40, 'start');
      if (lw) y += 54;
      const dx = d.header === 'rule' ? 16 : 0;
      const items = identity(
        x,
        nameSize,
        d.kind === 'letter' ? s.accent : s.ink,
        headline,
        details,
        { head: d.kind === 'report' ? s.muted : s.accent, detail: s.muted },
        dot,
      );
      const end = drawStack(x, items, left + dx, y, w - dx);
      if (dx) c.rect(0, left, y + 2, 4, end - y - 4, s.strong);
      y = end + 14;
      c.line(0, left, y, left + w, y, s.rule, 0.8);
      return y + 2;
    }
    case 'split': {
      const rw = Math.min(200, w * 0.4);
      const detailSt: TextStyle = { font: x.f.body, size: x.S * 0.86, color: s.muted, lh: 1.5 };
      let ry = top + 2;
      for (const part of details) ry += c.lines(0, part, left + w - rw, ry, rw, detailSt, 'end');
      let y = top;
      const lw = mark(x, left, y, 150, 40, 'start');
      if (lw) y += 52;
      y = drawStack(
        x,
        identity(x, nameSize, s.ink, headline, [], { head: s.accent, detail: s.muted }, dot),
        left,
        y,
        w - rw - 20,
      );
      y = Math.max(y, ry) + 12;
      c.rect(0, left, y, w, 1.6, s.strong);
      return y + 4;
    }
    case 'tint':
    case 'band': {
      const band = d.header === 'band';
      const on = band ? s.onStrong : s.ink;
      const detail = band
        ? color(mix(band && luminance(x.a) > 0.45 ? [0.1, 0.1, 0.1] : WHITE, x.a, 0.22))
        : s.muted;
      const head = band ? (d.accent2 ? x.a2 : detail) : s.accent;
      const r = d.kind === 'resume' ? 44 : 0;
      const hasBadge = r > 0 && ((d.image === 'photo' && x.image) || (d.monogram && x.initials));
      const markW = !r && ((d.image === 'logo' && x.image) || d.monogram) ? 120 : 0;
      const leftBadge = !band && hasBadge;
      const tx = leftBadge ? x.M + 2 * r + 22 : x.M;
      const tw = x.W - x.M - tx - (band && hasBadge ? 2 * r + 24 : markW ? markW + 20 : 0);
      const items = identity(
        x,
        nameSize + (band ? 2 : 0),
        band ? on : s.accent,
        headline,
        details,
        { head, detail },
        SEP,
      );
      const h = Math.max(stackHeight(items, tw), hasBadge ? 2 * r : 0, markW ? 48 : 0);
      const padTop = top + 2,
        bandH = padTop + h + 34;
      c.rect(0, 0, 0, x.W, bandH, band ? s.strong : s.tint);
      if (!band) c.rect(0, 0, bandH - 2, x.W, 2, s.strong);
      drawStack(x, items, tx, padTop + (h - stackHeight(items, tw)) / 2, tw);
      if (hasBadge)
        badge(
          x,
          leftBadge ? x.M + r : x.W - x.M - r,
          padTop + h / 2,
          r,
          band ? color(mix(x.a, WHITE, 0.2)) : s.strong,
          band ? on : s.onStrong,
          band ? color(WHITE) : undefined,
        );
      else if (markW)
        mark(x, x.W - x.M - markW, padTop + (h - 48) / 2, markW, 48, 'end', band ? on : undefined);
      return bandH + 4;
    }
    case 'mono': {
      let y = top;
      if (d.image === 'logo' && x.image && mark(x, left, y, w, 44, 'center')) y += 56;
      else if (x.initials && d.monogram) {
        const cx = left + w / 2;
        c.circle(0, cx, y + 25, 25, undefined, x.a2, 1);
        c.circle(0, cx, y + 25, 21.5, undefined, s.rule, 0.5);
        const st = fit(x.initials, { font: x.f.display, size: 16, color: s.accent, lh: 1 }, 34);
        c.text(0, x.initials, cx - 25, y + 25 - lineHeight(st) / 2, st, 'center', 50);
        y += 62;
      }
      const items = identity(
        x,
        nameSize * 0.74,
        s.ink,
        '',
        details,
        { head: s.accent, detail: s.muted },
        dot,
        x.f.heading,
        true,
      );
      if (headline)
        items.splice(1, 0, {
          text: headline,
          st: { font: x.f.italic, size: x.S * 1.15, color: s.accent, lh: 1.4 },
          gap: 3,
        });
      y = drawStack(x, items, left, y, w, 'center') + 12;
      ornament(x, left, w, y);
      return y + 6;
    }
    default:
      return top;
  }
}
function ornament(x: X, left: number, w: number, y: number, i = 0) {
  const mid = left + w / 2;
  x.c.line(i, left, y, mid - 10, y, x.s.rule, 0.7);
  x.c.line(i, mid + 10, y, left + w, y, x.s.rule, 0.7);
  x.c.marker(i, 'diamond', mid, y, 6, x.a2);
}

/** Details stacked one per line with a small marker (side columns). */
function detailList(x: X, flow: Flow, details: string[], scheme: Scheme) {
  const st: TextStyle = { font: x.f.body, size: x.S * 0.86, color: scheme.ink, lh: 1.45 };
  for (const part of details) {
    const lines = wrap(part, st, flow.w - 12);
    flow.need(lines.length * lineHeight(st));
    x.c.marker(flow.pi, 'square', flow.x + 2.5, flow.y + lineHeight(st) / 2, 3.6, scheme.accent);
    lines.forEach((line, n) => x.c.text(flow.pi, line, flow.x + 12, flow.y + n * lineHeight(st), st));
    flow.y += lines.length * lineHeight(st) + 3;
  }
}

/** Two-column pages: returns the side and main flows starting below `top` (or at the very top for filled sides). */
function columns(x: X, top: number) {
  const { d, W, M } = x;
  const side = d.side!;
  const left = side.at === 'left';
  const filled = side.fill !== 'none';
  const sideScheme = x.sideBg ? fillScheme(x.sideBg, x.o.accent, d.accent2) : x.s;
  let sideCol, mainCol;
  if (filled) {
    sideCol = { x: x.sideX + 22, w: x.sw - 44 };
    mainCol = left ? { x: x.sw + 30, w: W - x.sw - 30 - M } : { x: M, w: W - x.sw - 30 - M };
  } else {
    const gutter = 30;
    sideCol = { x: left ? M : W - M - x.sw, w: x.sw };
    mainCol = left
      ? { x: M + x.sw + gutter, w: W - 2 * M - x.sw - gutter }
      : { x: M, w: W - 2 * M - x.sw - gutter };
  }
  const cont = 52;
  return {
    filled,
    sideScheme,
    divider: filled ? null : left ? M + x.sw + 15 : W - M - x.sw - 15,
    side: new Flow(x.c, sideCol.x, sideCol.w, 0, top, cont, x.B, theme(x, sideScheme, true)),
    main: new Flow(x.c, mainCol.x, mainCol.w, 0, top, cont, x.B, theme(x)),
  };
}
function dividers(x: X, at: number | null, top0: number) {
  if (at === null) return;
  x.c.pages.forEach((_, i) => x.c.line(i, at, i ? 52 : top0, at, x.H - x.B + 6, x.s.rule, 0.7));
}

/** Name and headline at the top of a main column (`side` headers). */
function mainTitle(x: X, flow: Flow, headline: string) {
  const name: TextStyle = {
    font: x.f.display,
    size: x.d.kind === 'resume' ? 29 : 22,
    color: x.s.ink,
    lh: 1.12,
  };
  flow.para(x.title, name);
  if (headline) {
    flow.y += 3;
    flow.para(headline, {
      font: x.f.heading,
      size: x.S,
      color: x.s.accent,
      upper: true,
      track: 1.6,
      lh: 1.5,
    });
  }
  flow.y += 10;
  x.c.rect(0, flow.x, flow.y, 36, 2.6, x.s.strong);
  flow.y += 10;
}
/** Photo/monogram, then details, at the top of a side column. */
function sideIdentity(x: X, flow: Flow, scheme: Scheme, details: string[], name: boolean) {
  const r = Math.min(54, flow.w / 2 - 6);
  const onFill = x.sideBg !== null;
  if (
    badge(
      x,
      flow.x + flow.w / 2,
      flow.y + r,
      r,
      onFill ? color(mix(x.sideBg!, WHITE, 0.15)) : x.s.strong,
      onFill ? scheme.ink : x.s.onStrong,
      onFill ? scheme.accent : undefined,
    )
  )
    flow.y += 2 * r + 20;
  if (name) {
    flow.para(x.title, { font: x.f.display, size: 19, color: scheme.ink, lh: 1.15 });
    flow.y += 8;
    x.c.rect(0, flow.x, flow.y, 30, 2.4, scheme.accent);
    flow.y += 14;
  }
  detailList(x, flow, details, scheme);
  flow.y += 16;
}

function renderLetter(x: X) {
  const body = parseBody(x.o.body, !!x.d.side);
  let main: Flow;
  if (x.d.side) {
    const col = columns(x, 46);
    sideIdentity(x, col.side, col.sideScheme, x.parts, true);
    col.side.render(body.side);
    main = col.main;
    main.y = 62;
  } else {
    const y = header(x, x.M, x.W - 2 * x.M, 50, '', x.parts);
    main = new Flow(x.c, x.M, x.W - 2 * x.M, 0, y + 26, 56, x.B, theme(x));
  }
  main.render(body.main);
  if (!x.title.trim()) return;
  const L = lineHeight(main.body);
  const name: TextStyle = { font: x.f.bold, size: x.S * 1.02, color: x.s.ink };
  if (x.d.signature === 'script') {
    const sc = fit(
      x.title,
      { font: x.f.script, size: 25, color: x.s.accent, lh: 1.25 },
      Math.min(260, main.w),
    );
    main.need(lineHeight(sc) + L * 2 + 8);
    main.space(L * 0.5);
    x.c.text(main.pi, x.title, main.x, main.y, sc);
    main.y += lineHeight(sc);
    x.c.line(main.pi, main.x, main.y + 1, main.x + 170, main.y + 1, x.s.rule, 0.7);
    main.y += 5;
  } else {
    main.need(L * 3.4);
    main.space(L * 1.7);
  }
  main.para(x.title, name);
}

function renderResume(x: X) {
  const { d } = x;
  const body = parseBody(x.o.body, !!d.side);
  const headline = x.parts[0] ?? '';
  const details = x.parts.slice(1);
  const L = x.W - 2 * x.M;
  if (!d.side) {
    const y = header(x, x.M, L, 48, headline, details);
    new Flow(x.c, x.M, L, 0, y + 16, 52, x.B, theme(x)).render(body.main);
    return;
  }
  if (d.header === 'side' || d.side.fill !== 'none') {
    // Side column from the top of the page: photo and details there, name at the top of the main column.
    const col = columns(x, 46);
    sideIdentity(x, col.side, col.sideScheme, details, false);
    if (d.header === 'side') mainTitle(x, col.main, headline);
    else {
      col.main.y = header(x, col.main.x, col.main.w, 48, headline, []) + 16;
    }
    col.side.render(body.side);
    col.main.render(body.main);
    return;
  }
  const y = header(x, x.M, L, 48, headline, details) + 18;
  const col = columns(x, y);
  col.side.render(body.side);
  col.main.render(body.main);
  dividers(x, col.divider, y);
}

function cover(x: X) {
  const { c, s, d, W, H, M } = x;
  const subtitle = x.parts[0] ?? '';
  const meta = x.parts.slice(1);
  c.page(0);
  const onStrong = s.onStrong;
  const soft = color(mix(luminance(x.a) > 0.45 ? [0.1, 0.1, 0.1] : WHITE, x.a, 0.25));
  const titleItems = (size: number, ink: Color, sub: Color): Item[] => [
    { text: x.title, st: { font: x.f.display, size, color: ink, lh: 1.12 } },
    { text: subtitle, st: { font: x.f.italic, size: x.S * 1.45, color: sub, lh: 1.4 }, gap: 14 },
  ];
  const metaList = (left: number, bottom: number, w: number, ink: Color, accent: Color) => {
    const st: TextStyle = { font: x.f.body, size: x.S * 0.98, color: ink, lh: 1.55 };
    const h = meta.reduce((sum, m) => sum + wrap(m, st, w - 14).length * lineHeight(st), 0);
    let y = bottom - h;
    for (const m of meta) {
      c.marker(0, 'square', left + 3, y + lineHeight(st) / 2, 4, accent);
      y += c.lines(0, m, left + 14, y, w - 14, st);
    }
  };
  switch (d.cover) {
    case 'full': {
      c.rect(0, 0, 0, W, H, s.strong);
      c.rect(0, 0, H - 14, W, 14, x.a2);
      mark(x, M, 60, 150, 46, 'start', onStrong);
      const w = W - 2 * M - 30;
      const items = titleItems(40, onStrong, soft);
      const top = H * 0.4;
      c.rect(0, M, top - 24, 64, 3.5, x.a2);
      drawStack(x, items, M, top, w);
      metaList(M, H - 70, w, soft, x.a2);
      return;
    }
    case 'split': {
      const pw = W * 0.36;
      c.rect(0, 0, 0, pw, H, s.strong);
      mark(x, 30, 58, pw - 60, 44, 'start', onStrong);
      metaList(30, H - 64, pw - 56, soft, x.a2 === s.strong ? onStrong : x.a2);
      const left = pw + 40,
        w = W - pw - 40 - M;
      const items = titleItems(32, s.ink, s.muted);
      const top = H * 0.36;
      c.rect(0, left, top - 22, 52, 3.5, s.strong);
      drawStack(x, items, left, top, w);
      return;
    }
    case 'band': {
      const bh = H * 0.58;
      c.rect(0, 0, 0, W, bh, s.strong);
      mark(x, M, 56, 150, 46, 'start', onStrong);
      const w = W - 2 * M;
      const items = titleItems(38, onStrong, soft);
      drawStack(x, items, M, bh - 50 - stackHeight(items, w), w);
      metaList(M, bh + 50 + meta.length * x.S * 1.55, w, s.ink, s.strong);
      c.rect(0, M, H - 64, w, 1, s.rule);
      return;
    }
    case 'minimal': {
      c.rect(0, 0, 0, 14, H, s.strong);
      c.rect(0, M, 64, 12, 12, s.strong);
      if (x.image && d.image === 'logo') c.logo(0, x.image, W - M - 150, 52, 150, 40, 'end');
      const w = W - 2 * M - 20;
      const items = titleItems(36, s.ink, s.muted);
      const top = H * 0.4;
      c.rect(0, M, top - 22, 58, 3.5, s.strong);
      drawStack(x, items, M, top, w);
      c.line(0, M, H - 150, W - M, H - 150, s.rule, 0.8);
      metaList(M, H - 64, w, s.muted, s.strong);
      return;
    }
    case 'circles': {
      c.circle(0, W - 40, 110, 230, s.tint);
      c.circle(0, W - 150, 330, 82, color(mix(x.a2rgb, WHITE, 0.7)));
      c.circle(0, 40, H - 40, 120, s.tint);
      mark(x, M, 60, 150, 46, 'start');
      const w = W - 2 * M - 40;
      const items = titleItems(40, s.ink, s.accent);
      const top = H * 0.47;
      c.rect(0, M, top - 22, 64, 3.5, x.a2);
      drawStack(x, items, M, top, w);
      metaList(M + 120, H - 66, w - 120, s.muted, s.strong);
      return;
    }
  }
}

function renderReport(x: X) {
  const blocks = parseBody(x.o.body).main;
  let flow: Flow;
  if (x.d.cover) {
    cover(x);
    x.c.page(1);
    flow = new Flow(x.c, x.M, x.W - 2 * x.M, 1, 60, 56, x.B, theme(x));
  } else {
    const y = header(x, x.M, x.W - 2 * x.M, 50, x.parts[0] ?? '', x.parts.slice(1));
    flow = new Flow(x.c, x.M, x.W - 2 * x.M, 0, y + 20, 56, x.B, theme(x));
  }
  flow.render(blocks);
}

function money(locale: string | undefined, digits = 2) {
  let nf: Intl.NumberFormat, qf: Intl.NumberFormat;
  try {
    nf = new Intl.NumberFormat(locale || 'en', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    qf = new Intl.NumberFormat(locale || 'en', { maximumFractionDigits: 3 });
  } catch {
    nf = new Intl.NumberFormat('en', { minimumFractionDigits: digits, maximumFractionDigits: digits });
    qf = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
  }
  // Narrow no-break spaces (fr) are not in the PDF standard fonts: use the classic no-break space.
  const clean = (s: string) => s.split(NNBSP).join(NBSP).split(MINUS).join('-');
  return { amount: (n: number) => clean(nf.format(n)), qty: (n: number) => clean(qf.format(n)) };
}

function renderInvoice(x: X) {
  const { c, s, d, f, labels: lb, o, S, W, M } = x;
  const inv = o.invoice;
  const digits = minorDigits(inv.currency);
  const scale = 10 ** digits;
  const fmt = money(o.locale, digits);
  const toMinor = (n: number) => Math.round(n * scale);
  const lines = inv.items.map((it) => ({
    description: it.description,
    quantity: it.quantity,
    price: toMinor(it.price),
    taxRate: it.taxRate ?? inv.taxRate ?? 0,
  }));
  const own = inv.items.some((it) => it.taxRate !== undefined);
  // Shipping is taxed at the rate of the line with the largest amount.
  const largest = lines.reduce<(typeof lines)[number] | undefined>(
    (a, l) => (!a || l.quantity * l.price > a.quantity * a.price ? l : a),
    undefined,
  );
  const t = computeTotals(lines, {
    discountPct: inv.discount ?? 0,
    shipping: toMinor(inv.shipping ?? 0),
    shippingRate: largest?.taxRate ?? inv.taxRate ?? 0,
  });
  const discountRate = inv.discount ?? 0;
  const total = t.total / scale;
  const taxLabel = (rate: number) =>
    inv.taxName ? `${inv.taxName} (${fmt.qty(rate)}%)` : fillLabel(lb.tax, { rate: fmt.qty(rate) });
  const sellerParts = [
    ...(inv.seller?.address?.split('\n') ?? []),
    inv.seller?.email,
    inv.seller?.phone,
    inv.seller?.taxId ? `${lb.taxId} ${inv.seller.taxId}` : undefined,
  ]
    .map((p) => p?.trim())
    .filter((p): p is string => !!p);
  const parts = [...x.parts, ...sellerParts];
  const cur = inv.currency;
  const docLabel = d.quote ? lb.quote : lb.invoice;
  const meta: [string, string][] = (
    [
      [lb.number, inv.number],
      [lb.issueDate, inv.issueDate ?? ''],
      [d.quote ? lb.validUntil : lb.dueDate, inv.dueDate ?? ''],
    ] as [string, string][]
  ).filter(([, v]) => v.trim());
  const labelSt = (col = s.accent): TextStyle => ({
    font: f.heading,
    size: S * 0.78,
    color: col,
    upper: true,
    track: 1.3,
    lh: 1.5,
  });
  const metaRows = (
    right: number,
    top: number,
    w: number,
    on = { label: s.muted, value: s.ink },
    align: 'end' | 'start' = 'end',
    i = 0,
  ) => {
    const ls: TextStyle = { font: f.body, size: S * 0.86, color: on.label, lh: 1.6 };
    const vs: TextStyle = { font: f.bold, size: S * 0.9, color: on.value, lh: (1.6 / 0.9) * 0.86 };
    let y = top;
    for (const [label, value] of meta) {
      const vw = Math.min(textWidth(wrap(value, vs, w * 0.6)[0], vs), w * 0.6);
      if (align === 'end') {
        c.text(i, value, right - w, y, vs, 'end', w);
        c.text(i, label, right - w, y, ls, 'end', w - vw - 10);
      } else {
        c.text(i, label, right, y, ls);
        c.text(i, value, right, y, vs, 'end', w);
      }
      y += lineHeight(ls);
    }
    return y;
  };
  const bigLabel = (size: number, col: Color): TextStyle => ({
    font: f.display,
    size,
    color: col,
    upper: true,
    track: 2.2,
    lh: 1.15,
  });
  const ident = (nameCol: Color, detailCol: Color, size = 17): Item[] => [
    { text: x.title, st: { font: f.display, size, color: nameCol, lh: 1.2 } },
    ...parts.map((p, i) => ({
      text: p,
      st: { font: f.body, size: S * 0.86, color: detailCol, lh: 1.5 },
      gap: i ? 0 : 4,
    })),
  ];

  let y = 50;
  let metaShown = true;
  let main: Flow;
  const fullW = W - 2 * M;
  if (d.side) {
    const col = columns(x, 46);
    const sc = col.sideScheme;
    const sf = col.side;
    if (mark(x, sf.x, sf.y, sf.w, 44, 'start', sc.ink)) sf.y += 58;
    sf.y = drawStack(x, ident(sc.ink, sc.muted, 15), sf.x, sf.y, sf.w) + 26;
    for (const [label, value] of meta) {
      sf.para(label, labelSt(sc.accent));
      sf.para(value, { font: f.bold, size: S * 0.95, color: sc.ink });
      sf.y += 8;
    }
    sf.y += 10;
    sf.para(lb.totalDue, labelSt(sc.accent));
    sf.para(
      `${fmt.amount(total)} ${cur}`,
      fit(`${fmt.amount(total)} ${cur}`, { font: f.display, size: 20, color: sc.ink, lh: 1.3 }, sf.w),
    );
    main = col.main;
    main.y = 50;
    main.para(docLabel, bigLabel(30, s.accent));
    main.y += 18;
    metaShown = true;
  } else {
    switch (d.header) {
      case 'split':
      case 'rule': {
        const rw = fullW * 0.42;
        const dx = d.header === 'rule' ? 16 : 0;
        let ly = y;
        const lw = mark(x, M + dx, ly, 150, 40, 'start');
        if (lw) ly += 50;
        const end = drawStack(x, ident(s.ink, s.muted), M + dx, ly, fullW - rw - 20 - dx);
        if (dx) c.rect(0, M, y + 2, 4, end - y - 4, s.strong);
        const ls = bigLabel(28, s.accent);
        c.text(0, docLabel, W - M - rw, y - 4, fit(docLabel, ls, rw), 'end', rw);
        const my = metaRows(W - M, y + lineHeight(ls) + 4, rw);
        y = Math.max(end, my) + 14;
        if (d.header === 'split') c.rect(0, M, y, fullW, 1.6, s.strong);
        else c.line(0, M, y, W - M, y, s.rule, 0.8);
        y += 4;
        break;
      }
      case 'left': {
        const ls = bigLabel(32, s.accent);
        c.text(0, docLabel, M, y - 6, fit(docLabel, ls, fullW));
        y += lineHeight(ls) + 6;
        const rw = fullW * 0.4;
        const end = drawStack(x, ident(s.ink, s.muted), M, y, fullW - rw - 20);
        const my = metaRows(W - M, y + 2, rw);
        y = Math.max(end, my) + 14;
        c.line(0, M, y, W - M, y, s.rule, 0.8);
        y += 4;
        break;
      }
      case 'center':
      case 'mono': {
        if (d.header === 'mono' && !(d.image === 'logo' && x.image) && x.initials && d.monogram) {
          const cx = W / 2;
          c.circle(0, cx, y + 24, 24, undefined, x.a2, 1);
          c.circle(0, cx, y + 24, 20.5, undefined, s.rule, 0.5);
          const st = fit(x.initials, { font: f.display, size: 15, color: s.accent, lh: 1 }, 32);
          c.text(0, x.initials, cx - 24, y + 24 - lineHeight(st) / 2, st, 'center', 48);
          y += 58;
        } else if (mark(x, M, y, fullW, 40, 'center')) y += 52;
        const items: Item[] = [
          {
            text: x.title,
            st:
              d.header === 'mono'
                ? { font: f.heading, size: 15, color: s.ink, upper: true, track: 3, lh: 1.3 }
                : { font: f.display, size: 22, color: s.ink, lh: 1.2 },
          },
          { text: parts.join(SEP), st: { font: f.body, size: S * 0.86, color: s.muted, lh: 1.5 }, gap: 4 },
        ];
        y = drawStack(x, items, M, y, fullW, 'center') + 12;
        if (d.header === 'mono') ornament(x, M, fullW, y);
        else {
          c.line(0, M, y, W - M, y, s.strong, 1);
          if (d.accent2) c.line(0, M, y + 2.6, W - M, y + 2.6, x.a2, 0.5);
        }
        y += 24;
        const ls = bigLabel(24, s.accent);
        c.text(0, docLabel, M, y, fit(docLabel, ls, fullW), 'center', fullW);
        y += lineHeight(ls) + 2;
        const ms: TextStyle = { font: f.body, size: S * 0.88, color: s.muted, lh: 1.5 };
        y += c.lines(0, meta.map(([l, v]) => `${l} ${v}`).join('     '), M, y, fullW, ms, 'center');
        metaShown = true;
        break;
      }
      case 'tint':
      case 'band': {
        const band = d.header === 'band';
        const on = band ? s.onStrong : s.ink;
        const soft = band ? color(mix(luminance(x.a) > 0.45 ? [0.1, 0.1, 0.1] : WHITE, x.a, 0.22)) : s.muted;
        const rw = fullW * 0.4;
        const ls = bigLabel(28, band ? on : s.accent);
        const items = ident(on, soft, 18);
        const markH = (d.image === 'logo' && x.image) || (d.monogram && x.initials) ? 50 : 0;
        const lh = stackHeight(items, fullW - rw - 20) + markH;
        const rh = lineHeight(ls) + 4 + meta.length * S * 0.86 * 1.6;
        const bandH = 38 + Math.max(lh, rh) + 32;
        c.rect(0, 0, 0, W, bandH, band ? s.strong : s.tint);
        if (!band) c.rect(0, 0, bandH - 2, W, 2, s.strong);
        let ly = 38;
        if (markH && mark(x, M, ly, 150, 38, 'start', band ? on : undefined)) ly += markH;
        drawStack(x, items, M, ly, fullW - rw - 20);
        c.text(0, docLabel, W - M - rw, 34, fit(docLabel, ls, rw), 'end', rw);
        metaRows(W - M, 38 + lineHeight(ls) + 4, rw, band ? { label: soft, value: on } : undefined);
        y = bandH + 6;
        break;
      }
    }
    main = new Flow(c, M, fullW, 0, y + 24, 56, x.B, theme(x));
  }
  void metaShown;

  // Bill to
  if (inv.billTo?.trim()) {
    main.para(lb.billTo, labelSt());
    main.y += 2;
    const [first, ...rest] = inv.billTo.trim().split('\n');
    if (inv.clientTaxId?.trim()) rest.push(`${lb.taxId} ${inv.clientTaxId.trim()}`);
    main.para(first, { font: f.bold, size: S * 1.05, color: s.ink });
    if (rest.length) main.para(rest.join('\n'), { font: f.body, size: S * 0.95, color: s.muted });
    main.y += 18;
  }
  // Items
  main.table(
    [
      own
        ? [lb.description, lb.quantity, lb.unitPrice, `${inv.taxName ?? lb.vat} %`, lb.amount]
        : [lb.description, lb.quantity, lb.unitPrice, lb.amount],
      ...inv.items.map((it, i) => [
        it.description,
        fmt.qty(it.quantity),
        fmt.amount(it.price),
        ...(own ? [`${fmt.qty(lines[i].taxRate)}%`] : []),
        fmt.amount(t.lines[i].net / scale),
      ]),
    ],
    0,
  );
  // Totals
  const tw = Math.min(250, main.w * 0.6);
  const tx = main.x + main.w - tw;
  const ls: TextStyle = { font: f.body, size: S * 0.95, color: s.muted, lh: 1.7 };
  const vs: TextStyle = { ...ls, color: s.ink };
  const rowsOut: [string, string][] = [[lb.subtotal, fmt.amount(t.subtotal / scale)]];
  if (discountRate > 0)
    rowsOut.push([
      fillLabel(lb.discount, { rate: fmt.qty(discountRate) }),
      `-${fmt.amount(t.discount / scale)}`,
    ]);
  if (t.shipping > 0) rowsOut.push([lb.shipping, fmt.amount(t.shipping / scale)]);
  for (const tx of t.taxes) rowsOut.push([taxLabel(tx.rate), fmt.amount(tx.tax / scale)]);
  const totalText = `${fmt.amount(total)} ${cur}`;
  main.need(rowsOut.length * lineHeight(ls) + 64);
  for (const [label, value] of rowsOut) {
    c.text(main.pi, label, tx, main.y, ls);
    c.text(main.pi, value, tx, main.y, vs, 'end', tw);
    main.y += lineHeight(ls);
  }
  main.y += 6;
  const kind = d.total ?? 'line';
  if (kind === 'line') {
    c.rect(main.pi, tx, main.y, tw, 1.2, s.strong);
    main.y += 7;
    const v = fit(totalText, { font: f.display, size: S * 1.6, color: s.accent, lh: 1.3 }, tw * 0.62);
    c.text(main.pi, lb.total, tx, main.y, {
      font: f.bold,
      size: S * 1.1,
      color: s.ink,
      lh: lineHeight(v) / (S * 1.1),
    });
    c.text(main.pi, totalText, tx, main.y, v, 'end', tw);
    main.y += lineHeight(v);
  } else {
    const band = kind === 'band';
    const bx = band ? main.x : tx,
      bw = band ? main.w : tw;
    const on = kind === 'box' ? s.ink : s.onStrong;
    const v = fit(
      totalText,
      {
        font: f.display,
        size: S * (kind === 'solid' ? 1.9 : 1.6),
        color: kind === 'box' ? s.accent : on,
        lh: 1.25,
      },
      bw * 0.6,
    );
    const h = lineHeight(v) + 22;
    c.rect(main.pi, bx, main.y, bw, h, kind === 'box' ? s.tint : s.strong, undefined, 0, band ? 0 : 5);
    c.text(
      main.pi,
      kind === 'solid' ? lb.totalDue : lb.total,
      bx + 12,
      main.y + (h - lineHeight(labelSt())) / 2,
      kind === 'solid' ? labelSt(on) : { ...labelSt(on), color: kind === 'box' ? s.ink : on },
    );
    c.text(main.pi, totalText, bx + 12, main.y + 11, v, 'end', bw - 24);
    main.y += h;
  }
  main.y += 22;
  if (inv.exemptNote?.trim()) {
    main.need(lineHeight(main.body) * 2);
    main.para(inv.exemptNote.trim(), { font: f.bold, size: S * 0.9, color: s.muted });
    main.y += 10;
  }
  // Notes
  if (inv.notes?.trim()) {
    main.need(lineHeight(main.body) * 3);
    main.para(lb.notes, labelSt());
    main.y += 3;
    main.render(parseBody(inv.notes).main);
  }
  if (inv.payment?.trim()) {
    main.y += 8;
    main.need(lineHeight(main.body) * 3);
    main.para(lb.payment, labelSt());
    main.y += 3;
    main.render(parseBody(inv.payment).main);
  }
  // Signature and stamp, bottom-right: the stamp first, the signature over its right 30 %.
  if (x.signature || x.stamp) {
    const sigW = 150;
    const sigH = x.signature ? Math.min(60, sigW * (x.signature.height / x.signature.width)) : 0;
    const stW = x.stamp ? Math.max(30, Math.min(160, inv.stamp?.size ?? 90)) : 0;
    const blockW = (x.signature ? sigW : 0) + stW * (x.signature ? 0.7 : 1);
    const h = Math.max(sigH + 8, stW) + 6;
    main.need(h + 24);
    main.y += 18;
    const left = main.x + main.w - blockW;
    if (x.stamp) c.logo(main.pi, x.stamp, left, main.y, stW, stW, 'center');
    if (x.signature) {
      const sx = left + (x.stamp ? stW * 0.7 : 0);
      c.logo(main.pi, x.signature, sx, main.y + (h - sigH - 8) / 2, sigW, sigH, 'center');
      c.line(main.pi, sx, main.y + h - 6, sx + sigW, main.y + h - 6, s.ink, 0.6);
    }
    main.y += h;
  }
  // Client acceptance of a quote
  if (d.quote) {
    main.need(70);
    main.space(34);
    const half = main.w * 0.46;
    c.line(main.pi, main.x, main.y, main.x + half, main.y, s.ink, 0.6);
    c.line(main.pi, main.x + main.w - half, main.y, main.x + main.w, main.y, s.ink, 0.6);
    const st: TextStyle = { font: f.body, size: S * 0.82, color: s.muted };
    c.text(main.pi, lb.acceptance, main.x, main.y + 3, st);
    c.text(main.pi, lb.date, main.x + main.w - half, main.y + 3, st);
    main.y += 20;
  }
}

function footers(x: X) {
  const { c, s, d, W, H, M, f } = x;
  if (!d.footer) return;
  const first = d.cover ? 1 : 0;
  const count = c.pages.length - first;
  const st: TextStyle = { font: f.body, size: 7.8, color: s.muted };
  const titleLine = (w: number) => {
    const lines = wrap(x.title, st, w);
    return lines.length > 1 ? lines[0] + '…' : (lines[0] ?? '');
  };
  for (let i = first; i < c.pages.length; i++) {
    const label = fillLabel(x.labels.page, { n: i - first + 1, count });
    if (d.footer === 'number') c.text(i, label, 0, H - 38, st, 'center', W);
    else if (d.footer === 'line') {
      c.line(i, M, H - 46, W - M, H - 46, s.rule, 0.6);
      c.text(i, titleLine((W - 2 * M) / 2), M, H - 42, st);
      c.text(i, label, M, H - 42, st, 'end', W - 2 * M);
    } else {
      c.rect(i, 0, H - 26, W, 26, s.strong);
      const on = { ...st, color: s.onStrong };
      c.text(i, titleLine((W - 2 * M) / 2), M, H - 26 + (26 - lineHeight(st)) / 2, on);
      c.text(i, label, M, H - 26 + (26 - lineHeight(st)) / 2, on, 'end', W - 2 * M);
    }
  }
}

export function renderDocument(doc: PDFDocument, input: Input) {
  const x = context(doc, input);
  const kind = input.design.kind;
  if (kind === 'letter') renderLetter(x);
  else if (kind === 'resume') renderResume(x);
  else if (kind === 'report') renderReport(x);
  else renderInvoice(x);
  footers(x);
}
