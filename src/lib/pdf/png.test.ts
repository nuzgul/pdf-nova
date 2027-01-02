import { createCanvas, loadImage } from '@napi-rs/canvas';
import { describe, expect, it } from 'vitest';
import { encodePng } from './png';

/** Decode with a real PNG decoder (skia) and return RGBA. */
async function decode(png: Uint8Array) {
  const image = await loadImage(Buffer.from(png));
  const canvas = createCanvas(image.width, image.height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0);
  return {
    width: image.width,
    height: image.height,
    data: ctx.getImageData(0, 0, image.width, image.height).data,
  };
}

describe('encodePng', () => {
  it('writes RGB pixels that a PNG decoder reads back exactly', async () => {
    // 3×2, every channel different so a wrong filter or channel order shows.
    const pixels = new Uint8Array([
      255,
      0,
      0,
      0,
      255,
      0,
      0,
      0,
      255, //
      10,
      20,
      30,
      200,
      210,
      220,
      1,
      2,
      3,
    ]);
    const out = await decode(await encodePng(3, 2, 'rgb', pixels));
    expect([out.width, out.height]).toEqual([3, 2]);
    const rgba = [];
    for (let i = 0; i < pixels.length; i += 3) rgba.push(pixels[i], pixels[i + 1], pixels[i + 2], 255);
    expect(Array.from(out.data)).toEqual(rgba);
  });

  it('keeps alpha values exactly, including half transparent pixels', async () => {
    const pixels = new Uint8Array([255, 0, 0, 255, 0, 0, 255, 128, 0, 255, 0, 0, 9, 9, 9, 7]);
    const out = await decode(await encodePng(2, 2, 'rgba', pixels));
    const alpha = Array.from(out.data).filter((_, i) => i % 4 === 3);
    expect(alpha).toEqual([255, 128, 0, 7]);
    expect(Array.from(out.data.slice(0, 4))).toEqual([255, 0, 0, 255]);
    // Half-transparent pixel: colour is right up to the rounding of the decoder's alpha handling.
    expect(out.data[4]).toBeLessThanOrEqual(2);
    expect(Math.abs(out.data[6] - 255)).toBeLessThanOrEqual(2);
  });

  it('writes 1-bit images with 1 as white and rows padded to whole bytes', async () => {
    // 10 px wide: two bytes per row. Row 0 = 1010101010, row 1 = all black.
    const bits = new Uint8Array([0b10101010, 0b10000000, 0b00000000, 0b00000000]);
    const out = await decode(await encodePng(10, 2, 'gray1', bits));
    const white = (x: number, y: number) => out.data[(y * 10 + x) * 4] === 255;
    expect([...Array(10).keys()].map((x) => white(x, 0))).toEqual([
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
      true,
      false,
    ]);
    expect([...Array(10).keys()].every((x) => !white(x, 1))).toBe(true);
  });

  it('pads missing data with white instead of failing', async () => {
    const out = await decode(await encodePng(2, 2, 'rgb', new Uint8Array([0, 0, 0, 0, 0, 0])));
    expect(Array.from(out.data.slice(8, 12))).toEqual([255, 255, 255, 255]);
  });

  it('compresses flat areas well', async () => {
    const png = await encodePng(400, 400, 'rgb', new Uint8Array(400 * 400 * 3).fill(200));
    expect(png.length).toBeLessThan(5000);
  });
});
