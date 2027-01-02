/**
 * Create PDF template catalogue: 49 designs, 5 Free + 7 Pro for each of letter, report and invoice, and 5 Free + 8 Pro
 * resumes (the ATS-safe one is the Resume Builder's).
 * Pure data (no pdf-lib import), so the workspace reads it without loading the PDF engine. The layout engine is
 * create-layout.ts / create-render.ts; the ready-made sample text is src/features/create/samples/<lang>.ts; the
 * gallery pictures are public/templates/<id>.webp (`npm run templates:thumbnails`).
 */
export type TemplateKind = 'letter' | 'resume' | 'report' | 'invoice';
type TemplateTier = 'free' | 'pro';
type StandardFace =
  'Helvetica' | 'Helvetica-Bold' | 'Helvetica-Oblique' | 'Times-Roman' | 'Times-Bold' | 'Times-Italic';
/** A face of the PDF NOVA font library (public/fonts/library); `fallback` is used when its bytes are not given. */
export interface LibraryFace {
  family: string;
  weight: number;
  italic: boolean;
  fallback: StandardFace;
}
export type Face = StandardFace | LibraryFace;
export type FontSlot = 'display' | 'heading' | 'body' | 'bold' | 'italic' | 'script';
interface Pairing {
  faces: Record<FontSlot, Face>;
  /** Body text size in points (the faces' x-heights differ). */
  size: number;
}

const lib = (family: string, weight: number, fallback: StandardFace, italic = false): LibraryFace => ({
  family,
  weight,
  italic,
  fallback,
});
const dancing = lib('Dancing Script', 700, 'Times-Italic');
const caveat = lib('Caveat', 600, 'Times-Italic');
const serif = (display: StandardFace, body: 'Helvetica' | 'Times-Roman'): Pairing['faces'] => ({
  display,
  heading: display,
  body,
  bold: body === 'Helvetica' ? 'Helvetica-Bold' : 'Times-Bold',
  italic: body === 'Helvetica' ? 'Helvetica-Oblique' : 'Times-Italic',
  script: 'Times-Italic',
});

/** Free designs use the PDF standard fonts (nothing to download); Pro designs pair Font Library faces. */
export const PAIRINGS = {
  helvetica: { faces: serif('Helvetica-Bold', 'Helvetica'), size: 10 },
  times: { faces: serif('Times-Bold', 'Times-Roman'), size: 11 },
  'times-helvetica': { faces: serif('Times-Bold', 'Helvetica'), size: 10 },
  'playfair-lora': {
    faces: {
      display: lib('Playfair Display', 700, 'Times-Bold'),
      heading: lib('Playfair Display', 700, 'Times-Bold'),
      body: lib('Lora', 400, 'Times-Roman'),
      bold: lib('Lora', 700, 'Times-Bold'),
      italic: lib('Lora', 400, 'Times-Italic', true),
      script: dancing,
    },
    size: 10,
  },
  baskerville: {
    faces: {
      display: lib('Libre Baskerville', 700, 'Times-Bold'),
      heading: lib('Libre Baskerville', 700, 'Times-Bold'),
      body: lib('Libre Baskerville', 400, 'Times-Roman'),
      bold: lib('Libre Baskerville', 700, 'Times-Bold'),
      italic: lib('Libre Baskerville', 400, 'Times-Italic', true),
      script: dancing,
    },
    size: 9.2,
  },
  'montserrat-sourceserif': {
    faces: {
      display: lib('Montserrat', 700, 'Helvetica-Bold'),
      heading: lib('Montserrat', 600, 'Helvetica-Bold'),
      body: lib('Source Serif 4', 400, 'Times-Roman'),
      bold: lib('Source Serif 4', 600, 'Times-Bold'),
      italic: lib('Source Serif 4', 400, 'Times-Italic', true),
      script: caveat,
    },
    size: 10.5,
  },
  'poppins-inter': {
    faces: {
      display: lib('Poppins', 700, 'Helvetica-Bold'),
      heading: lib('Poppins', 600, 'Helvetica-Bold'),
      body: lib('Inter', 400, 'Helvetica'),
      bold: lib('Inter', 600, 'Helvetica-Bold'),
      italic: lib('Inter', 400, 'Helvetica-Oblique', true),
      script: caveat,
    },
    size: 9.5,
  },
  'merriweather-sourcesans': {
    faces: {
      display: lib('Merriweather', 700, 'Times-Bold'),
      heading: lib('Merriweather', 700, 'Times-Bold'),
      body: lib('Source Sans 3', 400, 'Helvetica'),
      bold: lib('Source Sans 3', 600, 'Helvetica-Bold'),
      italic: lib('Source Sans 3', 400, 'Helvetica-Oblique', true),
      script: dancing,
    },
    size: 10.5,
  },
  'worksans-playfair': {
    faces: {
      display: lib('Playfair Display', 400, 'Times-Roman'),
      heading: lib('Work Sans', 600, 'Helvetica-Bold'),
      body: lib('Work Sans', 400, 'Helvetica'),
      bold: lib('Work Sans', 600, 'Helvetica-Bold'),
      italic: lib('Work Sans', 400, 'Helvetica-Oblique', true),
      script: caveat,
    },
    size: 9.5,
  },
  inter: {
    faces: {
      display: lib('Inter', 800, 'Helvetica-Bold'),
      heading: lib('Inter', 700, 'Helvetica-Bold'),
      body: lib('Inter', 400, 'Helvetica'),
      bold: lib('Inter', 600, 'Helvetica-Bold'),
      italic: lib('Inter', 400, 'Helvetica-Oblique', true),
      script: caveat,
    },
    size: 9.5,
  },
} satisfies Record<string, Pairing>;

