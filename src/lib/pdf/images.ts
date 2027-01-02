/**
 * Find the pictures stored in a PDF (pdf-lib). Pure functions of bytes, so they run in the PDF worker and in
 * Node unit tests.
 *
 * The scan lists every image XObject the pages (and the forms they draw) refer to, once per object, with the
 * pages that use it. JPEG data that a viewer can open as a .jpg file as it is — one DCT filter, a grey or RGB
 * image, no mask — is handed back untouched, so saving it does not re-encode (and so never degrades) it.
 * Everything else is decoded later with pdf.js, which already understands every filter and colour space.
 */
import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  PDFStream,
  type PDFObject,
} from 'pdf-lib';
import { jpegOrientation } from '../files/images';
import { loadPdf } from './ops';

export interface ScannedImage {
  /** The object's reference in pdf.js notation: "12R", or "12R3" for generation 3. */
  ref: string;
  /** 1-based pages that draw the image. */
  pages: number[];
  width: number;
  height: number;
  /** Stencil mask: no colour of its own, painted with the current fill colour. */
  stencil: boolean;
  bitsPerComponent: number;
  /** DeviceRGB, DeviceGray, DeviceCMYK, ICCBased(3), Indexed, … */
  colorSpace: string;
  /** Filter names in order, e.g. ["DCTDecode"]. */
  filters: string[];
  /** Has a soft mask (alpha) or an explicit/colour-key mask. */
  masked: boolean;
  /** The JPEG file exactly as embedded in the PDF, when it can be saved as a .jpg unchanged. */
  jpeg?: Uint8Array;
}

export interface ImageScan {
  pageCount: number;
  images: ScannedImage[];
}

const key = (ref: PDFRef) =>
  ref.generationNumber === 0 ? `${ref.objectNumber}R` : `${ref.objectNumber}R${ref.generationNumber}`;

const nameOf = (value: PDFObject | undefined) => (value instanceof PDFName ? value.decodeText() : undefined);

function numberOf(dict: PDFDict, ...names: string[]): number | undefined {
  for (const n of names) {
    const v = dict.lookupMaybe(PDFName.of(n), PDFNumber);
    if (v) return v.asNumber();
  }
  return undefined;
}

function filtersOf(dict: PDFDict): string[] {
  const raw = dict.lookup(PDFName.of('Filter'));
  if (raw instanceof PDFName) return [raw.decodeText()];
  if (raw instanceof PDFArray)
    return raw
      .asArray()
      .map((f) => nameOf(dict.context.lookup(f)))
      .filter((f): f is string => Boolean(f));
  return [];
}

function colorSpaceOf(dict: PDFDict): { label: string; components?: number } {
  const raw = dict.lookup(PDFName.of('ColorSpace'));
  const name = nameOf(raw);
  if (name) {
    const components = { DeviceGray: 1, DeviceRGB: 3, DeviceCMYK: 4 }[name];
    return { label: name, components };
  }
  if (raw instanceof PDFArray) {
    const family = nameOf(dict.context.lookup(raw.get(0)));
    if (family === 'ICCBased') {
      const profile = dict.context.lookup(raw.get(1));
      const n = profile instanceof PDFStream ? numberOf(profile.dict, 'N') : undefined;
      return { label: `ICCBased(${n ?? '?'})`, components: n };
    }
    if (family === 'CalGray') return { label: 'CalGray', components: 1 };
    if (family === 'CalRGB') return { label: 'CalRGB', components: 3 };
    if (family) return { label: family };
  }
  return { label: 'Unknown' };
}

/** Components, precision and size of a baseline/progressive JPEG, read from its first frame header. */
export function jpegInfo(
  b: Uint8Array,
): { components: number; precision: number; width: number; height: number } | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i + 4 <= b.length) {
    if (b[i] !== 0xff) return null;
    const marker = b[i + 1];
    if (marker === 0xff) {
      i++; // fill byte
      continue;
    }
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      i += 2;
      continue;
    }
    const length = (b[i + 2] << 8) | b[i + 3];
    // Start-of-frame markers (not DHT 0xC4, JPG 0xC8, DAC 0xCC).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      if (i + 10 > b.length) return null;
      return {
        precision: b[i + 4],
        height: (b[i + 5] << 8) | b[i + 6],
        width: (b[i + 7] << 8) | b[i + 8],
        components: b[i + 9],
      };
    }
    if (marker === 0xda) return null; // image data without a frame header
    i += 2 + length;
  }
  return null;
}

