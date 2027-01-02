/**
 * PostScript / PDF font-name parsing. Pure and total: any string parses.
 *
 *   "ABCDEE+Arial-BoldMT"          → Arial, 700, "Arial Bold"
 *   "BCDFEE+Calibri-Light"         → Calibri, 300, "Calibri Light"
 *   "TimesNewRomanPS-BoldItalicMT" → Times New Roman, 700, italic
 *   "ArialNarrow-Bold"             → Arial, 700, condensed, "Arial Narrow Bold"
 *   "g_d0_f1", "F1", "CIDFont+F1"  → opaque (no family information)
 */

type FontStretch =
  | 'ultra-condensed'
  | 'extra-condensed'
  | 'condensed'
  | 'semi-condensed'
  | 'semi-expanded'
  | 'expanded'
  | 'extra-expanded';

export interface ParsedFontName {
  /** The input, trimmed, without a leading "/" and with "#xx" escapes decoded. */
  raw: string;
  /** Six-letter subset tag ("ABCDEE"), or null. */
  subsetTag: string | null;
  /** The name without its subset tag or generator prefix. */
  postscriptName: string;
  /** Family, e.g. "Times New Roman". Empty when the name is opaque. */
  family: string;
  /** CSS weight, 100–900. */
  weight: number;
  italic: boolean;
  stretch?: FontStretch;
  /** Label for people, e.g. "Arial Bold", "Calibri Light", "Arial Narrow Bold Italic". */
  display: string;
  /** Generator-internal names ("F1", "g_d0_f1", "CIDFont+F1") that carry no family. */
  opaque: boolean;
}

const WEIGHTS: Record<string, number> = {
  thin: 100,
  hairline: 100,
  th: 100,
  extralight: 200,
  ultralight: 200,
  xlight: 200,
  xlt: 200,
  light: 300,
  lt: 300,
  lite: 300,
  semilight: 350,
  demilight: 350,
  regular: 400,
  normal: 400,
  roman: 400,
  book: 400,
  plain: 400,
  rg: 400,
  reg: 400,
  rom: 400,
  medium: 500,
  md: 500,
  med: 500,
  semibold: 600,
  demibold: 600,
  demi: 600,
  semi: 600,
  sb: 600,
  smbd: 600,
  semibd: 600,
  bold: 700,
  bd: 700,
  extrabold: 800,
  ultrabold: 800,
  xbold: 800,
  xbd: 800,
  heavy: 800,
  hv: 800,
  black: 900,
  blk: 900,
  ultra: 900,
  extrablack: 900,
  ultrablack: 900,
};

const ITALIC = new Set(['italic', 'ital', 'ita', 'it', 'oblique', 'obl', 'slanted', 'inclined', 'kursiv']);

const STRETCH: Record<string, FontStretch> = {
  narrow: 'condensed',
  condensed: 'condensed',
  cond: 'condensed',
  cn: 'condensed',
  cnd: 'condensed',
  compressed: 'extra-condensed',
  semicondensed: 'semi-condensed',
  semicond: 'semi-condensed',
  semicn: 'semi-condensed',
  extracondensed: 'extra-condensed',
  xcondensed: 'extra-condensed',
  xcn: 'extra-condensed',
  ultracondensed: 'ultra-condensed',
  semiexpanded: 'semi-expanded',
  expanded: 'expanded',
  extended: 'expanded',
  ext: 'expanded',
  extd: 'expanded',
  wide: 'expanded',
  extraexpanded: 'extra-expanded',
  extraextended: 'extra-expanded',
};

const STRETCH_LABEL: Record<FontStretch, string> = {
  'ultra-condensed': 'UltraCondensed',
  'extra-condensed': 'ExtraCondensed',
  condensed: 'Condensed',
  'semi-condensed': 'SemiCondensed',
  'semi-expanded': 'SemiExpanded',
  expanded: 'Expanded',
  'extra-expanded': 'ExtraExpanded',
};

