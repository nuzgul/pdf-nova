import { inflateSync } from 'node:zlib';
import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import type { ScanSource, TextObject } from './editor-model';
import {
  baselineRow,
  composePatch,
  core,
  darkness,
  encodePng,
  evenLight,
  gaussian,
  grain,
  inkEdges,
  inkRows,
  lean,
  levels,
  outline,
  pageSlope,
  profileScale,
  randomSource,
  roughness,
  rules,
  scanPlan,
  scanStyle,
  slant,
  sharpness,
  shrink,
  walls,
  type Raster,
} from './scan-look';

/** A grey picture with `ink` rectangles [x, y, w, h] on `paper`, and optional grain. */
function picture(w: number, h: number, paper: number, ink: number, blocks: number[][], noise = 0): Raster {
  const data = new Uint8ClampedArray(w * h * 4);
  const random = randomSource(7);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const inked = blocks.some(([bx, by, bw, bh]) => x >= bx && x < bx + bw && y >= by && y < by + bh);
      const speck = noise
        ? Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * noise
        : 0;
      const v = (inked ? ink : paper) + speck;
      data.set([v, v, v, 255], 4 * (y * w + x));
    }
  return { data, width: w, height: h };
}

describe('evenLight', () => {
  it('brings paper in uneven light to white and keeps the ink dark', () => {
    const [w, h] = [200, 80];
    const img = picture(w, h, 220, 60, [[20, 30, 160, 12]]);
    // Light falling off to the right, to 60 %.
    for (let i = 0; i < w * h; i++)
      for (let c = 0; c < 3; c++) img.data[4 * i + c] *= 1 - 0.4 * ((i % w) / w);
    evenLight(img, 16);
    const at = (x: number, y: number) => img.data[4 * (y * w + x)];
    for (const x of [5, 100, 195]) expect(at(x, 10)).toBeGreaterThan(235);
    // The ink keeps its share of the paper's light on both sides (60 of 220).
    expect(Math.abs(at(30, 35) - at(170, 35))).toBeLessThan(12);
    expect(at(100, 35)).toBeLessThan(90);
  });
});

describe('pageSlope', () => {
  /** A page of dashed lines of "text", dropping `slope` per pixel to the right. */
  const page = (slope: number): Raster => {
    const [w, h] = [600, 420];
    const data = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let line = 40; line < h - 40; line += 22)
      for (let x = 30; x < w - 30; x++) {
        if (x % 37 > 28) continue;
        const y = Math.round(line + slope * (x - w / 2));
        for (let row = y; row < y + 8; row++) data.set([20, 20, 20, 255], 4 * (row * w + x));
      }
    return { data, width: w, height: h };
  };

  it('measures how far a page is turned, either way, and leaves a straight one alone', () => {
    expect(pageSlope(page(0))).toBe(0);
    expect(pageSlope(page(0.035))).toBeCloseTo(0.035, 2);
    expect(pageSlope(page(-0.08))).toBeCloseTo(-0.08, 2);
  });
});

describe('walls', () => {
  it('finds the sides of a cell, dotted and faint, and no letter', () => {
    const [w, h] = [60, 30];
    // Two words of a line between rows 8 and 22 (a tall stem among them), a faint dotted side at column 40 and
    // the dotted top of the cell at row 3.
    const img = picture(w, h, 255, 0, [
      [5, 8, 3, 14],
      [12, 12, 8, 10],
      [26, 12, 8, 10],
    ]);
    for (let y = 0; y < h; y++) if (y % 3) img.data.set([170, 170, 170, 255], 4 * (y * w + 40));
    for (let x = 0; x < w; x++) if (x % 3) img.data.set([170, 170, 170, 255], 4 * (3 * w + x));
    const d = darkness(img, 255, 0);
    expect(walls(d, w, h, 0.12, (y) => y < 6 || y >= 24, 4)).toEqual([40]);
    const blank = (x: number) => x < 5 || (x >= 20 && x < 26) || x >= 34;
    expect(walls(d, w, h, 0.12, blank, 4, true)).toEqual([3]);
  });
});

