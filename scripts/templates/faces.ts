import { readFileSync } from 'node:fs';
import { FONT_REGISTRY, libraryFontUrl } from '@/features/editor/font-library';
import { designFaces, faceKey, type TemplateDesign } from '@/lib/pdf/create-designs';

/** The Font Library faces of a design read from public/ (what the workspace fetches in the browser). */
export function nodeFaces(design: TemplateDesign) {
  return Object.fromEntries(
    designFaces(design).map((face) => {
      const entry = FONT_REGISTRY.find((f) => f.name === face.family)!;
      const url = libraryFontUrl(entry, face.weight, face.italic).replace(/^.*?\/fonts\//, 'public/fonts/');
      return [faceKey(face), new Uint8Array(readFileSync(url))];
    }),
  );
}
