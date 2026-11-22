/**
 * Fonts installed on this device as the stand-in for letters a PDF's embedded subset lacks: the real Arial instead
 * of its look-alike Arimo. Uses the Local Font Access API (`window.queryLocalFonts()`, Chromium desktop; the browser
 * asks the user's permission). Nothing is requested before the user asks; only the faces of the families the open
 * document uses are read, on this device, and each goes through the same validation as an uploaded font
 * (font-library.ts addDeviceFont): a face whose licence forbids embedding is refused. Accepted faces join the
 * uploads the resolver already prefers over library look-alikes, until the document is closed; saving embeds
 * only the glyphs used.
 */
import en from '@/i18n/messages/en/workspaces/editor';
import type { EmbeddedFont } from '@/lib/pdf/editor-model';
import { MAX_FONT_BYTES } from '@/lib/pdf/font-validation';
import { parseFontName } from '@/lib/pdf/font-names';
import { addDeviceFont } from './font-library';

/** The part of the API's FontData this file reads. */
export interface LocalFont {
  postscriptName: string;
  blob(): Promise<Blob>;
}
type QueryLocalFonts = () => Promise<readonly LocalFont[]>;

export type DeviceFontsResult =
  | { state: 'denied' }
  /** None of the document's font families is installed. */
  | { state: 'none' }
  | { state: 'found'; faces: EmbeddedFont[]; refused: { name: string; reason: string }[] };

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const TTCF = 0x74746366;

export function deviceFontsSupported(): boolean {
  return typeof window !== 'undefined' && 'queryLocalFonts' in window;
}

/**
 * The installed faces standing for the document's fonts: per font, the face of the same family, slant and width
 * at the nearest weight (at most 100 away, never bold for regular or the reverse). Names are parsed from the
 * PostScript name, which the system never translates.
 */
export function pickDeviceFaces(
  documentFonts: readonly { display: string; weight: number; italic: boolean }[],
  local: readonly LocalFont[],
): LocalFont[] {
  const parsed = local.map((f) => ({ f, p: parseFontName(f.postscriptName) }));
  const picked = new Set<LocalFont>();
  for (const font of documentFonts) {
    const want = parseFontName(font.display);
    if (!want.family) continue;
    let best: (typeof parsed)[number] | undefined;
    for (const c of parsed) {
      const d = Math.abs(c.p.weight - font.weight);
      if (
        compact(c.p.family) === compact(want.family) &&
        c.p.italic === font.italic &&
        c.p.stretch === want.stretch &&
        d <= 100 &&
        c.p.weight >= 600 === font.weight >= 600 &&
        (!best || d < Math.abs(best.p.weight - font.weight))
      )
        best = c;
    }
    if (best) picked.add(best.f);
  }
  return [...picked];
}

/**
 * One face of a TrueType collection (.ttc, e.g. Cambria on Windows, whose `blob()` is the whole collection) as a
 * font file of its own: its table directory and tables, copied. Tables are unchanged, so their checksums hold.
 */
export function faceFromCollection(bytes: Uint8Array, index: number): Uint8Array {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const invalid = () => new Error(en.fontErrors.tableDirectory);
  if (
    bytes.length < 16 ||
    v.getUint32(0) !== TTCF ||
    index >= v.getUint32(8) ||
    16 + 4 * index > bytes.length
  )
    throw invalid();
  const at = v.getUint32(12 + 4 * index);
  if (at + 12 > bytes.length) throw invalid();
  const count = v.getUint16(at + 4);
  const head = 12 + 16 * count;
  if (!count || at + head > bytes.length) throw invalid();
  const tables = Array.from({ length: count }, (_, i) => ({
    offset: v.getUint32(at + 12 + 16 * i + 8),
    length: v.getUint32(at + 12 + 16 * i + 12),
  }));
  let size = head;
  for (const t of tables) {
    if (t.offset > bytes.length || t.length > bytes.length - t.offset) throw invalid();
    size += (t.length + 3) & ~3;
  }
  if (size > MAX_FONT_BYTES) throw new Error(en.fontErrors.deviceTooBig);
  const out = new Uint8Array(size);
  const o = new DataView(out.buffer);
  out.set(bytes.subarray(at, at + head));
  let pos = head;
  tables.forEach((t, i) => {
    out.set(bytes.subarray(t.offset, t.offset + t.length), pos);
    o.setUint32(12 + 16 * i + 8, pos);
    pos += (t.length + 3) & ~3;
  });
  return out;
}

/** The face's own font program: itself, or its face cut out of a collection. */
async function fontProgram(bytes: Uint8Array, postscriptName: string): Promise<Uint8Array> {
  if (bytes.length < 4 || new DataView(bytes.buffer, bytes.byteOffset).getUint32(0) !== TTCF) {
    if (bytes.length > MAX_FONT_BYTES) throw new Error(en.fontErrors.deviceTooBig);
    return bytes;
  }
  const { default: fontkit } = await import('@pdf-lib/fontkit');
  let index = -1;
  try {
    const collection = fontkit.create(bytes) as unknown as { fonts: { postscriptName: string }[] };
    index = collection.fonts.findIndex((f) => f.postscriptName === postscriptName);
  } catch {
    /* An unreadable collection: refused below. */
  }
  if (index < 0) throw new Error(en.fontErrors.deviceCollection);
  return faceFromCollection(bytes, index);
}

let result: DeviceFontsResult | undefined;
if (typeof window !== 'undefined')
  // The faces themselves leave with the uploads (font-library.ts).
  window.addEventListener('pdf-nova-document-closed', () => (result = undefined));

/** The last outcome in this document session (the dialog shows it again when reopened). */
export function deviceFontsResult(): DeviceFontsResult | undefined {
  return result;
}

/**
 * Read the installed faces of the document's font families. Call it from the user's click: the API needs that
 * gesture for its permission prompt, so it is the first thing this does. Faces already added are not read again.
 */
export async function loadDeviceFonts(
  documentFonts: readonly { display: string; weight: number; italic: boolean }[],
  query: QueryLocalFonts = () =>
    (window as unknown as { queryLocalFonts: QueryLocalFonts }).queryLocalFonts(),
  add: typeof addDeviceFont = addDeviceFont,
): Promise<DeviceFontsResult> {
  let local: readonly LocalFont[];
  try {
    local = await query();
  } catch {
    // NotAllowedError (permission refused) or SecurityError (no gesture, or blocked by a Permissions-Policy).
    return (result = { state: 'denied' });
  }
  const picked = pickDeviceFaces(documentFonts, local);
  if (!picked.length) return (result = { state: 'none' });
  const faces = result?.state === 'found' ? [...result.faces] : [];
  const refused: { name: string; reason: string }[] = [];
  for (const f of picked) {
    const p = parseFontName(f.postscriptName);
    if (faces.some((face) => face.name === p.display)) continue;
    try {
      const bytes = await fontProgram(new Uint8Array(await (await f.blob()).arrayBuffer()), f.postscriptName);
      faces.push(await add(bytes, { name: p.display, weight: p.weight, italic: p.italic }));
    } catch (e) {
      refused.push({ name: p.display, reason: (e as Error).message });
    }
  }
  return (result = { state: 'found', faces, refused });
}