describe('roughness', () => {
  it('tells rough edges from the same edges drawn clean', () => {
    const [w, h] = [60, 30];
    const clean = gaussian(darkness(picture(w, h, 255, 0, [[10, 8, 40, 14]]), 255, 0), w, h, 0.8);
    const random = randomSource(3);
    const rough = clean.map((v) =>
      v > 0.04 && v < 0.96
        ? Math.max(
            0,
            Math.min(1, v + Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * 0.15),
          )
        : v,
    );
    const [was, now] = [roughness(clean, w, h), roughness(rough, w, h)];
    expect(now).toBeGreaterThan(was + 0.05);
    // What the scan adds to the clean letters' own: about the 0.15 put in (a slight blur keeps a part of it).
    expect(Math.sqrt(now ** 2 - was ** 2)).toBeGreaterThan(0.08);
    expect(Math.sqrt(now ** 2 - was ** 2)).toBeLessThan(0.18);
  });
});

describe('inkEdges', () => {
  it('sets word boxes on their ink, each within its own gap', () => {
    const [w, h] = [80, 20];
    const d = darkness(
      picture(w, h, 255, 0, [
        [10, 5, 20, 10],
        [36, 5, 14, 10],
        [60, 5, 10, 10],
      ]),
      255,
      0,
    );
    // Boxes two pixels short on one side, two too wide on the other, and one that is right.
    const boxes = inkEdges(
      d,
      w,
      h,
      [
        { x0: 12, x1: 32 },
        { x0: 36, x1: 50 },
        { x0: 58, x1: 68 },
      ],
      4,
    );
    expect(boxes).toEqual([
      { x0: 10, x1: 30 },
      { x0: 36, x1: 50 },
      { x0: 60, x1: 70 },
    ]);
    // A box with no ink near it stays as it was.
    expect(inkEdges(d, w, h, [{ x0: 72, x1: 78 }], 2)).toEqual([{ x0: 72, x1: 78 }]);
  });
});

