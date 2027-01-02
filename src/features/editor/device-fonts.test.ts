import { describe, expect, it, vi } from 'vitest';
import { validateUploadedFont } from '@/lib/pdf/font-validation';
import {
  deviceFontsSupported,
  faceFromCollection,
  loadDeviceFonts,
  pickDeviceFaces,
  type LocalFont,
} from './device-fonts';

/** A minimal SFNT: an OS/2 table with `fsType` and one other table. */
function sfnt(fsType: number): Uint8Array {
  const tables: [string, Uint8Array][] = [
    ['OS/2', new Uint8Array(12)],
    ['glyf', new Uint8Array([1, 2, 3, 4, 5])],
  ];
  new DataView(tables[0][1].buffer).setUint16(8, fsType);
  const head = 12 + 16 * tables.length;
  const out = new Uint8Array(head + tables.reduce((s, [, t]) => s + ((t.length + 3) & ~3), 0));
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x00010000);
  v.setUint16(4, tables.length);
  let pos = head;
  tables.forEach(([tag, data], i) => {
    for (let c = 0; c < 4; c++) out[12 + 16 * i + c] = tag.charCodeAt(c);
    v.setUint32(12 + 16 * i + 8, pos);
    v.setUint32(12 + 16 * i + 12, data.length);
    out.set(data, pos);
    pos += (data.length + 3) & ~3;
  });
  return out;
}

/** A .ttc of whole fonts placed one after another: each directory's offsets made absolute. */
function collection(fonts: Uint8Array[]): Uint8Array {
  const header = 12 + 4 * fonts.length;
  const out = new Uint8Array(header + fonts.reduce((s, f) => s + f.length, 0));
  const v = new DataView(out.buffer);
  v.setUint32(0, 0x74746366);
  v.setUint32(4, 0x00010000);
  v.setUint32(8, fonts.length);
  let at = header;
  fonts.forEach((f, i) => {
    v.setUint32(12 + 4 * i, at);
    out.set(f, at);
    const count = new DataView(f.buffer).getUint16(4);
    for (let t = 0; t < count; t++) v.setUint32(at + 12 + 16 * t + 8, v.getUint32(at + 12 + 16 * t + 8) + at);
    at += f.length;
  });
  return out;
}

const local = (postscriptName: string, bytes: Uint8Array = sfnt(0)): LocalFont => ({
  postscriptName,
  blob: async () => new Blob([bytes.slice().buffer]),
});
const doc = (display: string, weight = 400, italic = false) => ({ display, weight, italic });
/** addDeviceFont without a browser: the same validation, then a face record. */
const add = vi.fn(async (bytes: Uint8Array, face: { name: string; weight: number; italic: boolean }) => {
  const { subset } = validateUploadedFont(bytes);
  return { id: face.name, bytes, subset, bold: face.weight >= 600, device: true, ...face };
});

const INSTALLED = [
  'ArialMT',
  'Arial-BoldMT',
  'Arial-ItalicMT',
  'Arial-Black',
  'ArialNarrow',
  'Calibri',
  'Calibri-Light',
  'TimesNewRomanPSMT',
].map((n) => local(n));

describe('pickDeviceFaces', () => {
  const names = (wanted: ReturnType<typeof doc>[]) =>
    pickDeviceFaces(wanted, INSTALLED).map((f) => f.postscriptName);

  it('the face of each document font: same family, slant and width, nearest weight', () => {
    expect(names([doc('Arial'), doc('Arial Bold', 700)])).toEqual(['ArialMT', 'Arial-BoldMT']);
    expect(names([doc('Calibri Light', 300), doc('Calibri')])).toEqual(['Calibri-Light', 'Calibri']);
    expect(names([doc('Arial Narrow')])).toEqual(['ArialNarrow']);
    expect(names([doc('Times New Roman')])).toEqual(['TimesNewRomanPSMT']);
  });

  it('nothing for a family not installed, a missing slant or a weight too far', () => {
    expect(names([doc('Verdana'), doc('F1'), doc('Arial Bold Italic', 700, true)])).toEqual([]);
    // Arial Black (900) is not Arial Bold's stand-in when Arial Bold is missing.
    expect(
      pickDeviceFaces([doc('Arial Bold', 700)], [local('Arial-Black')]).map((f) => f.postscriptName),
    ).toEqual([]);
  });
});

describe('faceFromCollection', () => {
  it('cuts one face out of a .ttc as a font of its own', () => {
    const [a, b] = [sfnt(0), sfnt(0x0002)];
    const ttc = collection([a, b]);
    expect(faceFromCollection(ttc, 0)).toEqual(a);
    expect(faceFromCollection(ttc, 1)).toEqual(b);
    expect(() => faceFromCollection(ttc, 2)).toThrow();
    expect(() => faceFromCollection(ttc.subarray(0, 40), 1)).toThrow();
  });
});

describe('loadDeviceFonts', () => {
  it('is not offered where the browser has no Local Font Access API', () => {
    expect(deviceFontsSupported()).toBe(false);
  });

  it('reports a refused permission (or a blocked API) and reads nothing', async () => {
    const query = vi.fn(async (): Promise<LocalFont[]> => {
      throw new DOMException('Permission denied', 'NotAllowedError');
    });
    expect(await loadDeviceFonts([doc('Arial')], query, add)).toEqual({ state: 'denied' });
    expect(add).not.toHaveBeenCalled();
  });

  it('says so when none of the document’s fonts is installed', async () => {
    expect(await loadDeviceFonts([doc('Verdana')], async () => INSTALLED, add)).toEqual({ state: 'none' });
  });

  it('refuses a face whose licence forbids embedding, and says why', async () => {
    const result = await loadDeviceFonts([doc('Arial')], async () => [local('ArialMT', sfnt(0x0002))], add);
    expect(result).toEqual({
      state: 'found',
      faces: [],
      refused: [{ name: 'Arial', reason: expect.stringMatching(/prohibits outline embedding/) }],
    });
  });

  it('adds the accepted faces, validated like an upload, and only those of the document', async () => {
    add.mockClear();
    const result = await loadDeviceFonts([doc('Arial'), doc('Arial Bold', 700)], async () => INSTALLED, add);
    expect(result.state === 'found' && result.faces.map((f) => [f.name, f.weight, f.device])).toEqual([
      ['Arial', 400, true],
      ['Arial Bold', 700, true],
    ]);
    expect(add).toHaveBeenCalledTimes(2);
    // Asked again: the faces already added are not read twice.
    await loadDeviceFonts([doc('Arial')], async () => INSTALLED, add);
    expect(add).toHaveBeenCalledTimes(2);
  });

  it('refuses a collection face that is not in its file, and one too large to embed', async () => {
    const ttc = collection([sfnt(0)]);
    const big = new Uint8Array(6 * 1024 * 1024);
    new DataView(big.buffer).setUint32(0, 0x00010000);
    const result = await loadDeviceFonts(
      [doc('Cambria'), doc('Georgia')],
      async () => [local('Cambria', ttc), local('Georgia', big)],
      add,
    );
    expect(result.state === 'found' && result.refused).toEqual([
      { name: 'Cambria', reason: expect.stringMatching(/not found in its font collection/) },
      { name: 'Georgia', reason: expect.stringMatching(/larger than 5 MB/) },
    ]);
  });
});
