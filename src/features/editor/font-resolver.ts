/**
 * Font resolution for replaced text. Pure — unit tested.
 *
 * Replacement text is written, in order of preference, with:
 *  1. EXACT — the source PDF's own font resource, when it can be reused and has every character of the text
 *     (re-checked whenever the text changes: a new character can turn EXACT into the face below and back);
 *  2. MATCHED — the same font from a different file: the standard PDF font of the same name, an uploaded font
 *     or a font installed on this device (device-fonts.ts) of the same family, or a library family of that name or metric-compatible with it (Arial → Arimo,
 *     Calibri → Carlito…), at the closest real weight;
 *  3. FALLBACK — the closest design available: a library family that resembles it, else one of its category.
 * Only FALLBACK is flagged to the user ("Closest available font: X"); the status never claims more than that.
 */
import type { EmbeddedFont, FontFamily, FontStatus, TextObject } from '@/lib/pdf/editor-model';
import { missingExactChars, ownFonts, textWeight } from '@/lib/pdf/editor-model';
import { parseFontName, weightLabel, type ParsedFontName } from '@/lib/pdf/font-names';
import { closestWeight, FONT_REGISTRY, type FontScript, type LibraryFamily } from './font-library';

export interface FontRequest {
  /** /BaseFont as written ("ABCDEE+Arial-BoldMT"). */
  sourceFont: string;
  /** CSS weight and slant of the original. */
  weight: number;
  italic: boolean;
  /** Standard family detection chose from the name and flags (sans, serif or monospace). */
  font: FontFamily;
  text: string;
  /** Fonts the user uploaded in this session. */
  uploads?: readonly EmbeddedFont[];
}

/** The face replacement text uses when the PDF's own font cannot show it. */
export interface FontChoice {
  source: 'standard' | 'upload' | 'library';
  status: Exclude<FontStatus, 'exact'>;
  /** Library family name (source 'library'). */
  family?: string;
  upload?: EmbeddedFont;
  weight: number;
  italic: boolean;
  /** Face name for people: "Arimo Bold", "Noto Sans Light Italic". */
  label: string;
}

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** The standard 14 PDF fonts (Helvetica, Times-Roman, Courier-BoldOblique…). */
const STANDARD = /^(Helvetica|Times|Courier)(-|$)/i;
/** Basic Latin, Latin-1 and the punctuation Fontsource puts in its 'latin' subset. */
const LATIN = /^[\u0000-ÿıŒœʻʼˆ˚˜ -⁯⁴€™↑↓−∕﻿�]*$/;
const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;
const ARABIC_ALL = new RegExp(ARABIC.source, 'g');

/** Scripts a face needs for `text` beyond Basic Latin and Latin-1. */
function scriptsFor(text: string): FontScript[] {
  const scripts: FontScript[] = [];
  if (ARABIC.test(text)) scripts.push('arabic');
  if (!LATIN.test(text.replace(ARABIC_ALL, ''))) scripts.push('latin-ext');
  return scripts;
}

const SERIF_NAME =
  /serif|times|georgia|garamond|cambria|baskerville|minion|book ?antiqua|palatino|bodoni|didot|caslon|bookman|constantia|century ?schoolbook|nimbus ?roman|tinos|caladea|gelasio|merriweather|lora|playfair|charter|sabon|bembo|perpetua|rockwell|clarendon|fraunces|newsreader|literata|spectral|crimson|cormorant|alegreya|vollkorn|cardo|bitter|slab|arvo|domine|libertin|gentium|charis|utopia|stix|antiqua|old ?standard|frank ?ruhl|quattrocento|recoleta|canela|tiempos/;
const SANS_NAME =
  /helvetica|arial|verdana|tahoma|calibri|segoe|trebuchet|gotham|proxima|futura|avenir|frutiger|univers|myriad|franklin|gothic|grotesk|grotesque|roboto|lato|montserrat|poppins|nunito|raleway|ubuntu|barlow|lexend|gilroy|corbel|candara|geneva|lucida ?grande|manrope|rubik|karla|mulish|heebo|oswald|archivo|figtree|klavika|aptos|bahnschrift|eurostile|akzidenz|neue ?haas|graphik|optima|arimo|carlito|open ?sans|work ?sans|\b(din|inter|sf ?pro)\b/;