describe('measuring a scanned line', () => {
  it('finds the paper and the ink, dark on light and light on dark', () => {
    const dark = levels(picture(60, 20, 232, 48, [[5, 5, 20, 8]]))!;
    expect(dark.paperL).toBeCloseTo(232, 0);
    expect(dark.inkL).toBeCloseTo(48, 0);
    expect(dark.paper[0]).toBeCloseTo(232, 0);
    expect(dark.ink[0]).toBeCloseTo(48, 0);
    const light = levels(picture(60, 20, 30, 220, [[5, 5, 20, 8]]))!;
    expect([light.paperL, light.inkL]).toEqual([30, 220]);
    expect(levels(picture(60, 20, 232, 48, []))).toBeNull();
  });

  it('reads faded ink as faded, not as black', () => {
    const faded = levels(picture(60, 20, 225, 140, [[5, 5, 30, 8]]))!;
    expect(faded.inkL).toBeCloseTo(140, 0);
    const d = darkness(picture(60, 20, 225, 140, [[5, 5, 30, 8]]), faded.paperL, faded.inkL);
    expect(d[6 * 60 + 10]).toBeCloseTo(1, 5);
    expect(d[0]).toBeCloseTo(0, 6);
  });

  it('measures the grain of the paper', () => {
    expect(grain(picture(120, 60, 220, 40, [[10, 10, 30, 10]], 5), 220)).toBeGreaterThan(3.8);
    expect(grain(picture(120, 60, 220, 40, [[10, 10, 30, 10]], 5), 220)).toBeLessThan(6.2);
    expect(grain(picture(120, 60, 220, 40, [[10, 10, 30, 10]]), 220)).toBe(0);
  });

  it('tells crisp edges from blurred ones, and how full blurred strokes still are', () => {
    const [w, h] = [80, 30];
    const d = darkness(
      picture(w, h, 255, 0, [
        [10, 8, 3, 14],
        [30, 8, 12, 14],
      ]),
      255,
      0,
    );
    const steps = [0, 0.7, 1.5, 2.5].map((sigma) => sharpness(gaussian(d, w, h, sigma), w, h));
    expect(steps[0]).toBeCloseTo(1, 5);
    for (let i = 1; i < steps.length; i++) expect(steps[i]).toBeLessThan(steps[i - 1]);
    // A thin stroke blurred never reaches the full ink; a wide one does.
    expect(core(gaussian(darkness(picture(w, h, 255, 0, [[10, 8, 2, 14]]), 255, 0), w, h, 1.5))).toBeLessThan(
      0.6,
    );
    expect(core(gaussian(d, w, h, 1.5))).toBeGreaterThan(0.85);
    expect(shrink(gaussian(d, w, h, 0), w, h, 2)).toHaveLength((w / 2) * (h / 2));
  });

  it('measures the edges of the ink, and how far ink spread beyond them', () => {
    const [w, h] = [60, 40];
    const block = darkness(picture(w, h, 255, 0, [[10, 10, 20, 12]]), 255, 0);
    // A 20 x 12 block has 64 pixels of edge; blurred, as many.
    expect(outline(block, w, h)).toBeGreaterThan(58);
    expect(outline(block, w, h)).toBeLessThan(70);
    expect(outline(gaussian(block, w, h, 1.2), w, h)).toBeGreaterThan(54);
    // The same block one pixel fatter all round holds 1 x its edge more ink.
    const fat = darkness(picture(w, h, 255, 0, [[9, 9, 22, 14]]), 255, 0);
    const sum = (m: Float32Array) => m.reduce((s, v) => s + v, 0);
    expect((sum(fat) - sum(block)) / outline(block, w, h)).toBeCloseTo(1, 0);
  });

  it('finds how much larger drawn text has to be to stand like the scan', () => {
    // Rows of ink of a line standing on row 30: the body of the letters 12 rows high, a few taller strokes.
    const rows = (body: number, tall: number, scale = 1) => {
      const out = new Float32Array(48);
      for (let y = 0; y < 48; y++) {
        const up = 30 - y;
        if (up > 0 && up <= body) out[y] = 40 * scale;
        else if (up > body && up <= tall) out[y] = 8 * scale;
      }
      return out;
    };
    expect(profileScale(rows(12, 18), rows(12, 18), 30).scale).toBe(1);
    // Drawn a sixth too small: 1.2 times larger fits.
    expect(profileScale(rows(12, 18), rows(10, 15, 1 / 1.2), 30).scale).toBeCloseTo(1.2, 1);
    // One tall accent in the scan (a little ink far up) does not change the answer.
    const accented = rows(12, 18);
    accented[6] = accented[7] = 3;
    expect(profileScale(accented, rows(12, 18), 30).scale).toBe(1);
  });

  it('finds the inked rows and a lean', () => {
    const [w, h] = [80, 30];
    const d = darkness(picture(w, h, 255, 0, [[10, 8, 40, 14]]), 255, 0);
    expect(inkRows(d, w, h, 0, w)).toMatchObject({ top: 8, bottom: 21 });
    // A tail below the letters does not move the row they stand on.
    const tailed = darkness(
      picture(w, h, 255, 0, [
        [10, 8, 40, 14],
        [20, 22, 2, 4],
      ]),
      255,
      0,
    );
    const rows = inkRows(tailed, w, h, 0, w)!;
    expect(rows.bottom).toBe(25);
    expect(baselineRow(rows.rows, 20, 4)).toBe(22);
    expect(inkRows(d, w, h, 60, w)).toBeNull();
    // Upright bars stand straight; bars leaning right by 0.2 per row are italics.
    const bars = new Float32Array(w * h);
    const slanted = new Float32Array(w * h);
    for (let y = 5; y < 25; y++)
      for (const x of [15, 30, 45, 60]) {
        bars[y * w + x] = bars[y * w + x + 1] = 1;
        const shifted = x + Math.round(0.2 * (15 - y));
        slanted[y * w + shifted] = slanted[y * w + shifted + 1] = 1;
      }
    expect(lean(bars, w, h).lean).toBe(0);
    expect(lean(slanted, w, h)).toMatchObject({ lean: 0.2 });
    expect(lean(slanted, w, h).gain).toBeGreaterThan(1.1);
    expect(slant(bars, w, h)).toBeCloseTo(0, 1);
    expect(slant(slanted, w, h)).toBeCloseTo(0.2, 1);
  });
});

