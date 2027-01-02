/**
 * Test helpers that reopen exported PDF bytes the way a reader does (pdf.js in Node) and compare renders.
 * Shared by the vitest suites and the Playwright e2e specs; nothing here runs in the app.
 */
import { createCanvas } from '@napi-rs/canvas';

type PdfJs = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfPage = Awaited<ReturnType<Awaited<ReturnType<PdfJs['getDocument']>['promise']>['getPage']>>;

/** RGBA pixels, row-major, top-left origin. */
export interface Raster {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}
/** [x, y, width, height] in raster pixels (top-left origin). At scale 1 that is visual PDF points. */
export type Box = [number, number, number, number];

export interface InspectedItem {
  str: string;
  /** BaseFont without the 6-letter subset tag ("ABCDEE+Arial-BoldMT" -> "Arial-BoldMT"). */
  fontName: string;
  rawFontName: string;
  /** pdf.js resource id (item.fontName / setFont argument), e.g. "g_d0_f1". */
  loadedName: string;
  /** Effective size in points after Tf, Tm and CTM, decimals kept (10.5 stays 10.5). */
  size: number;
  /** Baseline angle in degrees, counter-clockwise, in PDF user space (page /Rotate not applied). */
  angle: number;
  /** Baseline origin in PDF user space. */
  origin: [number, number];
  width: number;
  /** Fill colour at the show, as pdf.js converts it to sRGB. */
  fillHex: string;
  /** From the name (Bold, Black, Semibold...) or pdf.js's flags for non-embedded fonts. */
  bold: boolean;
  italic: boolean;
  charSpacing: number;
  wordSpacing: number;
  /** Tz, in percent. */
  hScale: number;
  renderMode: number;
}

const cwd = () => process.cwd().replaceAll('\\', '/');
const round = (n: number, d = 1000) => Math.round(n * d) / d;

async function withPage<T>(
  bytes: Uint8Array,
  pageNumber: number,
  fn: (page: PdfPage, pdfjs: PdfJs) => Promise<T>,
) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes),
    standardFontDataUrl: `${cwd()}/node_modules/pdfjs-dist/standard_fonts/`,
  }).promise;
  try {
    return await fn(await doc.getPage(pageNumber), pdfjs);
  } finally {
    await doc.loadingTask.destroy();
  }
}

async function paint(page: PdfPage, scale: number): Promise<Raster> {
  const viewport = page.getViewport({ scale });
  const [width, height] = [Math.round(viewport.width), Math.round(viewport.height)];
  const canvas = createCanvas(width, height);
  await page.render({ canvas: canvas as unknown as HTMLCanvasElement, viewport }).promise;
  return { width, height, data: canvas.getContext('2d').getImageData(0, 0, width, height).data };
}

/** Renders one page (1-based) to RGBA at `scale` (1 = one pixel per point). */
export function renderPage(bytes: Uint8Array, pageNumber = 1, scale = 1) {
  return withPage(bytes, pageNumber, (page) => paint(page, scale));
}

/** Everything the e2e specs check on one page: pixels, text content, annotations, operators and font names. */
export function snapshotPage(bytes: Uint8Array, pageNumber = 1, scale = 1) {
  return withPage(bytes, pageNumber, async (page, pdfjs) => {
    const pixels = await paint(page, scale);
    const content = await page.getTextContent();
    const annotations = await page.getAnnotations();
    const ops = await page.getOperatorList();
    const fonts = Object.fromEntries(
      Object.keys(content.styles).map((id) => [
        id,
        page.commonObjs.has(id) ? page.commonObjs.get(id).name : 'unknown',
      ]),
    );
    return { pixels, content, annotations, ops, fonts, OPS: pdfjs.OPS };
  });
}

interface ShowState {
  font: string;
  fill: string;
  charSpacing: number;
  wordSpacing: number;
  hScale: number;
  renderMode: number;
}
const toHex = (c: unknown) =>
  typeof c === 'string'
    ? c.toLowerCase()
    : `#${Array.from(c as ArrayLike<number>, (v) => v.toString(16).padStart(2, '0')).join('')}`;

/** Text shows in content order with the graphics state that applied to each (fill, Tc, Tw, Tz, Tr). */
function textShows(ops: { fnArray: number[]; argsArray: unknown[] }, OPS: PdfJs['OPS']) {
  const shows: (ShowState & { text: string })[] = [];
  let state: ShowState = {
    font: '',
    fill: '#000000',
    charSpacing: 0,
    wordSpacing: 0,
    hScale: 100,
    renderMode: 0,
  };
  const stack: ShowState[] = [];
  ops.fnArray.forEach((fn, i) => {
    const args = ops.argsArray[i] as unknown[];
    switch (fn) {
      case OPS.save:
      case OPS.paintFormXObjectBegin:
        stack.push({ ...state });
        break;
      case OPS.restore:
      case OPS.paintFormXObjectEnd:
        state = stack.pop() ?? state;
        break;
      case OPS.setFont:
        state.font = args[0] as string;
        break;
      case OPS.setFillRGBColor:
        state.fill = toHex(args[0]);
        break;
      case OPS.setCharSpacing:
        state.charSpacing = args[0] as number;
        break;
      case OPS.setWordSpacing:
        state.wordSpacing = args[0] as number;
        break;
      case OPS.setHScale:
        state.hScale = args[0] as number;
        break;
      case OPS.setTextRenderingMode:
        state.renderMode = args[0] as number;
        break;
      case OPS.showText:
      case OPS.showSpacedText:
      case OPS.nextLineShowText:
      case OPS.nextLineSetSpacingShowText: {
        const glyphs = args[fn === OPS.nextLineSetSpacingShowText ? 2 : 0] as (
          { unicode?: string } | number
        )[];
        const text = glyphs.map((g) => (typeof g === 'object' && g ? (g.unicode ?? '') : '')).join('');
        shows.push({ ...state, text: text.normalize('NFKC') });
      }
    }
  });
  return shows;
}

