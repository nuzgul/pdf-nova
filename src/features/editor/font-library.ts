import type { Font } from '@pdf-lib/fontkit';
import type { EmbeddedFont } from '@/lib/pdf/editor-model';
import { withBasePath } from '@/config/base-path';

export const FONT_LIBRARY = [
  'Arimo',
  'Tinos',
  'Cousine',
  'Carlito',
  'Caladea',
  'Lato',
  'Open Sans',
  'Noto Sans',
  'Noto Serif',
  'Nunito',
  'Merriweather',
  'Libre Baskerville',
  'Montserrat',
  'Source Code Pro',
  'Roboto Mono',
  'Caveat',
  'Dancing Script',
  'Pacifico',
];
export const FONT_ALIASES: Record<string, string> = {
  Arimo: 'Arial-compatible',
  Tinos: 'Times New Roman-compatible',
  Cousine: 'Courier New-compatible',
  Carlito: 'Calibri-compatible',
  Caladea: 'Cambria-compatible',
};
const parsed = new Map<string, Font>();
const uploadedFaces = new Map<string, FontFace>();
if (typeof window !== 'undefined')
  window.addEventListener('pdf-nova-document-closed', () => {
    for (const [id, face] of uploadedFaces) {
      parsed.delete(id);
      document.fonts.delete(face);
    }
    uploadedFaces.clear();
  });
const loaded = new Map<string, Promise<EmbeddedFont>>();
export function fontMetrics(id: string) {
  return parsed.get(id);
}
export function fontCss(font?: EmbeddedFont) {
  return font ? `"NovaFont-${font.id}"` : undefined;
}
async function prepare(asset: EmbeddedFont) {
  const { default: fontkit } = await import('@pdf-lib/fontkit');
  const font = fontkit.create(asset.bytes);
  if (!('layout' in font)) throw new Error('Font collections are not supported.');
  const face = new FontFace(`NovaFont-${asset.id}`, asset.bytes.slice().buffer, {
    weight: asset.bold ? '700' : '400',
    style: asset.italic ? 'italic' : 'normal',
  });
  await face.load();
  document.fonts.add(face);
  parsed.set(asset.id, font);
  if (!asset.library) uploadedFaces.set(asset.id, face);
  return asset;
}
export async function libraryFont(name: string, bold = false, italic = false): Promise<EmbeddedFont> {
  if (!FONT_LIBRARY.includes(name)) throw new Error('Unknown font.');
  if ((name === 'Pacifico' && (bold || italic)) || (['Caveat', 'Dancing Script'].includes(name) && italic))
    throw new Error('This family does not include that style. Choose another family or regular style.');
  const family = name.toLowerCase().replaceAll(' ', '-');
  const id = `${family}-${bold ? 700 : 400}-${italic ? 'italic' : 'normal'}`;
  if (!loaded.has(id))
    loaded.set(
      id,
      (async () => {
        const response = await fetch(
          withBasePath(
            `/fonts/library/${family}/${family}-latin-${bold ? 700 : 400}-${italic ? 'italic' : 'normal'}.woff`,
          ),
        );
        if (!response.ok) throw new Error('This font could not be loaded.');
        return prepare({
          id,
          name,
          bytes: new Uint8Array(await response.arrayBuffer()),
          bold,
          italic,
          subset: true,
          library: true,
        });
      })().catch((e) => {
        loaded.delete(id);
        throw e;
      }),
    );
  return loaded.get(id)!;
}
export async function uploadFont(file: File): Promise<EmbeddedFont> {
  if (uploadedFaces.size >= 10)
    throw new Error(
      'Ten custom fonts are already loaded. Close the document to release them before uploading more.',
    );
  if (!/\.(ttf|otf)$/i.test(file.name) || file.size > 5 * 1024 * 1024)
    throw new Error('Choose a TTF or OTF font smaller than 5 MB.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const metadata = await new Promise<{ name: string; subset: boolean; bold: boolean; italic: boolean }>(
    (resolve, reject) => {
      const worker = new Worker(new URL('./font.worker.ts', import.meta.url));
      const timeout = setTimeout(() => {
        worker.terminate();
        reject(new Error('Font validation timed out.'));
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
        reject(new Error('The font could not be validated.'));
      };
      worker.postMessage(bytes);
    },
  );
  return prepare({
    id: crypto.randomUUID(),
    bytes,
    name: metadata.name,
    subset: metadata.subset,
    bold: metadata.bold,
    italic: metadata.italic,
  });
}