const MODIFIERS = new Set(['semi', 'demi', 'extra', 'ultra', 'x', 'sm']);
/** Generator suffixes that are not part of the family: ArialMT, TimesNewRomanPSMT. */
const NOISE = new Set(['MT', 'PS', 'PSMT']);
/**
 * Style words safe to strip from the *end* of a family with no separator ("Arial Bold",
 * "ArialNarrow"). Ambiguous words (Roman, Book, It, Bd…) are only read after a "-" or ",":
 * "TimesNewRoman" is a family, "Times-Roman" is a style.
 */
const TRAILING = new Set([
  'thin',
  'hairline',
  'extralight',
  'ultralight',
  'light',
  'semilight',
  'demilight',
  'regular',
  'normal',
  'medium',
  'semibold',
  'demibold',
  'bold',
  'extrabold',
  'ultrabold',
  'heavy',
  'black',
  'extrablack',
  'ultrablack',
  'italic',
  'oblique',
  'narrow',
  'condensed',
  'semicondensed',
  'extracondensed',
  'ultracondensed',
  'expanded',
  'semiexpanded',
  'extraexpanded',
  'extended',
]);

/** CamelCase splitting breaks a few real names; put them back together. */
const FAMILY_FIXES: [RegExp, string][] = [
  [/\bDeja Vu\b/g, 'DejaVu'],
  [/\bTe X\b/g, 'TeX'],
  [/\bSim (Sun|Hei)\b/g, 'Sim$1'],
  [/\bYa Hei\b/g, 'YaHei'],
  [/\bJheng Hei\b/g, 'JhengHei'],
  [/\bMing Li U\b/g, 'MingLiU'],
  [/\bKai Ti\b/g, 'KaiTi'],
  [/\bFang Song\b/g, 'FangSong'],
];

const OPAQUE =
  /^(?:g_d\d+_s?f\d+|f\d+|fnt\d+|font\d*|tt\d+|t1_\d+|t3_?font_?\d*|c\d+_\d+|r\d+|cidfont|unknown|unnamed|untitled)$/i;

const WEIGHT_LABELS: [number, string][] = [
  [100, 'Thin'],
  [200, 'ExtraLight'],
  [300, 'Light'],
  [350, 'SemiLight'],
  [400, 'Regular'],
  [500, 'Medium'],
  [600, 'Semibold'],
  [700, 'Bold'],
  [800, 'ExtraBold'],
  [900, 'Black'],
];

/** "Light", "Regular", "Semibold"… for the nearest named weight. */
export function weightLabel(weight: number): string {
  let best = WEIGHT_LABELS[4];
  for (const entry of WEIGHT_LABELS)
    if (Math.abs(entry[0] - weight) < Math.abs(best[0] - weight)) best = entry;
  return best[1];
}

/** Split "TimesNewRomanPS" → Times, New, Roman, PS; "W6" → W, 6. Non-ASCII chunks stay whole. */
function words(part: string): string[] {
  const out: string[] = [];
  for (const chunk of part.split(/[\s_,-]+/)) {
    if (!chunk) continue;
    if (/^[A-Za-z0-9]+$/.test(chunk)) out.push(...(chunk.match(/[A-Z]?[a-z]+|[A-Z]+(?![a-z])|\d+/g) ?? []));
    else out.push(chunk);
  }
  return out;
}

interface Style {
  weight?: number;
  numeric?: number;
  italic: boolean;
  stretch?: FontStretch;
  narrow: boolean;
  unknown: string[];
}