/** "Total amount due" at 12 pt in a face whose letters are all 6 pt wide. */
const measure = (text: string, size: number) => text.length * size * 0.5;
function scanned(over: Partial<TextObject> = {}): TextObject {
  const scan: ScanSource = {
    ppp: 2,
    paper: '#f0f0f0',
    ink: '#202020',
    blur: 0.6,
    noise: 2,
    x: 100,
    y: 90,
    w: 94,
    h: 14,
    baseline: 101,
    slope: 0,
    words: [
      { text: 'Total', x: 100, w: 30 },
      { text: 'amount', x: 135, w: 36 },
      { text: 'due', x: 176, w: 18 },
    ],
    style: '',
    at: { x: 98, y: 87 },
  };
  const o: TextObject = {
    id: 't',
    type: 'text',
    page: 0,
    x: 98,
    y: 87,
    w: 300,
    h: 19,
    text: 'Total amount due',
    font: 'Helvetica',
    size: 12,
    color: '#202020',
    bold: false,
    italic: false,
    underline: false,
    align: 'left',
    scan,
  };
  scan.style = scanStyle({ ...o, ...over, ...(over.size ? { size: 12 } : {}) });
  return { ...o, ...over };
}
const plan = (over: Partial<TextObject> = {}) => scanPlan(scanned(over), measure);

