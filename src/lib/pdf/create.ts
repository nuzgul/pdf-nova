import { PDFDocument, type PDFFont, type PDFImage, type StandardFonts } from 'pdf-lib';
import { PdfOpError } from './ops';
import type { EmbeddedFont } from './editor-model';
import { validateUploadedFont } from './font-validation';
import { woffToSfnt } from './woff2';
import {
  PAIRINGS,
  MAX_IMAGE_BYTES,
  defaultDesign,
  designOf,
  faceKey,
  imageType,
  type Face,
  type FontSlot,
  type TemplateKind,
} from './create-designs';
import type { Fonts } from './create-layout';
import en from '@/i18n/messages/en/workspaces/create';
import { renderDocument } from './create-render';

/** Text written into the PDF itself (invoice headings, page numbers), in the page language. */
export type CreatePdfLabels = typeof en.pdf;

export interface CreateDocumentOptions {
  template: 'blank' | TemplateKind;
  /** A design id of create-designs.ts; default: the kind's first Free design. */
  design?: string;
  /** Letter: sender name · resume: full name · report: title · invoice: business name. */
  title: string;
  /** Details separated by `|` (resume and report: the first part is the headline/subtitle). */
  subtitle: string;
  body: string;
  pageSize: 'A4' | 'Letter';
  accent: string;
  /** The visitor's font (Font Library or upload): replaces the design's body text font. */
  font?: EmbeddedFont;
  /** The design's Font Library faces by faceKey(); a face not given falls back to a PDF standard font. */
  faces?: Record<string, Uint8Array>;
  /** Logo or portrait photo (PNG or JPG, at most 5 MB) for designs that show one. */
  image?: Uint8Array;
  labels?: Partial<CreatePdfLabels>;
  /** Locale of the number format (invoices). */
  locale?: string;
  invoice: {
    number: string;
    currency: string;
    items: { description: string; quantity: number; price: number }[];
    issueDate?: string;
    dueDate?: string;
    billTo?: string;
    notes?: string;
    /** Percentages, 0 to 100. */
    taxRate?: number;
    discount?: number;
  };
}

async function embedFonts(doc: PDFDocument, faces: Record<FontSlot, Face>, options: CreateDocumentOptions) {
  let fontkit: Promise<void> | undefined;
  const registerFontkit = () =>
    (fontkit ??= import('@pdf-lib/fontkit').then(({ default: kit }) => doc.registerFontkit(kit)));
  const cache = new Map<string, Promise<PDFFont>>();
  const embed = (face: Face) => {
    const bytes = typeof face === 'string' ? undefined : options.faces?.[faceKey(face)];
    const std = typeof face === 'string' ? face : face.fallback;
    const key = bytes ? faceKey(face as Exclude<Face, string>) : std;
    if (!cache.has(key))
      cache.set(
        key,
        bytes
          ? registerFontkit()
              .then(() => doc.embedFont(woffToSfnt(bytes), { subset: true }))
              // A library face that cannot be read falls back to the standard font of the same style.
              .catch(() => doc.embedFont(std as StandardFonts))
          : doc.embedFont(std as StandardFonts),
      );
    return cache.get(key)!;
  };
  const out = {} as Fonts;
  for (const slot of Object.keys(faces) as FontSlot[]) out[slot] = await embed(faces[slot]);
  if (options.font) {
    await registerFontkit();
    if (!options.font.library) validateUploadedFont(options.font.bytes);
    const bytes = options.font.subset ? woffToSfnt(options.font.bytes) : options.font.bytes;
    out.body = out.italic = await doc.embedFont(bytes, { subset: options.font.subset });
  }
  return out;
}

export async function createDocument(options: CreateDocumentOptions) {
  const inv = options.invoice;
  const invoiceText = [
    inv.number,
    inv.billTo,
    inv.notes,
    inv.issueDate,
    inv.dueDate,
    ...inv.items.map((i) => i.description),
  ]
    .map((s) => s?.length ?? 0)
    .reduce((a, b) => a + b, 0);
  if (options.body.length + options.title.length + options.subtitle.length + invoiceText > 200_000)
    throw new PdfOpError('INVALID_INPUT', 'pdf.createTooLong');
  if (options.image && (options.image.length > MAX_IMAGE_BYTES || !imageType(options.image)))
    throw new PdfOpError('INVALID_INPUT', 'pdf.createImage');
  const doc = await PDFDocument.create();
  doc.setProducer('PDF NOVA');
  doc.setTitle(options.title);
  const size: [number, number] = options.pageSize === 'Letter' ? [612, 792] : [595.28, 841.89];
  if (options.template === 'blank') {
    // Blank stays a single empty page (an uploaded font is still checked, as before).
    if (options.font && !options.font.library) validateUploadedFont(options.font.bytes);
    doc.addPage(size);
    return doc.save();
  }
  if (options.template === 'invoice') {
    if (!/^[A-Z]{3}$/.test(inv.currency) || inv.items.length > 200)
      throw new PdfOpError('INVALID_INPUT', 'pdf.invoiceItems');
    const valid = (n: number, max: number) => Number.isFinite(n) && n >= 0 && n <= max;
    if (
      !inv.items.every((item) => valid(item.quantity, 1e9) && valid(item.price, 1e9)) ||
      !valid(inv.taxRate ?? 0, 100) ||
      !valid(inv.discount ?? 0, 100)
    )
      throw new PdfOpError('INVALID_INPUT', 'pdf.invoiceNumbers');
  }
  const found = designOf(options.design);
  const design = found?.kind === options.template ? found : defaultDesign(options.template);
  const accent = /^#[0-9a-f]{6}$/i.test(options.accent) ? options.accent : design.accent;
  const fonts = await embedFonts(doc, PAIRINGS[design.fonts].faces, options);
  let image: PDFImage | undefined;
  if (options.image && design.image)
    try {
      image =
        imageType(options.image) === 'png'
          ? await doc.embedPng(options.image)
          : await doc.embedJpg(options.image);
    } catch {
      throw new PdfOpError('INVALID_INPUT', 'pdf.createImage');
    }
  renderDocument(doc, {
    design,
    options: { ...options, accent },
    labels: { ...en.pdf, ...options.labels },
    fonts,
    image,
    size,
  });
  return doc.save();
}
