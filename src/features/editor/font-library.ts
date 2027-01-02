import type { Font } from '@pdf-lib/fontkit';
import type { EmbeddedFont, FontFamily } from '@/lib/pdf/editor-model';
import { withBasePath } from '@/config/base-path';
import en from '@/i18n/messages/en/workspaces/editor';

type FontCategory = 'document' | 'sans' | 'serif' | 'mono' | 'arabic' | 'display' | 'script';
/** Coverage verified by scripts/fonts/build-library.py (public/fonts/library/manifest.json). */
export type FontScript = 'latin' | 'latin-ext' | 'arabic';

export interface LibraryFamily {
  name: string;
  /** 'document': metric-compatible stand-ins for common office fonts. */
  category: FontCategory;
  /** Real static faces only; nothing is synthesised. */
  weights: readonly number[];
  italicWeights: readonly number[];
  scripts: readonly FontScript[];
  /** Proprietary families with the same advance widths: replacing text keeps line breaks and layout. */
  compatibleWith: readonly string[];
  /** Proprietary families this one only resembles: always a disclosed fallback. */
  similarTo: readonly string[];
  license: 'OFL-1.1';
  /** Committed Fontsource 'latin' files (`<id>-latin-<weight>-<style>.woff`), kept for Reserved Font Names. */
  fontsourceLatin?: true;
}

const W4 = [400, 500, 600, 700];
const W5 = [300, 400, 500, 600, 700];
const W6 = [300, 400, 500, 600, 700, 800];
const RI = [400, 700];
const LATIN: FontScript[] = ['latin', 'latin-ext'];
const family = (
  name: string,
  category: FontCategory,
  weights: readonly number[],
  italicWeights: readonly number[],
  extra: Partial<LibraryFamily> = {},
): LibraryFamily => ({
  name,
  category,
  weights,
  italicWeights,
  scripts: LATIN,
  compatibleWith: [],
  similarTo: [],
  license: 'OFL-1.1',
  ...extra,
});
const fontsource = { scripts: ['latin'] as FontScript[], fontsourceLatin: true as const };

/**
 * The PDF NOVA font library: every family is SIL OFL 1.1, served from public/fonts/library and fetched one
 * face at a time on demand (never at startup). A family whose compact name starts with another family's
 * compact name is listed first (Roboto Mono before Roboto) so prefix matching picks the longer name.
 */
export const FONT_REGISTRY: readonly LibraryFamily[] = [
  family('Arimo', 'document', W4, W4, {
    compatibleWith: ['Arial', 'Helvetica', 'Liberation Sans', 'Nimbus Sans'],
    similarTo: ['Helvetica Neue'],
  }),
  family('Tinos', 'document', RI, RI, {
    compatibleWith: ['Times New Roman', 'Times', 'Liberation Serif', 'Nimbus Roman'],
  }),
  family('Cousine', 'document', RI, RI, {
    compatibleWith: ['Courier New', 'Courier', 'Liberation Mono', 'Nimbus Mono'],
  }),
  family('Carlito', 'document', RI, RI, { ...fontsource, compatibleWith: ['Calibri'] }),
  family('Caladea', 'document', RI, RI, { compatibleWith: ['Cambria'] }),
  family('Gelasio', 'document', W4, W4, { compatibleWith: ['Georgia'] }),
  family('Roboto Mono', 'mono', W5, W5),
  family('Source Code Pro', 'mono', W5, W5, { similarTo: ['Consolas'] }),
  family('Noto Sans Mono', 'mono', W6, [], { similarTo: ['Lucida Console', 'Menlo', 'DejaVu Sans Mono'] }),
  family('Noto Sans Arabic', 'arabic', W6, [], {
    scripts: ['latin', 'arabic'],
    similarTo: ['Arial', 'Tahoma', 'Segoe UI', 'Dubai'],
  }),
  family('Noto Naskh Arabic', 'arabic', W4, [], {
    scripts: ['latin', 'arabic'],
    similarTo: [
      'Times New Roman',
      'Traditional Arabic',
      'Simplified Arabic',
      'Arabic Typesetting',
      'Sakkal Majalla',
    ],
  }),
  family('Inter', 'sans', W6, W6, { similarTo: ['SF Pro', 'SF Pro Text', 'SF Pro Display'] }),
  family('Roboto', 'sans', W6, W6),
  family('Open Sans', 'sans', W6, W6, { similarTo: ['Segoe UI'] }),
  family('Lato', 'sans', RI, RI, fontsource),
  family('Montserrat', 'sans', W6, W6, { similarTo: ['Gotham'] }),
  family('Poppins', 'sans', W6, W6, { similarTo: ['Futura', 'Avenir', 'Century Gothic'] }),
  family('Nunito', 'sans', W6, W6, { similarTo: ['Arial Rounded MT Bold', 'VAG Rounded'] }),
  family('Source Sans 3', 'sans', W5, W5, { similarTo: ['Trebuchet MS', 'Myriad Pro'] }),
  family('Noto Sans', 'sans', W6, W6, { similarTo: ['Verdana', 'Tahoma', 'DejaVu Sans', 'Lucida Grande'] }),
  family('Work Sans', 'sans', W6, W6),
  family('Noto Serif', 'serif', W6, W6),
  family('Source Serif 4', 'serif', [300, 400, 600, 700], [300, 400, 600, 700]),
  family('Merriweather', 'serif', RI, RI, fontsource),
  family('Libre Baskerville', 'serif', RI, RI, {
    ...fontsource,
    similarTo: ['Baskerville', 'Baskerville Old Face', 'New Baskerville'],
  }),
  family('Lora', 'serif', W4, W4, { similarTo: ['Palatino Linotype', 'Book Antiqua', 'Palatino'] }),
  family('Playfair Display', 'display', RI, RI, { similarTo: ['Didot', 'Bodoni MT', 'Bodoni 72'] }),
  family('Caveat', 'script', W4, [], { similarTo: ['Segoe Print', 'Bradley Hand'] }),
  family('Dancing Script', 'script', RI, [], { ...fontsource, similarTo: ['Brush Script MT'] }),
  family('Pacifico', 'script', [400], []),
];

