import { deflateSync } from 'node:zlib';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { PDFDocument, StandardFonts, type PDFPage } from 'pdf-lib';

/**
 * A "scanned" page for tests: text set with pdf-lib, rendered by PDFium (its own built-in faces, the same on every
 * machine), then blurred, tinted and grained like a scan, and saved as a PDF holding only that picture.
 */
export interface ScannedLine {
  text: string;
  /** Left edge (or right edge with `right`) and baseline, in points from the top left. */
  x: number;
  y: number;
  size: number;
  font?: keyof typeof StandardFonts;
  right?: boolean;
}

export interface ScanOptions {
  /** Page size in points. */
  width?: number;
  height?: number;
  dpi?: number;
  /** Blur of the edges (sigma, pixels) and grain of the paper (sigma, grey levels). */
  blur?: number;
  noise?: number;
  ink?: [number, number, number];
  paper?: [number, number, number];
  /** Degrees the page was turned on the glass (clockwise). */
  turn?: number;
  /** A black-and-white (1-bit) scan: no greys, no grain. */
  bitonal?: boolean;
  /** Uneven light: how much darker the paper is at the right edge than at the left (0–1). */
  shade?: number;
  /** Anything else on the sheet before it is scanned (a photo, a ruled line), drawn with pdf-lib. */
  draw?: (page: PDFPage) => void;
  /** Another way to store the picture (a JPEG encoder, say): the file bytes for RGB pixels. */
  encode?: (rgb: Uint8Array, width: number, height: number) => Promise<{ bytes: Uint8Array; jpeg: boolean }>;
}

function png(rgb: Uint8Array, w: number, h: number): Uint8Array {
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgb.subarray(y * w * 3, (y + 1) * w * 3), y * (w * 3 + 1) + 1);
  const chunk = (type: string, body: Uint8Array) => {
    const out = Buffer.alloc(12 + body.length);
    out.writeUInt32BE(body.length, 0);
    out.write(type, 4, 'latin1');
    out.set(body, 8);
    let crc = 0xffffffff;
    for (const b of out.subarray(4, 8 + body.length)) {
      crc ^= b;
      for (let k = 0; k < 8; k++) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1;
    }
    out.writeUInt32BE((crc ^ 0xffffffff) >>> 0, 8 + body.length);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(w, 0);
  header.writeUInt32BE(h, 4);
  header.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(raw)),
    chunk('IEND', new Uint8Array(0)),
  ]);
}

function blurred(src: Float32Array, w: number, h: number, sigma: number): Float32Array {
  if (!(sigma > 0)) return src;
  const radius = Math.ceil(sigma * 3);
  const kernel = Array.from({ length: 2 * radius + 1 }, (_, i) =>
    Math.exp(-((i - radius) ** 2) / (2 * sigma ** 2)),
  );
  const total = kernel.reduce((s, v) => s + v, 0);
  const pass = (from: Float32Array, step: number, count: number, lines: number, stride: number) => {
    const to = new Float32Array(from.length);
    for (let l = 0; l < lines; l++)
      for (let p = 0; p < count; p++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) {
          const q = Math.min(count - 1, Math.max(0, p + k));
          sum += from[l * stride + q * step] * kernel[k + radius];
        }
        to[l * stride + p * step] = sum / total;
      }
    return to;
  };
  return pass(pass(src, 1, w, h, w), w, h, w, 1);
}

let library: Promise<PDFiumLibrary> | undefined;

export async function scannedPdf(lines: ScannedLine[], options: ScanOptions = {}): Promise<Uint8Array> {
  const { width = 480, height = 300, dpi = 150, blur = 0.8, noise = 3, turn = 0, shade = 0 } = options;
  const ink = options.ink ?? [58, 58, 72];
  const paper = options.paper ?? [239, 236, 228];
  const text = await PDFDocument.create();
  const page = text.addPage([width, height]);
  for (const line of lines) {
    const font = await text.embedFont(StandardFonts[line.font ?? 'TimesRoman']);
    const x = line.right ? line.x - font.widthOfTextAtSize(line.text, line.size) : line.x;
    page.drawText(line.text, { x, y: height - line.y, size: line.size, font });
  }
  options.draw?.(page);
  if (turn) {
    // Turn the whole page about its centre, as a sheet laid askew on the glass.
    const t = (-turn * Math.PI) / 180;
    const [cx, cy] = [width / 2, height / 2];
    const [cos, sin] = [Math.cos(t), Math.sin(t)];
    const content = `q ${cos} ${sin} ${-sin} ${cos} ${cx - cos * cx + sin * cy} ${cy - sin * cx - cos * cy} cm\n`;
    const stream = text.context.register(text.context.flateStream(content));
    const end = text.context.register(text.context.flateStream('\nQ'));
    page.node.wrapContentStreams(stream, end);
  }
  library ??= PDFiumLibrary.init();
  const doc = await (await library).loadDocument(await text.save());
  let w = 0;
  let h = 0;
  let rgb: Uint8Array;
  try {
    const image = await doc.getPage(0).render({ scale: dpi / 72, render: 'bitmap' });
    [w, h] = [image.width, image.height];
    const cover = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++)
      cover[i] =
        1 - (0.299 * image.data[4 * i] + 0.587 * image.data[4 * i + 1] + 0.114 * image.data[4 * i + 2]) / 255;
    const soft = blurred(cover, w, h, blur);
    let seed = 20261113;
    const random = () => {
      seed = (seed + 0x6d2b79f5) >>> 0;
      let t = seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    rgb = new Uint8Array(w * h * 3);
    for (let i = 0; i < w * h; i++) {
      if (options.bitonal) {
        rgb.fill(soft[i] >= 0.5 ? 0 : 255, 3 * i, 3 * i + 3);
        continue;
      }
      const speck = noise
        ? Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * noise
        : 0;
      const light = 1 - (shade * (i % w)) / w;
      for (let c = 0; c < 3; c++)
        rgb[3 * i + c] = Math.max(
          0,
          Math.min(255, Math.round((paper[c] + (ink[c] - paper[c]) * soft[i]) * light + speck)),
        );
    }
  } finally {
    doc.destroy();
  }
  const out = await PDFDocument.create();
  const stored = await options.encode?.(rgb, w, h);
  const picture = stored?.jpeg
    ? await out.embedJpg(stored.bytes)
    : await out.embedPng(stored?.bytes ?? png(rgb, w, h));
  out.addPage([width, height]).drawImage(picture, { x: 0, y: 0, width, height });
  return out.save();
}

export interface Pixels {
  data: Uint8Array;
  width: number;
  height: number;
}

/** The first page of a PDF as PDFium shows it at `dpi`: RGBA pixels, row by row. */
export async function pagePixels(bytes: Uint8Array, dpi = 150): Promise<Pixels> {
  library ??= PDFiumLibrary.init();
  const doc = await (await library).loadDocument(bytes);
  try {
    const image = await doc.getPage(0).render({ scale: dpi / 72, render: 'bitmap' });
    return { data: new Uint8Array(image.data), width: image.width, height: image.height };
  } finally {
    doc.destroy();
  }
}