function readStyle(tokens: string[]): Style {
  const style: Style = { italic: false, narrow: false, unknown: [] };
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    let word = token.toLowerCase();
    const next = tokens[i + 1]?.toLowerCase();
    if (MODIFIERS.has(word) && next && (WEIGHTS[word + next] || STRETCH[word + next])) {
      word += next;
      i++;
    }
    // An optical size ("Fraunces-9ptBlack", "72pt") says nothing of the family or the weight.
    if (/^\d+$/.test(word) && next === 'pt') {
      i++;
      continue;
    }
    if (word === 'w' && next && /^\d$/.test(next)) {
      // Japanese weight codes: W3 = 300, W6 = 600.
      style.numeric = Math.max(100, Number(next) * 100);
      i++;
    } else if (WEIGHTS[word]) style.weight = WEIGHTS[word];
    else if (ITALIC.has(word)) style.italic = true;
    else if (STRETCH[word]) {
      style.stretch = STRETCH[word];
      style.narrow = word === 'narrow';
    } else if (NOISE.has(token)) continue;
    else if (/^\d+$/.test(word)) {
      const n = Number(word);
      if (word.length === 3 && n >= 100 && n <= 1000) style.numeric = Math.min(900, n);
      // Univers-style numbering ("55 Roman", "75 Bold"): the first digit is the weight.
      else if (word.length === 2 && style.numeric === undefined)
        style.numeric = [100, 100, 100, 200, 300, 400, 500, 700, 800, 900][Number(word[0])];
      // Other numbers (pdf-lib's random "-4567" suffix, version numbers) are noise.
    } else style.unknown.push(token);
  }
  return style;
}

/** Parse a PDF /BaseFont or PostScript font name. Never throws. */
export function parseFontName(input: string): ParsedFontName {
  const raw = String(input ?? '')
    .trim()
    .replace(/^\//, '')
    .replace(/#([0-9a-f]{2})/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)));
  let name = raw;
  let subsetTag: string | null = null;
  const tagged = /^([A-Z]{6})\+(.+)$/.exec(name);
  if (tagged) [, subsetTag, name] = tagged;
  else {
    // Other generator prefixes, e.g. Microsoft Print to PDF's "CIDFont+F1".
    const prefixed = /^[^+\s]{1,16}\+(.+)$/.exec(name);
    if (prefixed) name = prefixed[1];
  }
  // Type0 BaseFonts may carry their CMap: "Arial-BoldMT-Identity-H".
  const postscriptName = name.replace(/-(?:Identity|\w+-UCS2|\w+-UTF(?:8|16|32))-[HV]$/i, '');

  if (OPAQUE.test(postscriptName) || (postscriptName.match(/[A-Za-z]/g)?.length ?? 0) < 2)
    return {
      raw,
      subsetTag,
      postscriptName,
      family: '',
      weight: 400,
      italic: false,
      display: postscriptName || raw || 'Unknown font',
      opaque: true,
    };

  const separator = postscriptName.search(/[-,]/);
  const familyPart = separator > 0 ? postscriptName.slice(0, separator) : postscriptName;
  const stylePart = separator > 0 ? postscriptName.slice(separator + 1) : '';

  const familyWords = words(familyPart);
  let cut = familyWords.length;
  while (cut > 1) {
    const token = familyWords[cut - 1];
    const word = token.toLowerCase();
    if (NOISE.has(token)) cut--;
    else if (TRAILING.has(word)) {
      cut--;
      const before = familyWords[cut - 1]?.toLowerCase();
      if (cut > 1 && MODIFIERS.has(before) && (WEIGHTS[before + word] || STRETCH[before + word])) cut--;
    } else break;
  }
  const style = readStyle([...familyWords.slice(cut), ...words(stylePart)]);
  let family = [...familyWords.slice(0, cut), ...style.unknown].join(' ');
  for (const [pattern, fix] of FAMILY_FIXES) family = family.replace(pattern, fix);

  const weight = style.weight ?? style.numeric ?? 400;
  const widthLabel = style.stretch ? (style.narrow ? 'Narrow' : STRETCH_LABEL[style.stretch]) : '';
  const display = [
    family,
    widthLabel,
    weight === 400 ? '' : weightLabel(weight),
    style.italic ? 'Italic' : '',
  ]
    .filter(Boolean)
    .join(' ');
  return {
    raw,
    subsetTag,
    postscriptName,
    family,
    weight,
    italic: style.italic,
    ...(style.stretch ? { stretch: style.stretch } : {}),
    display,
    opaque: false,
  };
}