/**
 * Text items on one page (1-based) with the style a reader can detect: font, effective size, angle, origin,
 * fill colour and Tc/Tw/Tz/Tr. pdf.js does not tie text items to operators, so each item is matched to a show
 * in the same font: the next one containing its text, else (RTL is reordered) one containing all its characters.
 * ponytail: heuristic match; good for fixtures with distinct runs, not for arbitrary documents.
 */
export function inspectPdf(bytes: Uint8Array, pageNumber = 1): Promise<InspectedItem[]> {
  return withPage(bytes, pageNumber, async (page, pdfjs) => {
    const shows = textShows(await page.getOperatorList(), pdfjs.OPS).map((s) => ({
      ...s,
      compact: s.text.replace(/\s/g, ''),
    }));
    const content = await page.getTextContent();
    let cursor = 0;
    const items: InspectedItem[] = [];
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const compact = item.str.normalize('NFKC').replace(/\s/g, '');
      const same = shows.map((s) => s.font === item.fontName);
      const tests = [
        (s: (typeof shows)[number], i: number) => i >= cursor && s.compact.includes(compact),
        (s: (typeof shows)[number]) => [...compact].every((ch) => s.compact.includes(ch)),
        (s: (typeof shows)[number]) => [...compact].slice(0, 4).every((ch) => s.compact.includes(ch)),
      ];
      let at = -1;
      for (const test of tests) if (at < 0) at = shows.findIndex((s, i) => same[i] && test(s, i));
      if (at >= 0) cursor = at;
      const show = shows[at];
      const font = page.commonObjs.has(item.fontName) ? page.commonObjs.get(item.fontName) : undefined;
      const rawFontName: string = font?.name ?? 'unknown';
      const t = item.transform as number[];
      items.push({
        str: item.str,
        fontName: rawFontName.replace(/^[A-Z]{6}\+/, ''),
        rawFontName,
        loadedName: item.fontName,
        size: round(Math.hypot(t[2], t[3])),
        angle: round((Math.atan2(t[1], t[0]) * 180) / Math.PI, 100),
        origin: [round(t[4], 100), round(t[5], 100)],
        width: round(item.width, 100),
        fillHex: show?.fill ?? 'unknown',
        bold: /bold|black|heavy|semi-?bold|demi/i.test(rawFontName) || !!font?.bold || !!font?.black,
        italic: /italic|oblique|inclined/i.test(rawFontName) || !!font?.italic,
        charSpacing: show?.charSpacing ?? 0,
        wordSpacing: show?.wordSpacing ?? 0,
        hScale: show?.hScale ?? 100,
        renderMode: show?.renderMode ?? 0,
      });
    }
    return items;
  });
}

/* ---------------------------------------------------------------------------------------------- pixels */

function clip(r: Raster, box?: Box): [number, number, number, number] {
  if (!box) return [0, 0, r.width, r.height];
  const x0 = Math.max(0, Math.floor(box[0]));
  const y0 = Math.max(0, Math.floor(box[1]));
  return [
    x0,
    y0,
    Math.min(r.width, Math.ceil(box[0] + box[2])),
    Math.min(r.height, Math.ceil(box[1] + box[3])),
  ];
}

function sameSize(a: Raster, b: Raster) {
  if (a.width !== b.width || a.height !== b.height)
    throw new Error(`Raster sizes differ: ${a.width}x${a.height} vs ${b.width}x${b.height}`);
}

const delta = (a: Uint8ClampedArray, b: Uint8ClampedArray, i: number) =>
  Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);

/** Pixels whose summed |dR|+|dG|+|dB| exceeds `tol`, inside `box` (whole raster when omitted). */
export function changedPixels(a: Raster, b: Raster, tol = 30, box?: Box) {
  sameSize(a, b);
  const [x0, y0, x1, y1] = clip(a, box);
  let changed = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) if (delta(a.data, b.data, (y * a.width + x) * 4) > tol) changed++;
  return changed;
}

/** Changed pixels OUTSIDE `box`: an edit must not disturb the rest of the page. */
export function diffOutside(before: Raster, after: Raster, box: Box, tol = 30) {
  return changedPixels(before, after, tol) - changedPixels(before, after, tol, box);
}

/** The region in both renders plus a diff image (changed pixels red over a faded `after`). */
export function cropDiff(before: Raster, after: Raster, box: Box, tol = 30) {
  sameSize(before, after);
  const [x0, y0, x1, y1] = clip(before, box);
  const [width, height] = [Math.max(0, x1 - x0), Math.max(0, y1 - y0)];
  const crop = (r: Raster): Raster => {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++)
      data.set(r.data.subarray(((y0 + y) * r.width + x0) * 4, ((y0 + y) * r.width + x1) * 4), y * width * 4);
    return { width, height, data };
  };
  const [a, b] = [crop(before), crop(after)];
  const diff = new Uint8ClampedArray(b.data.length);
  let changed = 0;
  for (let i = 0; i < diff.length; i += 4) {
    const hit = delta(a.data, b.data, i) > tol;
    if (hit) changed++;
    diff.set(hit ? [255, 0, 0, 255] : [...[0, 1, 2].map((c) => 255 - (255 - b.data[i + c]) / 4), 255], i);
  }
  return { before: a, after: b, diff: { width, height, data: diff }, changed, total: width * height };
}