/** CSS font stacks whose metrics match the PDF standard fonts. */
export const CSS_FONT: Record<FontFamily, string> = {
  Helvetica: 'Helvetica, Arial, "Liberation Sans", sans-serif',
  Times: '"Times New Roman", Times, "Liberation Serif", serif',
  Courier: '"Courier New", Courier, "Liberation Mono", monospace',
};

export const FONT_LIBRARY = FONT_REGISTRY.map((f) => f.name);
export const FONT_ALIASES: Record<string, string> = Object.fromEntries(
  FONT_REGISTRY.filter((f) => f.compatibleWith.length).map((f) => [
    f.name,
    `${f.compatibleWith[0]}-compatible`,
  ]),
);

/**
 * The face the browser would pick (CSS Fonts 4 font-weight matching): 400–500 look up to 500, then down,
 * then up; below 400 look down, then up; above 500 look up, then down.
 */
export function closestWeight(available: readonly number[], desired: number): number {
  if (!available.length) throw new Error(en.fontErrors.noWeights);
  if (available.includes(desired)) return desired;
  const up = available.filter((w) => w > desired).sort((a, b) => a - b);
  const down = available.filter((w) => w < desired).sort((a, b) => b - a);
  if (desired >= 400 && desired <= 500) return up.find((w) => w <= 500) ?? down[0] ?? up[0];
  return desired < 400 ? (down[0] ?? up[0]) : (up[0] ?? down[0]);
}

/** Public path of one library face. */
export function libraryFontUrl(f: LibraryFamily, weight: number, italic: boolean) {
  const id = f.name.toLowerCase().replaceAll(' ', '-');
  return withBasePath(
    `/fonts/library/${id}/${id}-${f.fontsourceLatin ? 'latin-' : ''}${weight}-${italic ? 'italic' : 'normal'}.woff`,
  );
}

const parsed = new Map<string, Font>();
const uploadedFaces = new Map<string, FontFace>();
const uploads: EmbeddedFont[] = [];
if (typeof window !== 'undefined')
  window.addEventListener('pdf-nova-document-closed', () => {
    for (const [id, face] of uploadedFaces) {
      parsed.delete(id);
      document.fonts.delete(face);
    }
    uploadedFaces.clear();
    uploads.length = 0;
  });
/** Fonts uploaded in this session (until the document is closed), for the font resolver. */
export function uploadedFonts(): readonly EmbeddedFont[] {
  return uploads;
}
const loaded = new Map<string, Promise<EmbeddedFont & { weight: number }>>();
export function fontMetrics(id: string) {
  return parsed.get(id);
}
export function fontCss(font?: EmbeddedFont) {
  return font ? `"NovaFont-${font.id}"` : undefined;
}
async function prepare<T extends EmbeddedFont>(asset: T, weight = asset.bold ? 700 : 400): Promise<T> {
  const { default: fontkit } = await import('@pdf-lib/fontkit');
  const font = fontkit.create(asset.bytes);
  if (!('layout' in font)) throw new Error(en.fontErrors.collections);
  const face = new FontFace(`NovaFont-${asset.id}`, asset.bytes.slice().buffer, {
    weight: String(weight),
    style: asset.italic ? 'italic' : 'normal',
  });
  await face.load();
  document.fonts.add(face);
  parsed.set(asset.id, font);
  if (!asset.library) uploadedFaces.set(asset.id, face);
  return asset;
}
/**
 * Load one library face (memoised per face). `weight` is a CSS weight (the closest real face is used, see
 * closestWeight) or the older bold flag; `bold: true` refuses families without a face of 600 or more, so a
 * regular face is never passed off as bold. The result's `weight` is the face actually loaded.
 */
