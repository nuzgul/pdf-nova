import { describe, expect, it } from 'vitest';
import { jpegOrientation } from './images';

/** Minimal JPEG: SOI + APP1(Exif, one IFD entry for Orientation) + SOS. */
function jpegWithOrientation(value: number, littleEndian = false): Uint8Array {
  const tiff = littleEndian
    ? [
        0x49,
        0x49,
        0x2a,
        0x00,
        0x08,
        0x00,
        0x00,
        0x00,
        0x01,
        0x00,
        0x12,
        0x01,
        0x03,
        0x00,
        0x01,
        0x00,
        0x00,
        0x00,
        value,
        0x00,
        0x00,
        0x00,
        0,
        0,
        0,
        0,
      ]
    : [
        0x4d,
        0x4d,
        0x00,
        0x2a,
        0x00,
        0x00,
        0x00,
        0x08,
        0x00,
        0x01,
        0x01,
        0x12,
        0x00,
        0x03,
        0x00,
        0x00,
        0x00,
        0x01,
        0x00,
        value,
        0x00,
        0x00,
        0,
        0,
        0,
        0,
      ];
  const exif = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00, ...tiff];
  const len = exif.length + 2;
  return Uint8Array.from([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 0xff, ...exif, 0xff, 0xda, 0x00, 0x02]);
}

describe('jpegOrientation', () => {
  it('reads big- and little-endian orientation tags', () => {
    expect(jpegOrientation(jpegWithOrientation(6))).toBe(6);
    expect(jpegOrientation(jpegWithOrientation(3, true))).toBe(3);
  });

  it('defaults to 1 when there is no EXIF or data is not a JPEG', () => {
    expect(jpegOrientation(Uint8Array.from([0xff, 0xd8, 0xff, 0xda, 0x00, 0x02]))).toBe(1);
    expect(jpegOrientation(Uint8Array.from([0x89, 0x50, 0x4e, 0x47]))).toBe(1);
    expect(jpegOrientation(new Uint8Array())).toBe(1);
  });
});