/**
 * Header of the first page: `center`/`left`/`split` plain, `rule` an accent bar beside the name, `tint` a light
 * accent band, `band` a full-width accent band, `mono` a centred monogram, `side` name and details in the side column.
 */
type HeaderStyle = 'center' | 'left' | 'split' | 'rule' | 'tint' | 'band' | 'mono' | 'side';
/** Section headings (`# `): accent text, caps with a hairline, a bar, a tint band, an underline, numbered, centred. */
type HeadingStyle = 'accent' | 'caps' | 'bar' | 'band' | 'under' | 'num' | 'center';

export interface TemplateDesign {
  id: string;
  kind: TemplateKind;
  tier: TemplateTier;
  /** Default accent colour (the visitor can change it). */
  accent: string;
  /** Second colour kept when the accent changes (gold rules, highlights). */
  accent2?: string;
  fonts: keyof typeof PAIRINGS;
  header: HeaderStyle;
  heading: HeadingStyle;
  bullet?: 'dot' | 'square' | 'dash' | 'diamond';
  table?: 'fill' | 'line' | 'zebra';
  stat?: 'tint' | 'outline' | 'solid';
  callout?: 'bar' | 'box' | 'solid';
  meter?: 'bar' | 'dots' | 'thin';
  footer?: 'number' | 'line' | 'band';
  /** Drawn on every page: top stripe, corner shapes, inset frame, circles. */
  decor?: 'stripe' | 'corner' | 'frame' | 'circles';
  /** Two columns: sections above a `---` line go to this side column. Width in points. */
  side?: { at: 'left' | 'right'; width: number; fill: 'accent' | 'dark' | 'tint' | 'none' };
  /** The visitor can add a portrait photo or a logo (PNG/JPG). */
  image?: 'photo' | 'logo';
  /** Initials in a circle when there is no photo or logo. */
  monogram?: boolean;
  /** Letters: the sender's name under the closing, typed or as a script signature. */
  signature?: 'name' | 'script';
  /** Resume entries (`## `) on a vertical timeline. */
  timeline?: boolean;
  /** Reports: a cover page before the content. */
  cover?: 'full' | 'split' | 'band' | 'minimal' | 'circles';
  /** Invoices: the total line style. */
  total?: 'line' | 'box' | 'solid' | 'band';
  /** Invoices: titled "Quote" with "Valid until" and client acceptance lines. */
  quote?: boolean;
}