/**
 * Standard PDF family (sans, serif or monospace) of the original, from the strongest evidence: the name, then
 * the embedded font program's own classification (OS/2 panose / family class), then the descriptor's Serif flag
 * or pdf.js's generic family. Generators often set the Serif flag on sans fonts, so it never outranks a name.
 */
export function standardFamily(
  name: string,
  flags?: { fixedPitch?: boolean; serif?: boolean; programSerif?: boolean },
  generic = '',
): FontFamily {
  const s = name.toLowerCase();
  if (flags?.fixedPitch || /courier|mono|consol/.test(s)) return 'Courier';
  if (/sans/.test(s)) return 'Helvetica';
  if (SERIF_NAME.test(s)) return 'Times';
  if (SANS_NAME.test(s)) return 'Helvetica';
  if (flags?.programSerif !== undefined) return flags.programSerif ? 'Times' : 'Helvetica';
  const g = generic.toLowerCase();
  if (/mono/.test(g)) return 'Courier';
  return flags?.serif || (/serif/.test(g) && !/sans/.test(g)) ? 'Times' : 'Helvetica';
}

function faceLabel(name: string, weight: number, italic: boolean): string {
  return [name, weight === 400 ? '' : weightLabel(weight), italic ? 'Italic' : ''].filter(Boolean).join(' ');
}

/** The real face of a family closest to a weight; null when it would turn bold into regular or the reverse. */
function faceWeight(
  f: LibraryFamily,
  weight: number,
  italic: boolean,
  maxDistance = Infinity,
): number | null {
  const available = italic ? f.italicWeights : f.weights;
  if (!available.length) return null;
  const w = closestWeight(available, weight);
  return w >= 600 === weight >= 600 && Math.abs(w - weight) <= maxDistance ? w : null;
}

const covers = (f: LibraryFamily, scripts: FontScript[]) => scripts.every((s) => f.scripts.includes(s));

/**
 * Whether a face stands for the original font: the same family, or a metric-compatible one at a nearby
 * weight with the same slant. Condensed or expanded originals only match a face of their own name.
 */
function isMatch(
  original: ParsedFontName,
  faceFamily: string,
  weight: number,
  faceWeight: number,
  italic: boolean,
  faceItalic: boolean,
) {
  const family = compact(original.family);
  if (!family || italic !== faceItalic || Math.abs(weight - faceWeight) > 100) return false;
  if (compact(faceFamily) === family) return true;
  const entry = FONT_REGISTRY.find((f) => f.name === faceFamily);
  return !original.stretch && !!entry?.compatibleWith.some((c) => compact(c) === family);
}

const FALLBACK_FAMILIES: Record<'sans' | 'serif' | 'mono' | 'arabic-sans' | 'arabic-serif', string[]> = {
  sans: ['Noto Sans', 'Arimo'],
  serif: ['Noto Serif', 'Tinos'],
  mono: ['Noto Sans Mono', 'Cousine'],
  'arabic-sans': ['Noto Sans Arabic', 'Noto Naskh Arabic'],
  'arabic-serif': ['Noto Naskh Arabic', 'Noto Sans Arabic'],
};