/** True when the stream can be written to a .jpg file byte for byte and show the same picture. */
function isPlainJpeg(
  stream: PDFRawStream,
  filters: string[],
  space: { components?: number },
  masked: boolean,
) {
  if (masked || filters.length !== 1 || filters[0] !== 'DCTDecode') return false;
  if (space.components !== 1 && space.components !== 3) return false;
  // A /Decode array other than the default would invert or remap the colours.
  const decode = stream.dict.lookup(PDFName.of('Decode'));
  if (decode instanceof PDFArray) {
    const values = decode.asArray().map((v) => (v instanceof PDFNumber ? v.asNumber() : NaN));
    if (!values.every((v, n) => v === (n % 2 === 0 ? 0 : 1))) return false;
  }
  // /ColorTransform 0 says the three components are RGB, which a .jpg file without that hint would not.
  const parms = stream.dict.lookup(PDFName.of('DecodeParms'));
  const parm = parms instanceof PDFArray ? stream.dict.context.lookup(parms.get(0)) : parms;
  if (parm instanceof PDFDict && numberOf(parm, 'ColorTransform') === 0) return false;
  // A PDF reader ignores the EXIF rotation of a JPEG, a photo viewer applies it: such a file would look different.
  if (jpegOrientation(stream.contents) !== 1) return false;
  const info = jpegInfo(stream.contents);
  return info !== null && info.precision === 8 && info.components === space.components;
}

/** Every image of the document, once, with the pages that use it. */
export async function scanImages(bytes: Uint8Array): Promise<ImageScan> {
  const doc = await loadPdf(bytes);
  const { context } = doc;
  const found = new Map<string, ScannedImage>();
  const formImages = new Map<string, string[]>();

  const register = (ref: PDFRef, stream: PDFStream) => {
    const id = key(ref);
    if (found.has(id)) return id;
    const dict = stream.dict;
    const mask = dict.lookup(PDFName.of('ImageMask'));
    const stencil = mask instanceof PDFBool && mask.asBoolean();
    const filters = filtersOf(dict);
    const space = stencil ? { label: 'ImageMask', components: 1 } : colorSpaceOf(dict);
    const masked = dict.has(PDFName.of('SMask')) || dict.has(PDFName.of('Mask'));
    const image: ScannedImage = {
      ref: id,
      pages: [],
      width: numberOf(dict, 'Width') ?? 0,
      height: numberOf(dict, 'Height') ?? 0,
      stencil,
      bitsPerComponent: numberOf(dict, 'BitsPerComponent') ?? (stencil ? 1 : 8),
      colorSpace: space.label,
      filters,
      masked,
    };
    if (!stencil && stream instanceof PDFRawStream && isPlainJpeg(stream, filters, space, masked))
      image.jpeg = stream.contents.slice(); // own buffer: the stream is a view into the whole file
    found.set(id, image);
    return id;
  };

  const imagesIn = (resources: PDFDict | undefined, parents: Set<string>): string[] => {
    const xobjects = resources?.lookupMaybe(PDFName.of('XObject'), PDFDict);
    if (!xobjects) return [];
    const out: string[] = [];
    for (const [, value] of xobjects.entries()) {
      if (!(value instanceof PDFRef)) continue;
      const object = context.lookup(value);
      if (!(object instanceof PDFStream)) continue;
      const subtype = nameOf(object.dict.lookup(PDFName.of('Subtype')));
      if (subtype === 'Image') out.push(register(value, object));
      else if (subtype === 'Form') {
        const id = key(value);
        if (parents.has(id)) continue; // a form that draws itself
        let inner = formImages.get(id);
        if (!inner) {
          inner = imagesIn(
            object.dict.lookupMaybe(PDFName.of('Resources'), PDFDict),
            new Set([...parents, id]),
          );
          formImages.set(id, inner);
        }
        out.push(...inner);
      }
    }
    return out;
  };

  const pages = doc.getPages();
  pages.forEach((page, index) => {
    for (const id of new Set(imagesIn(page.node.Resources(), new Set())))
      found.get(id)!.pages.push(index + 1);
  });
  return { pageCount: pages.length, images: [...found.values()].filter((i) => i.pages.length > 0) };
}
