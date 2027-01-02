/**
 * Minimal PNG writer for extracted images. Pure — unit tested and reopened by a real PNG decoder in the tests.
 *
 * It writes the pixels exactly as given (no premultiplied-alpha rounding like a canvas would add), as
 * 1-bit grey, 8-bit RGB or 8-bit RGBA. Rows use the "Sub" filter, which compresses pictures and flat
 * graphics better than no filter and costs one pass over the data.
 */
export type PngKind = 'gray1' | 'rgb' | 'rgba';

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(parts: Uint8Array[]): number {
  let c = 0xffffffff;
  for (const part of parts)
    for (let i = 0; i < part.length; i++) c = CRC_TABLE[(c ^ part[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  const name = new TextEncoder().encode(type);
  out.set(name, 4);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32([name, data]));
  return out;
}

/** zlib stream; the browser's own compressor when there is one (off the main thread), fflate otherwise. */
async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream !== 'undefined') {
    const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  const { zlibSync } = await import('fflate');
  return zlibSync(bytes);
}

const CHANNELS = { gray1: 1, rgb: 3, rgba: 4 } as const;

/**
 * Encode pixels as PNG. `data` holds rows top to bottom: 1-bit rows are packed (MSB first, padded to a whole
 * byte, 1 = white), RGB and RGBA rows are 3 or 4 bytes per pixel. Short data is padded with white.
 */
export async function encodePng(
  width: number,
  height: number,
  kind: PngKind,
  data: Uint8Array | Uint8ClampedArray,
): Promise<Uint8Array> {
  const bits = kind === 'gray1' ? 1 : 8;
  const bytesPerPixel = kind === 'gray1' ? 1 : CHANNELS[kind];
  const rowBytes = kind === 'gray1' ? (width + 7) >> 3 : width * bytesPerPixel;
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y++) {
    const from = y * rowBytes;
    const to = y * (rowBytes + 1);
    if (kind === 'gray1') {
      raw[to] = 0; // no filter
      for (let i = 0; i < rowBytes; i++) raw[to + 1 + i] = from + i < data.length ? data[from + i] : 0xff;
    } else {
      raw[to] = 1; // Sub: each byte minus the same channel of the pixel to its left
      for (let i = 0; i < rowBytes; i++) {
        const value = from + i < data.length ? data[from + i] : 0xff;
        const left =
          i >= bytesPerPixel && from + i - bytesPerPixel < data.length ? data[from + i - bytesPerPixel] : 0;
        raw[to + 1 + i] = (value - left) & 0xff;
      }
    }
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = bits;
  header[9] = kind === 'gray1' ? 0 : kind === 'rgb' ? 2 : 6;
  const parts = [
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', await deflate(raw)),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}