export async function libraryFont(
  name: string,
  weight: number | boolean = 400,
  italic = false,
): Promise<EmbeddedFont & { weight: number }> {
  const entry = FONT_REGISTRY.find((f) => f.name === name);
  if (!entry) throw new Error(en.fontErrors.unknownFont);
  const desired = typeof weight === 'number' ? weight : weight ? 700 : 400;
  if (!Number.isFinite(desired) || desired < 1 || desired > 1000)
    throw new Error(en.fontErrors.invalidWeight);
  const available = italic ? entry.italicWeights : entry.weights;
  if (!available.length || (weight === true && Math.max(...available) < 600))
    throw new Error(en.fontErrors.noStyle);
  const w = closestWeight(available, desired);
  const id = `${name.toLowerCase().replaceAll(' ', '-')}-${w}-${italic ? 'italic' : 'normal'}`;
  if (!loaded.has(id))
    loaded.set(
      id,
      (async () => {
        const response = await fetch(libraryFontUrl(entry, w, italic));
        if (!response.ok) throw new Error(en.fontErrors.loadFailed);
        return prepare(
          {
            id,
            name,
            bytes: new Uint8Array(await response.arrayBuffer()),
            bold: w >= 600,
            italic,
            subset: true,
            library: true,
            weight: w,
          },
          w,
        );
      })().catch((e) => {
        loaded.delete(id);
        throw e;
      }),
    );
  return loaded.get(id)!;
}
/** Structure and embedding permissions checked in a worker (font.worker.ts), for uploaded and device fonts alike. */
function validateFont(bytes: Uint8Array) {
  return new Promise<{
    name: string;
    subset: boolean;
    bold: boolean;
    italic: boolean;
    weight?: number;
    /** The font program, when the worker had to make one (WOFF2). */
    bytes?: Uint8Array;
  }>((resolve, reject) => {
    const worker = new Worker(new URL('./font.worker.ts', import.meta.url));
    const timeout = setTimeout(() => {
      worker.terminate();
      reject(new Error(en.fontErrors.timeout));
    }, 10000);
    worker.onmessage = (e) => {
      clearTimeout(timeout);
      worker.terminate();
      if (e.data.error) reject(new Error(e.data.error));
      else resolve(e.data);
    };
    worker.onerror = () => {
      clearTimeout(timeout);
      worker.terminate();
      reject(new Error(en.fontErrors.notValidated));
    };
    worker.postMessage(bytes);
  });
}
export async function uploadFont(file: File): Promise<EmbeddedFont> {
  if (uploadedFaces.size >= 10) throw new Error(en.fontErrors.tooMany);
  if (!/\.(ttf|otf|woff2?)$/i.test(file.name) || file.size > 5 * 1024 * 1024)
    throw new Error(en.fontErrors.badFile);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const metadata = await validateFont(bytes);
  const font = await prepare(
    {
      id: crypto.randomUUID(),
      bytes: metadata.bytes ?? bytes,
      name: metadata.name,
      subset: metadata.subset,
      bold: metadata.bold,
      italic: metadata.italic,
      weight: metadata.weight,
    },
    metadata.weight,
  );
  uploads.push(font);
  return font;
}
/**
 * A face installed on this device (device-fonts.ts), validated exactly like an upload, then offered to the
 * resolver with the uploads until the document is closed. `name` is the face's name for people ("Arial Bold").
 */
export async function addDeviceFont(
  bytes: Uint8Array,
  face: { name: string; weight: number; italic: boolean },
): Promise<EmbeddedFont> {
  const metadata = await validateFont(bytes);
  const weight = metadata.weight ?? face.weight;
  const font = await prepare(
    {
      id: crypto.randomUUID(),
      bytes,
      name: face.name,
      subset: metadata.subset,
      bold: weight >= 600,
      italic: face.italic,
      weight,
      device: true,
    },
    weight,
  );
  uploads.push(font);
  return font;
}
