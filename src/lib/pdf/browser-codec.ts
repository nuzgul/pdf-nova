/// <reference lib="webworker" />
import type { EncodedImage, ImageCodec } from './compress';

/**
 * ImageCodec backed by createImageBitmap + OffscreenCanvas, available inside
 * the PDF Web Worker. When OffscreenCanvas isn't supported the codec returns
 * null and images are left untouched (structural clean-up still applies).
 */
async function encode(
  bitmap: ImageBitmap,
  maxDimension: number,
  quality: number,
): Promise<EncodedImage | null> {
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), width, height };
}

const supported = () => typeof OffscreenCanvas !== 'undefined' && typeof createImageBitmap !== 'undefined';

export const browserCodec: ImageCodec = {
  async recompressJpeg(jpeg, maxDimension, quality) {
    if (!supported()) return null;
    // The pixels as stored: PDF viewers ignore EXIF orientation, so the image must keep its stored size and turn.
    const bitmap = await createImageBitmap(new Blob([jpeg.slice().buffer], { type: 'image/jpeg' }), {
      imageOrientation: 'none',
    });
    return encode(bitmap, maxDimension, quality);
  },
  async encodeRaw(pixels, width, height, channels, maxDimension, quality) {
    if (!supported()) return null;
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let i = 0, j = 0; i < width * height; i++, j += channels) {
      const o = i * 4;
      if (channels === 3) {
        rgba[o] = pixels[j];
        rgba[o + 1] = pixels[j + 1];
        rgba[o + 2] = pixels[j + 2];
      } else {
        rgba[o] = rgba[o + 1] = rgba[o + 2] = pixels[j];
      }
      rgba[o + 3] = 255;
    }
    const bitmap = await createImageBitmap(new ImageData(rgba, width, height));
    return encode(bitmap, maxDimension, quality);
  },
};