/** The face replacement text uses when the PDF's own font cannot show it (see the module comment). */
export function resolveFont(req: FontRequest): FontChoice {
  const name = parseFontName(req.sourceFont);
  const { italic } = req;
  const weight = Math.min(900, Math.max(100, req.weight || 400));
  const scripts = scriptsFor(req.text);
  const family = compact(name.family);
  const library = (f: LibraryFamily, w: number, status: FontChoice['status']): FontChoice => ({
    source: 'library',
    status,
    family: f.name,
    weight: w,
    italic: italic && f.italicWeights.length > 0,
    label: faceLabel(f.name, w, italic && f.italicWeights.length > 0),
  });

  // The standard font of the same name is the same design, whatever the file.
  if (STANDARD.test(name.postscriptName) && !scripts.length) {
    const bold = weight >= 600;
    return {
      source: 'standard',
      status: 'matched',
      weight: bold ? 700 : 400,
      italic,
      label: faceLabel(req.font, bold ? 700 : 400, italic),
    };
  }

  if (family) {
    // An uploaded font or one installed on this device (device-fonts.ts) of the same family, width and slant: the
    // real design, ahead of any library look-alike. The nearest weight wins (Calibri, not Calibri Light).
    let best: FontChoice | undefined;
    for (const upload of req.uploads ?? []) {
      const w = upload.weight ?? (upload.bold ? 700 : 400);
      const face = parseFontName(upload.name);
      if (
        face.stretch === name.stretch &&
        isMatch(name, face.family, weight, w, italic, upload.italic) &&
        (!best || Math.abs(w - weight) < Math.abs(best.weight - weight))
      )
        best = { source: 'upload', status: 'matched', upload, weight: w, italic, label: upload.name };
    }
    if (best) return best;
    for (const f of FONT_REGISTRY) {
      if (!covers(f, scripts)) continue;
      const w = faceWeight(f, weight, italic, 100);
      if (w !== null && isMatch(name, f.name, weight, w, italic, italic)) return library(f, w, 'matched');
    }
  }

  // FALLBACK: a family that resembles the original, then one of its category. Arabic families stand in
  // for Latin text only when nothing else does.
  const arabic = ARABIC.test(req.text);
  const similar = family
    ? FONT_REGISTRY.filter(
        (f) =>
          f.similarTo.some((s) => compact(s) === family) &&
          covers(f, scripts) &&
          (arabic || f.category !== 'arabic'),
      )
    : [];
  const category = arabic
    ? req.font === 'Times'
      ? 'arabic-serif'
      : 'arabic-sans'
    : req.font === 'Courier'
      ? 'mono'
      : req.font === 'Times'
        ? 'serif'
        : 'sans';
  const candidates = [
    ...similar,
    ...FALLBACK_FAMILIES[category].map((n) => FONT_REGISTRY.find((f) => f.name === n)!),
  ];
  // First a face with the original's slant and boldness, else the closest one there is.
  for (const strict of [true, false])
    for (const f of candidates) {
      if (!covers(f, scripts)) continue;
      const faces = italic && f.italicWeights.length ? f.italicWeights : f.weights;
      const w = strict ? faceWeight(f, weight, italic) : closestWeight(faces, weight);
      if (w !== null) return library(f, w, 'fallback');
    }
  const bold = weight >= 600;
  return {
    source: 'standard',
    status: 'fallback',
    weight: bold ? 700 : 400,
    italic,
    label: faceLabel(req.font, bold ? 700 : 400, italic),
  };
}

/** Whether the PDF's own fonts (ownFonts) can write `text` (EXACT). */
export function coversText(o: Pick<TextObject, 'pdfFont' | 'otherFonts'>, text: string): boolean {
  const fonts = ownFonts(o);
  return (
    !!fonts.length && !missingExactChars(text, (ch) => fonts.some((f) => Object.hasOwn(f.glyphs!, ch))).length
  );
}

/**
 * Status and label of a replaced text for its current content: EXACT while the PDF's own font has every
 * character, else the status of the face it is drawn with. Objects without a status (new text, or a font
 * the user picked) keep none.
 */
export function fontState(o: TextObject): Pick<TextObject, 'fontStatus' | 'fontLabel'> {
  if (!o.fontStatus) return { fontStatus: undefined, fontLabel: o.fontLabel };
  if (o.pdfFont && coversText(o, o.text))
    return { fontStatus: 'exact', fontLabel: o.pdfFont.label ?? parseFontName(o.sourceFont ?? '').display };
  const original = parseFontName(o.sourceFont ?? '');
  const weight = textWeight(o);
  if (o.embeddedFont) {
    const face = o.embeddedFont;
    const faceWeightValue = face.weight ?? (face.bold ? 700 : 400);
    const family = face.library ? face.name : parseFontName(face.name).family;
    return {
      fontStatus: isMatch(original, family, weight, faceWeightValue, o.italic, face.italic)
        ? 'matched'
        : 'fallback',
      fontLabel: face.library ? faceLabel(face.name, faceWeightValue, face.italic) : face.name,
    };
  }
  return {
    fontStatus: STANDARD.test(original.postscriptName) ? 'matched' : 'fallback',
    fontLabel: faceLabel(o.font, o.bold ? 700 : 400, o.italic),
  };
}