describe('what a change does to the picture', () => {
  it('leaves a line alone while its text is as it was read', () => {
    expect(plan()).toMatchObject({ erase: [], moved: [], drawn: [] });
  });

  it('redraws only the changed word', () => {
    const p = plan({ text: 'Total amount paid' });
    expect(p.moved).toEqual([]);
    expect(p.erase).toEqual([{ x: 175.5, y: 89, w: 19, h: 16 }]);
    expect(p.drawn).toEqual([{ text: 'paid', x: 176, baseline: 101 }]);
  });

  it('gives the words that stay another colour as the pixels they are, and draws nothing', () => {
    // The line was opened in its own ink; only the colour is changed afterwards.
    const red = (over: Partial<TextObject> = {}) =>
      scanPlan({ ...scanned(), color: '#b00020', ...over }, measure);
    const p = red();
    expect(p.tint).toBe(true);
    expect(p.drawn).toEqual([]);
    // Every word is set down where it stands (no slide), over its own cleared place.
    expect(p.moved).toHaveLength(3);
    for (const m of p.moved) expect([m.dx, m.dy]).toEqual([0, 0]);
    expect(p.erase).toHaveLength(1);
    // With a word changed as well: that word is drawn (in the colour), the others recoloured.
    const both = red({ text: 'Total amount paid' });
    expect(both.tint).toBe(true);
    expect(both.drawn).toMatchObject([{ text: 'paid' }]);
    expect(both.moved).toHaveLength(2);
    // Another size is another shape: the whole line is drawn again, as before.
    expect(red({ size: 14 }).tint).toBeUndefined();
  });

  it('slides the words after a change as their own pixels', () => {
    const p = plan({ text: 'Total sum due' });
    expect(p.drawn).toEqual([{ text: 'sum', x: 135, baseline: 101 }]);
    expect(p.moved).toEqual([{ x: 175.5, y: 89, w: 19, h: 16, dx: -18, dy: 0 }]);
    expect(p.erase).toEqual([{ x: 134.5, y: 89, w: 60, h: 16 }]);
  });

  it('closes the gap of a deleted word, opens one for an inserted word, and appends after the line', () => {
    const cut = plan({ text: 'Total due' });
    expect(cut.drawn).toEqual([]);
    expect(cut.moved).toMatchObject([{ x: 175.5, dx: -41 }]);
    const added = plan({ text: 'Total net amount due' });
    expect(added.drawn).toEqual([{ text: 'net', x: 135, baseline: 101 }]);
    expect(added.moved).toMatchObject([
      { x: 134.5, dx: 23 },
      { x: 175.5, dx: 23 },
    ]);
    const more = plan({ text: 'Total amount due now' });
    expect(more).toMatchObject({ erase: [], moved: [], drawn: [{ text: 'now', x: 200, baseline: 101 }] });
    expect(plan({ text: '' })).toMatchObject({ erase: [{ x: 99.5, w: 95 }], moved: [], drawn: [] });
  });

  it('keeps the pixels of the words between two changes', () => {
    const p = plan({ text: 'Sum amount paid' });
    expect(p.drawn).toEqual([
      { text: 'Sum', x: 100, baseline: 101 },
      { text: 'paid', x: 164, baseline: 101 },
    ]);
    // "amount" slides left by what "Sum" is shorter than "Total"; "due" gives way to "paid".
    expect(p.moved).toEqual([{ x: 134.5, y: 89, w: 37, h: 16, dx: -12, dy: 0 }]);
    expect(p.erase).toEqual([{ x: 99.5, y: 89, w: 95, h: 16 }]);
  });

  it('sets new words by their ink, not by their blank sides', () => {
    const p = scanPlan(scanned({ text: 'Total sum due' }), measure, undefined, () => [1, 2]);
    // The ink of "sum" starts where the ink of "amount" did; "due" follows the end of its ink.
    expect(p.drawn).toEqual([{ text: 'sum', x: 134, baseline: 101 }]);
    expect(p.moved).toMatchObject([{ dx: -21 }]);
  });

  it('draws a new word in the weight of the word it replaces', () => {
    // "Total" is a bold label in a regular line; bold letters are 7.2 pt wide here.
    const o = scanned({ text: 'Sum amount paid' });
    o.scan = { ...o.scan!, words: o.scan!.words.map((w, i) => (i ? w : { ...w, other: true })) };
    const p = scanPlan(o, (text, size, like) => text.length * size * (like?.other ? 0.6 : 0.5));
    expect(p.drawn).toEqual([
      { text: 'Sum', x: 100, baseline: 101, other: true },
      { text: 'paid', x: 167.6, baseline: 101 },
    ]);
    // "amount" slides by what bold "Sum" (21.6 pt) is shorter than "Total" (30 pt).
    expect(p.moved).toMatchObject([{ dx: -8.5 }]);
  });

  it('draws a new word in the ink, the width and the slant of the word it replaces', () => {
    // "amount" is an italic term of the line, printed a little fatter, its letters 4 % wider than the line's.
    const o = scanned({ text: 'Total figure due' });
    o.scan = {
      ...o.scan!,
      words: o.scan!.words.map((w, i) => (i === 1 ? { ...w, tilt: true, spread: 0.3, wide: 1.04 } : w)),
    };
    const p = scanPlan(o, (text, size, like) => text.length * size * (like?.tilt ? 0.45 : 0.5));
    expect(p.drawn).toEqual([{ text: 'figure', x: 135, baseline: 101, tilt: true, spread: 0.3, wide: 1.04 }]);
    // "due" slides by what "figure" (6 letters of 5.4 pt, 4 % wider) is shorter than "amount" (36 pt).
    expect(p.moved[0].dx).toBeCloseTo(6 * 5.4 * 1.04 - 36, 0);
  });

  it('walks a right-to-left line from its right end', () => {
    // The same three boxes read from the right: "due" first (x 176), "Total" last (x 100).
    const words = ['المبلغ', 'الشهري', 'الجديد'];
    const o = scanned({ text: words.join(' '), align: 'right' });
    const boxes = o.scan!.words;
    o.scan = { ...o.scan!, words: [boxes[2], boxes[1], boxes[0]].map((b, i) => ({ ...b, text: words[i] })) };
    expect(scanPlan(o, measure)).toMatchObject({ erase: [], moved: [], drawn: [] });
    // The middle word changed for one of two letters (12 pt): its ink ends where the old one ended, at the right.
    const changed = { ...o, text: [words[0], 'من', words[2]].join(' ') };
    const p = scanPlan(changed, measure);
    const middle = boxes[1];
    expect(p.drawn).toEqual([{ text: 'من', x: middle.x + middle.w - 12, baseline: 101 }]);
    // The word read after it (on its left) slides right, to keep its gap; the first word (right) stays.
    expect(p.moved).toMatchObject([{ x: boxes[0].x - 0.5, dx: middle.w - 12 }]);
    expect(p.erase).toEqual([{ x: boxes[0].x - 0.5, y: 89, w: middle.x + middle.w - boxes[0].x + 1, h: 16 }]);
  });

  it('keeps the right edge of a right-aligned line', () => {
    const p = plan({ text: 'Total sum due', align: 'right' });
    expect(p.drawn).toEqual([{ text: 'sum', x: 153, baseline: 101 }]);
    expect(p.moved).toMatchObject([{ x: 99.5, dx: 18 }]);
    expect(p.erase).toEqual([{ x: 99.5, y: 89, w: 72, h: 16 }]);
  });

  it('follows a turned baseline', () => {
    const o = scanned({ text: 'Total sum due' });
    o.scan = { ...o.scan!, slope: 0.02 };
    const p = scanPlan(o, measure);
    expect(p.slope).toBe(0.02);
    expect(p.drawn[0].baseline).toBeCloseTo(101 + 0.02 * 35, 6);
    expect(p.moved[0]).toMatchObject({ dx: -18, dy: -0.5 });
  });

  it('moves every word of a line that was dragged', () => {
    const p = plan({ x: 108, y: 92 });
    expect(p.drawn).toEqual([]);
    expect(p.moved).toHaveLength(3);
    expect(p.moved[0]).toMatchObject({ dx: 10, dy: 5 });
    expect(p.erase).toEqual([{ x: 99.5, y: 89, w: 95, h: 16 }]);
  });

  it('draws the whole text again in another style, over the whole line', () => {
    const p = scanPlan(scanned({ size: 14 }), measure, { x: 99, y: 89, w: 96, h: 16 });
    expect(p.moved).toEqual([]);
    expect(p.erase).toEqual([{ x: 99, y: 89, w: 96, h: 16 }]);
    expect(p.drawn).toEqual([{ text: 'Total amount due', x: 100, baseline: 103 }]);
  });
});