const d = (
  id: string,
  tier: TemplateTier,
  fonts: TemplateDesign['fonts'],
  accent: string,
  header: HeaderStyle,
  heading: HeadingStyle,
  extra: Partial<TemplateDesign> = {},
): TemplateDesign => ({
  id,
  kind: id.split('-')[0] as TemplateKind,
  tier,
  fonts,
  accent,
  header,
  heading,
  ...extra,
});

export const TEMPLATE_DESIGNS: readonly TemplateDesign[] = [
  // Letters
  d('letter-classic', 'free', 'times', '#1f3a5f', 'center', 'accent', { signature: 'name' }),
  d('letter-business', 'free', 'helvetica', '#c9201d', 'split', 'accent', {
    decor: 'stripe',
    signature: 'name',
  }),
  d('letter-minimal', 'free', 'helvetica', '#0f766e', 'left', 'accent', { signature: 'name' }),
  d('letter-complaint', 'free', 'times-helvetica', '#9a3412', 'rule', 'accent', {
    callout: 'bar',
    signature: 'name',
  }),
  d('letter-resignation', 'free', 'helvetica', '#334155', 'tint', 'accent', { signature: 'name' }),
  d('letter-executive', 'pro', 'playfair-lora', '#1e2a44', 'band', 'accent', {
    accent2: '#c8a165',
    image: 'logo',
    monogram: true,
    signature: 'script',
    callout: 'bar',
  }),
  d('letter-recommendation', 'pro', 'baskerville', '#6b4f2a', 'mono', 'accent', {
    accent2: '#b08d57',
    decor: 'frame',
    monogram: true,
    signature: 'script',
  }),
  d('letter-sidebar', 'pro', 'montserrat-sourceserif', '#0f4c5c', 'side', 'accent', {
    side: { at: 'left', width: 168, fill: 'accent' },
    image: 'photo',
    monogram: true,
    signature: 'script',
  }),
  d('letter-notice', 'pro', 'inter', '#2563eb', 'split', 'bar', {
    image: 'logo',
    monogram: true,
    footer: 'band',
    callout: 'box',
    table: 'zebra',
    signature: 'script',
  }),
  d('letter-pitch', 'pro', 'poppins-inter', '#e11d48', 'left', 'under', {
    accent2: '#f59e0b',
    decor: 'circles',
    callout: 'solid',
    bullet: 'diamond',
    signature: 'script',
  }),
  d('letter-legal', 'pro', 'merriweather-sourcesans', '#14532d', 'center', 'caps', {
    accent2: '#a16207',
    footer: 'line',
    callout: 'box',
    bullet: 'dash',
    signature: 'script',
  }),
  d('letter-gratitude', 'pro', 'worksans-playfair', '#9d174d', 'mono', 'accent', {
    accent2: '#b08d57',
    decor: 'corner',
    monogram: true,
    signature: 'script',
  }),

  // Resumes
  d('resume-classic', 'free', 'times', '#1f3a5f', 'center', 'caps', { bullet: 'dot' }),
  d('resume-modern', 'free', 'helvetica', '#2563eb', 'left', 'bar', { bullet: 'square' }),
  d('resume-graduate', 'free', 'helvetica', '#0f766e', 'left', 'under', {
    side: { at: 'right', width: 178, fill: 'tint' },
    meter: 'thin',
  }),
  d('resume-sales', 'free', 'helvetica', '#c2410c', 'split', 'caps', { decor: 'stripe', bullet: 'dot' }),
  d('resume-nurse', 'free', 'times-helvetica', '#0e7490', 'rule', 'band', { bullet: 'dash' }),
  d('resume-executive', 'pro', 'playfair-lora', '#1e293b', 'side', 'caps', {
    accent2: '#c8a165',
    side: { at: 'left', width: 190, fill: 'dark' },
    image: 'photo',
    monogram: true,
    timeline: true,
    meter: 'bar',
    bullet: 'diamond',
  }),
  d('resume-designer', 'pro', 'poppins-inter', '#6d28d9', 'band', 'under', {
    accent2: '#f0abfc',
    side: { at: 'right', width: 178, fill: 'none' },
    image: 'photo',
    monogram: true,
    meter: 'dots',
    bullet: 'dot',
  }),
  d('resume-tech', 'pro', 'inter', '#0891b2', 'left', 'bar', {
    side: { at: 'right', width: 182, fill: 'tint' },
    image: 'photo',
    monogram: true,
    stat: 'solid',
    meter: 'bar',
    bullet: 'square',
  }),
  d('resume-elegant', 'pro', 'baskerville', '#9f1239', 'mono', 'center', {
    accent2: '#b08d57',
    side: { at: 'left', width: 172, fill: 'none' },
    monogram: true,
    meter: 'thin',
    bullet: 'diamond',
  }),
  d('resume-bold', 'pro', 'montserrat-sourceserif', '#ea580c', 'side', 'caps', {
    side: { at: 'right', width: 186, fill: 'accent' },
    image: 'photo',
    monogram: true,
    timeline: true,
    meter: 'bar',
    bullet: 'dot',
  }),
  d('resume-teacher', 'pro', 'merriweather-sourcesans', '#15803d', 'tint', 'under', {
    image: 'photo',
    monogram: true,
    callout: 'bar',
    meter: 'dots',
    bullet: 'dot',
  }),
  d('resume-architect', 'pro', 'worksans-playfair', '#44403c', 'left', 'caps', {
    accent2: '#a16207',
    side: { at: 'left', width: 160, fill: 'none' },
    timeline: true,
    meter: 'thin',
    bullet: 'dash',
  }),
  // Single column, standard headings, real text, no image or decoration: what an applicant tracking system reads best.
  d('resume-ats', 'pro', 'helvetica', '#111827', 'left', 'caps', { bullet: 'dot' }),

  // Reports
  d('report-business', 'free', 'times', '#1f3a5f', 'left', 'accent', { table: 'line', callout: 'bar' }),
  d('report-status', 'free', 'helvetica', '#2563eb', 'tint', 'bar', {
    table: 'fill',
    callout: 'bar',
    stat: 'tint',
    footer: 'number',
  }),
  d('report-minutes', 'free', 'helvetica', '#475569', 'split', 'caps', { table: 'line', footer: 'number' }),
  d('report-research', 'free', 'times', '#7f1d1d', 'center', 'num', {
    table: 'line',
    callout: 'box',
    footer: 'number',
  }),
  d('report-kpi', 'free', 'helvetica', '#0f766e', 'left', 'under', {
    decor: 'stripe',
    table: 'zebra',
    stat: 'outline',
    footer: 'number',
  }),
  d('report-annual', 'pro', 'playfair-lora', '#1e3a5f', 'left', 'num', {
    accent2: '#c8a165',
    cover: 'full',
    image: 'logo',
    stat: 'solid',
    table: 'zebra',
    callout: 'solid',
    footer: 'band',
  }),
  d('report-proposal', 'pro', 'montserrat-sourceserif', '#0f4c5c', 'left', 'bar', {
    cover: 'split',
    image: 'logo',
    stat: 'tint',
    table: 'fill',
    callout: 'bar',
    footer: 'line',
  }),
  d('report-quarterly', 'pro', 'poppins-inter', '#4f46e5', 'left', 'under', {
    cover: 'band',
    image: 'logo',
    stat: 'solid',
    table: 'zebra',
    callout: 'bar',
    footer: 'line',
  }),
  d('report-whitepaper', 'pro', 'merriweather-sourcesans', '#9a3412', 'left', 'num', {
    cover: 'minimal',
    stat: 'outline',
    table: 'line',
    callout: 'box',
    footer: 'line',
  }),
  d('report-marketing', 'pro', 'worksans-playfair', '#db2777', 'left', 'band', {
    accent2: '#f59e0b',
    cover: 'circles',
    image: 'logo',
    stat: 'tint',
    table: 'fill',
    callout: 'solid',
    footer: 'band',
    bullet: 'diamond',
  }),
  d('report-casestudy', 'pro', 'inter', '#059669', 'band', 'bar', {
    image: 'logo',
    stat: 'solid',
    table: 'zebra',
    callout: 'solid',
    footer: 'line',
    bullet: 'square',
  }),
  d('report-board', 'pro', 'baskerville', '#3f3f46', 'mono', 'center', {
    accent2: '#a16207',
    image: 'logo',
    monogram: true,
    stat: 'outline',
    table: 'line',
    callout: 'box',
    footer: 'line',
    bullet: 'diamond',
  }),

  // Invoices
  d('invoice-freelance', 'free', 'helvetica', '#c9201d', 'split', 'accent', { table: 'line', total: 'line' }),
  d('invoice-consulting', 'free', 'times-helvetica', '#1f3a5f', 'left', 'accent', {
    table: 'fill',
    total: 'line',
  }),
  d('invoice-product', 'free', 'helvetica', '#0f766e', 'tint', 'accent', { table: 'zebra', total: 'box' }),
  d('invoice-services', 'free', 'helvetica', '#b45309', 'left', 'accent', {
    decor: 'stripe',
    table: 'line',
    total: 'box',
  }),
  d('invoice-classic', 'free', 'times', '#334155', 'center', 'accent', { table: 'line', total: 'line' }),
  d('invoice-agency', 'pro', 'poppins-inter', '#4f46e5', 'band', 'accent', {
    image: 'logo',
    monogram: true,
    table: 'zebra',
    total: 'solid',
    footer: 'band',
  }),
  d('invoice-quote', 'pro', 'montserrat-sourceserif', '#a16207', 'split', 'accent', {
    image: 'logo',
    monogram: true,
    quote: true,
    decor: 'stripe',
    table: 'fill',
    total: 'solid',
    callout: 'box',
    footer: 'line',
  }),
  d('invoice-photo', 'pro', 'playfair-lora', '#78350f', 'mono', 'accent', {
    accent2: '#c8a165',
    image: 'logo',
    monogram: true,
    table: 'line',
    total: 'box',
    footer: 'line',
  }),
  d('invoice-it', 'pro', 'inter', '#0e7490', 'side', 'accent', {
    side: { at: 'left', width: 176, fill: 'dark' },
    image: 'logo',
    monogram: true,
    table: 'zebra',
    total: 'solid',
  }),
  d('invoice-legal', 'pro', 'baskerville', '#1e3a5f', 'rule', 'accent', {
    accent2: '#a16207',
    image: 'logo',
    table: 'line',
    total: 'band',
    footer: 'line',
  }),
  d('invoice-wholesale', 'pro', 'merriweather-sourcesans', '#15803d', 'tint', 'accent', {
    image: 'logo',
    monogram: true,
    table: 'fill',
    total: 'solid',
    footer: 'band',
  }),
  d('invoice-interior', 'pro', 'worksans-playfair', '#9d174d', 'mono', 'accent', {
    accent2: '#b08d57',
    image: 'logo',
    monogram: true,
    decor: 'corner',
    table: 'line',
    total: 'box',
    footer: 'line',
  }),
];

const BY_ID = new Map(TEMPLATE_DESIGNS.map((t) => [t.id, t]));
export const designOf = (id: string | undefined) => (id ? BY_ID.get(id) : undefined);
/** The design used when none is chosen (the first Free one of the kind). */
export const defaultDesign = (kind: TemplateKind) => TEMPLATE_DESIGNS.find((t) => t.kind === kind)!;

/** Key of a library face in `CreateDocumentOptions.faces`. */
export const faceKey = (f: LibraryFace) => `${f.family}/${f.weight}${f.italic ? 'i' : ''}`;
/** The Font Library faces a design needs (to fetch before creating it). */
export function designFaces(design: TemplateDesign): LibraryFace[] {
  const faces = Object.values(PAIRINGS[design.fonts].faces).filter(
    (f): f is LibraryFace => typeof f !== 'string',
  );
  return [...new Map(faces.map((f) => [faceKey(f), f])).values()];
}

/** Logo and photo pictures: PNG or JPEG (by signature, the file name and type are not trusted), at most 5 MB. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export function imageType(bytes: Uint8Array): 'png' | 'jpg' | null {
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((b, i) => bytes[i] === b)) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  return null;
}
