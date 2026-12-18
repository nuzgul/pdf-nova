/**
 * Image preparation for Image → PDF. pdf-lib can embed JPEG and PNG only, and
 * does not apply EXIF orientation, so:
 *  - JPEG with orientation 1 (or none) → embedded as-is (lossless)
 *  - JPEG with another orientation → rotated via canvas and re-encoded
 *  - PNG → embedded as-is
 *  - WebP / GIF / BMP → converted to PNG via canvas
 */

/** Read the EXIF orientation (1–8) from JPEG bytes; 1 when absent. Pure — unit tested. */
export function jpegOrientation(bytes: Uint8Array): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return 1;
  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    const size = view.getUint16(offset + 2);
    if (marker === 0xffe1 && offset + 10 <= view.byteLength && view.getUint32(offset + 4) === 0x45786966) {
      const tiff = offset + 10;
      const little = view.getUint16(tiff) === 0x4949;
      const ifd = tiff + view.getUint32(tiff + 4, little);
      if (ifd + 2 > view.byteLength) return 1;
      const entries = view.getUint16(ifd, little);
      for (let i = 0; i < entries; i++) {
        const entry = ifd + 2 + i * 12;
        if (entry + 10 > view.byteLength) return 1;
        if (view.getUint16(entry, little) === 0x0112) {
          const value = view.getUint16(entry + 8, little);
          return value >= 1 && value <= 8 ? value : 1;
        }
      }
      return 1;
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break; // start of scan: no more metadata
    offset += 2 + size;
  }
  return 1;
}

export interface PreparedImage {
  bytes: Uint8Array;
  type: 'image/jpeg' | 'image/png';
}

async function viaCanvas(file: Blob, type: 'image/jpeg' | 'image/png'): Promise<PreparedImage> {
  // createImageBitmap applies EXIF orientation ("from-image") by default.
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const canvas = document.createElement('canvas');
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas not supported');
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.92));
  canvas.width = canvas.height = 0;
  if (!blob) throw new Error('Could not encode image');
  return { bytes: new Uint8Array(await blob.arrayBuffer()), type };
}

/** Prepare an image file for embedding in a PDF (browser only). */
export async function prepareImage(file: File): Promise<PreparedImage> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (isJpeg)
    return jpegOrientation(bytes) === 1 ? { bytes, type: 'image/jpeg' } : viaCanvas(file, 'image/jpeg');
  if (isPng) return { bytes, type: 'image/png' };
  return viaCanvas(file, 'image/png');
}