describe('the picture laid over the scan', () => {
  const [paper, ink] = [240, 30];
  const base = {
    erase: [],
    moved: [],
    synth: null,
    ink: [ink, ink, ink] as [number, number, number],
    paper: [paper, paper, paper] as [number, number, number],
    inkWas: [ink, ink, ink] as [number, number, number],
    noise: 0,
    blur: 0.5,
    seed: 1,
  };
  const crop = () => picture(40, 12, paper, ink, [[5, 3, 10, 6]]);
  const at = (rgba: Uint8ClampedArray, x: number, y: number) =>
    Array.from(rgba.subarray(4 * (y * 40 + x), 4 * (y * 40 + x) + 4));

  it('changes nothing without a change', () => {
    expect(composePatch({ ...base, crop: crop() })).toBeNull();
  });

  it('clears ink to the paper around it and touches nothing else', () => {
    const out = composePatch({ ...base, crop: crop(), erase: [{ x: 0, y: 0, w: 24, h: 12 }] })!;
    expect(at(out, 9, 5)).toEqual([paper, paper, paper, 255]);
    // The soft edge around the ink goes with it.
    expect(at(out, 16, 5)).toEqual([paper, paper, paper, 255]);
    // Outside the cleared part, and inside it away from the ink: transparent, in the paper's colour.
    expect(at(out, 30, 5)).toEqual([paper, paper, paper, 0]);
    expect(at(out, 20, 5)).toEqual([paper, paper, paper, 0]);
  });

  it('fills cleared ink from the paper at both ends of each row', () => {
    const picture2 = crop();
    // Paper darker on the left of the word than on its right.
    for (let y = 0; y < 12; y++)
      for (let x = 0; x < 4; x++) picture2.data.set([230, 230, 230, 255], 4 * (y * 40 + x));
    const out = composePatch({ ...base, crop: picture2, erase: [{ x: 4, y: 1, w: 14, h: 10 }] })!;
    const [left, right] = [at(out, 5, 5)[0], at(out, 15, 5)[0]];
    expect(left).toBeLessThan(right);
    expect(left).toBeGreaterThanOrEqual(230);
    expect(right).toBeLessThanOrEqual(paper);
  });

  it('draws a moved word as its own ink, and new text in the ink', () => {
    const moved = composePatch({
      ...base,
      crop: crop(),
      erase: [{ x: 3, y: 1, w: 14, h: 10 }],
      moved: [{ x: 3, y: 1, w: 14, h: 10, dx: 20, dy: 1 }],
    })!;
    expect(at(moved, 9, 5)).toEqual([paper, paper, paper, 255]);
    expect(at(moved, 29, 6)).toEqual([ink, ink, ink, 255]);
    const synth = new Float32Array(40 * 12);
    synth[5 * 40 + 9] = 0.5;
    synth[5 * 40 + 30] = 0.5;
    const drawn = composePatch({ ...base, crop: crop(), erase: [{ x: 3, y: 1, w: 14, h: 10 }], synth })!;
    // Over cleared paper the ink is mixed in; over the untouched scan it is ink at half strength.
    expect(at(drawn, 9, 5)).toEqual([135, 135, 135, 255]);
    expect(at(drawn, 30, 5)).toEqual([ink, ink, ink, 128]);
    const hard = composePatch({ ...base, crop: crop(), synth, bitonal: true })!;
    expect(at(hard, 30, 5)).toEqual([ink, ink, ink, 255]);
  });

  it('recolours a word where it stands: full ink takes the new colour, paper stays paper', () => {
    const red: [number, number, number] = [176, 0, 32];
    const tinted = composePatch({
      ...base,
      crop: crop(),
      ink: red,
      tint: true,
      erase: [{ x: 3, y: 1, w: 14, h: 10 }],
      moved: [{ x: 3, y: 1, w: 14, h: 10, dx: 0, dy: 0 }],
    })!;
    // Where the scan held full ink, the new colour; the pixel is opaque and in place.
    expect(at(tinted, 9, 5)).toEqual([...red, 255]);
    // Half as strong: half-way from the old ink's pixel to the new one, not a flat colour.
    const half = composePatch({
      ...base,
      crop: crop(),
      ink: red,
      opacity: 0.5,
      tint: true,
      erase: [{ x: 3, y: 1, w: 14, h: 10 }],
      moved: [{ x: 3, y: 1, w: 14, h: 10, dx: 0, dy: 0 }],
    })!;
    expect(at(half, 9, 5)[0]).toBeGreaterThan(red[0]);
    expect(at(half, 9, 5)[0]).toBeLessThan(paper);
    // Paper far from the word is not part of the patch.
    expect(at(tinted, 30, 5)[3]).toBe(0);
  });

  it('roughens the edges of new text like the scan, and leaves its full ink alone', () => {
    const synth = new Float32Array(40 * 12);
    for (let x = 22; x < 38; x++) {
      synth[3 * 40 + x] = 0.5;
      synth[7 * 40 + x] = 1;
    }
    const out = composePatch({ ...base, crop: crop(), synth, rough: 0.2 })!;
    const alphas = (y: number) => Array.from({ length: 16 }, (_, i) => at(out, 22 + i, y)[3]);
    expect(new Set(alphas(3)).size).toBeGreaterThan(8);
    const mean = alphas(3).reduce((sum, v) => sum + v, 0) / 16;
    expect(mean).toBeGreaterThan(128 - 40);
    expect(mean).toBeLessThan(128 + 40);
    expect(new Set(alphas(7))).toEqual(new Set([255]));
  });

  it('leaves an underline under a cleared word', () => {
    // The word of the other tests with a rule under it, across the picture.
    const underlined = picture(40, 12, paper, ink, [
      [5, 3, 10, 6],
      [0, 10, 40, 1],
    ]);
    const out = composePatch({ ...base, crop: underlined, erase: [{ x: 3, y: 1, w: 14, h: 11 }] })!;
    expect(at(out, 9, 5)).toEqual([paper, paper, paper, 255]);
    // The rule is not touched (transparent: the scan shows through).
    expect(at(out, 9, 10)[3]).toBe(0);
    expect(Array.from(rules(darkness(underlined, paper, ink), 40, 12, 0.5, 24)).filter(Boolean)).toHaveLength(
      40,
    );
  });

  it('grains what it fills like the page, the same way every time', () => {
    const noisy = { ...base, noise: 6, crop: crop(), erase: [{ x: 3, y: 1, w: 14, h: 10 }] };
    const [a, b] = [composePatch(noisy)!, composePatch({ ...noisy, crop: crop() })!];
    expect(Array.from(a)).toEqual(Array.from(b));
    const filled = [];
    for (let x = 5; x < 15; x++) filled.push(a[4 * (5 * 40 + x)]);
    expect(new Set(filled).size).toBeGreaterThan(3);
  });
});

describe('encodePng', () => {
  it('writes a PNG that keeps the colour of transparent pixels and that pdf-lib embeds', async () => {
    const rgba = Uint8ClampedArray.from([
      240, 239, 230, 0, 30, 30, 30, 128, 0, 0, 0, 255, 255, 255, 255, 255,
    ]);
    const png = await encodePng(rgba, 2, 2);
    expect(Array.from(png.subarray(0, 8))).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    const length = new DataView(png.buffer).getUint32(33);
    const raw = inflateSync(png.subarray(41, 41 + length));
    expect(Array.from(raw)).toEqual([
      0, 240, 239, 230, 0, 30, 30, 30, 128, 0, 0, 0, 0, 255, 255, 255, 255, 255,
    ]);
    const doc = await PDFDocument.create();
    const image = await doc.embedPng(png);
    expect([image.width, image.height]).toEqual([2, 2]);
  });
});
