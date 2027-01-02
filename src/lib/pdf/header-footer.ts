import fontkit, { type Font } from '@pdf-lib/fontkit';
import { StandardFontEmbedder } from 'pdf-lib';
import { standardFontName } from './edit';
import { wrapText, textHeight } from './editor-model';
import type { EditorObject, EmbeddedFont, ImageObject, TextObject } from './editor-model';
import { visualBox } from './geometry';
import { loadPdf } from './ops';
import { applyEdits } from './edit';
import { parsePageSelection } from './ranges';

export type ZoneContent =
  | 'empty'
  | 'text'
  | 'page'
  | 'total'
  | 'date'
  | 'time'
  | 'filename'
  | 'title'
  | 'image'
  | 'logo'
  | 'signature';
export interface HeaderZone {
  content: ZoneContent;
  text: string;
  size: number;
  color: string;
  bold: boolean;
  italic: boolean;
  font?: EmbeddedFont;
  align: 'left' | 'center' | 'right';
  width: number;
  opacity: number;
  imageRevision?: string;
  image?: { bytes: Uint8Array; mime: 'image/png' | 'image/jpeg'; width: number; height: number };
}
export interface HeaderFooterSettings {
  zones: HeaderZone[];
  firstZones: HeaderZone[];
  differentFirst: boolean;
  margin: number;
  range: string;
  parity: 'all' | 'odd' | 'even';
  divider: boolean;
  filename: string;
  title: string;
  date: string;
  time: string;
}
export function emptyZones(): HeaderZone[] {
  return Array.from({ length: 6 }, (_, i) => ({
    content: 'empty',
    text: '',
    size: 11,
    color: '#333340',
    bold: false,
    italic: false,
    align: (['left', 'center', 'right'] as const)[i % 3],
    width: 90,
    opacity: 1,
  }));
}
const metricCache = new WeakMap<Uint8Array, Font>();
function zoneHeight(zone: HeaderZone, text: string, width: number) {
  const standard = StandardFontEmbedder.for(
    standardFontName('Helvetica', zone.bold, zone.italic) as unknown as Parameters<
      typeof StandardFontEmbedder.for
    >[0],
  );
  let measure = (s: string, size: number) => {
    try {
      return standard.widthOfTextAtSize(s, size);
    } catch {
      return s.length * size * 0.55;
    }
  };
  if (zone.font) {
    let font = metricCache.get(zone.font.bytes);
    if (!font) {
      const parsed = fontkit.create(zone.font.bytes);
      if ('layout' in parsed) {
        font = parsed;
        metricCache.set(zone.font.bytes, parsed);
      }
    }
    if (font) {
      const f = font;
      measure = (s, size) =>
        (f.layout(s).glyphs.reduce((sum, glyph) => sum + glyph.advanceWidth, 0) * size) / f.unitsPerEm;
    }
  }
  return textHeight(wrapText(text, width, zone.size, measure).length, zone.size);
}
export function headerFooterObjects(
  settings: HeaderFooterSettings,
  page: number,
  count: number,
  width: number,
  height: number,
): EditorObject[] {
  if ((settings.parity === 'odd' && page % 2 !== 0) || (settings.parity === 'even' && page % 2 !== 1))
    return [];
  if (settings.range.trim() && !parsePageSelection(settings.range, count).includes(page)) return [];
  const zones = page === 0 && settings.differentFirst ? settings.firstZones : settings.zones;
  const margin = Math.min(settings.margin, Math.max(0, Math.min(width, height) / 4));
  const zoneWidth = (width - margin * 2) / 3;
  const objects: EditorObject[] = [];
  zones.forEach((zone, index) => {
    if (zone.content === 'empty') return;
    const footer = index >= 3,
      col = index % 3;
    const x = margin + col * zoneWidth;
    if (['image', 'logo', 'signature'].includes(zone.content)) {
      if (!zone.image) return;
      const w = Math.min(zoneWidth - 8, zone.width, ((height / 5) * zone.image.width) / zone.image.height);
      const h = (w * zone.image.height) / zone.image.width;
      objects.push({
        id: `hf-${page}-${index}`,
        page,
        type: 'image',
        ...zone.image,
        w,
        h,
        x: x + (zone.align === 'right' ? zoneWidth - w : zone.align === 'center' ? (zoneWidth - w) / 2 : 0),
        y: footer ? height - margin - h : margin,
        opacity: zone.opacity,
        role: zone.content === 'signature' ? 'signature' : 'image',
      } as ImageObject);
      return;
    }
    const values: Partial<Record<ZoneContent, string>> = {
      page: `Page ${page + 1} of ${count}`,
      total: String(count),
      date: settings.date,
      time: settings.time,
      filename: settings.filename,
      title: settings.title,
    };
    const text = (values[zone.content] ?? zone.text)
      .replaceAll('{n}', String(page + 1))
      .replaceAll('{total}', String(count))
      .replaceAll('{date}', settings.date)
      .replaceAll('{filename}', settings.filename)
      .replaceAll('{title}', settings.title);
    const textH = zoneHeight(zone, text, zoneWidth);
    objects.push({
      id: `hf-${page}-${index}`,
      page,
      type: 'text',
      text,
      x,
      y: footer ? height - margin - textH : margin,
      w: zoneWidth,
      h: textH,
      font: 'Helvetica',
      embeddedFont: zone.font,
      size: zone.size,
      color: zone.color,
      bold: zone.bold,
      italic: zone.italic,
      underline: false,
      align: zone.align,
      opacity: zone.opacity,
    } as TextObject);
  });
  if (settings.divider)
    for (let row = 0; row < 2; row++) {
      if (!zones.slice(row * 3, row * 3 + 3).some((z) => z.content !== 'empty')) continue;
      const y = row === 0 ? margin + 50 : height - margin - 50;
      objects.push({
        id: `hf-line-${page}-${row}`,
        page,
        type: 'line',
        x1: margin,
        x2: width - margin,
        y1: y,
        y2: y,
        stroke: '#777777',
        strokeWidth: 0.5,
        arrow: false,
      });
    }
  return objects;
}
export async function addHeaderFooter(
  bytes: Uint8Array,
  settings: HeaderFooterSettings,
  progress?: (done: number, total: number) => void,
) {
  const doc = await loadPdf(bytes);
  const pages = doc.getPages();
  const objects = pages.flatMap((page, index) => {
    const box = visualBox(page);
    return headerFooterObjects(settings, index, pages.length, box.visualWidth, box.visualHeight);
  });
  return applyEdits(bytes, objects, progress, doc);
}
