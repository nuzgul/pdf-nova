import { strToU8, zipSync } from 'fflate';
import { xmlText } from './xlsx';

/**
 * Minimal, standards-conformant PPTX (PresentationML) writer. Pure — unit
 * tested, and opened by LibreOffice and python-pptx in integration checks.
 * One blank layout and a plain Office-style theme; every slide carries its
 * own background (solid colour or picture) and absolutely positioned text
 * boxes. Units are points; the writer converts to EMU.
 */

export interface TextRunSpec {
  text: string;
  /** Font size in points. */
  size: number;
  bold?: boolean;
  italic?: boolean;
  font?: string;
  /** RRGGBB. */
  color?: string;
}

export interface TextBoxSpec {
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees, clockwise, around the box centre. */
  rotation?: number;
  align?: 'left' | 'center' | 'right';
  /** Baseline-to-baseline distance in points; omit for single spacing. */
  lineSpacing?: number;
  /** One entry per line; each line is a list of styled runs. */
  lines: TextRunSpec[][];
}

export type SlideBackground =
  { color: string } | { image: Uint8Array; type: 'png' | 'jpeg'; color?: undefined };

export interface SlideSpec {
  background?: SlideBackground;
  texts: TextBoxSpec[];
}

export interface DeckSpec {
  /** Slide size in points (every slide in a deck shares one size). */
  width: number;
  height: number;
  slides: SlideSpec[];
}

export const EMU_PER_POINT = 12_700;
/** PowerPoint accepts slide sides from 1 to 56 inches. */
export const MIN_SLIDE_SIDE = 72;
export const MAX_SLIDE_SIDE = 4032;

const emu = (pt: number) => Math.round(pt * EMU_PER_POINT);

/**
 * Slide size for a page of `width` × `height` points and the factor content
 * must be scaled by to fit PowerPoint's 1–56 inch limits.
 */
export function slideSizeFor(
  width: number,
  height: number,
): { width: number; height: number; scale: number } {
  let scale = 1;
  const longest = Math.max(width, height);
  const shortest = Math.min(width, height);
  if (longest > MAX_SLIDE_SIDE) scale = MAX_SLIDE_SIDE / longest;
  else if (shortest < MIN_SLIDE_SIDE) scale = Math.min(MIN_SLIDE_SIDE / shortest, MAX_SLIDE_SIDE / longest);
  const clamp = (v: number) => Math.min(MAX_SLIDE_SIDE, Math.max(MIN_SLIDE_SIDE, v));
  return { width: clamp(width * scale), height: clamp(height * scale), scale };
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_P = 'http://schemas.openxmlformats.org/presentationml/2006/main';
const NS_PKG_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
const PML = `xmlns:a="${NS_A}" xmlns:r="${NS_R}" xmlns:p="${NS_P}"`;
const REL_TYPE = `${NS_R}/`;
const CT = 'application/vnd.openxmlformats-officedocument.presentationml';

const rels = (items: { id: string; type: string; target: string }[]) =>
  `${XML}<Relationships xmlns="${NS_PKG_REL}">${items
    .map((r) => `<Relationship Id="${r.id}" Type="${REL_TYPE}${r.type}" Target="${r.target}"/>`)
    .join('')}</Relationships>`;

const GROUP_PROPS =
  '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';

const solid = (color: string) => `<a:solidFill><a:srgbClr val="${hex(color)}"/></a:solidFill>`;

/** Normalise to 6 upper-case hex digits; anything else becomes black. */
function hex(color: string | undefined): string {
  const c = (color ?? '').replace(/^#/, '').toUpperCase();
  return /^[0-9A-F]{6}$/.test(c) ? c : '000000';
}

const FONT_THEME = (latin: string) => `<a:latin typeface="${latin}"/><a:ea typeface=""/><a:cs typeface=""/>`;

const THEME = `${XML}<a:theme xmlns:a="${NS_A}" name="Office Theme"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont>${FONT_THEME('Calibri Light')}</a:majorFont><a:minorFont>${FONT_THEME('Calibri')}</a:minorFont></a:fontScheme><a:fmtScheme name="Office"><a:fillStyleLst>${'<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${[
  6350, 12700, 19050,
]
  .map(
    (w) =>
      `<a:ln w="${w}" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln>`,
  )
  .join(
    '',
  )}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${'<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;

const MASTER = `${XML}<p:sldMaster ${PML}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree>${GROUP_PROPS}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:defRPr sz="4400" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mj-lt"/><a:ea typeface="+mj-ea"/><a:cs typeface="+mj-cs"/></a:defRPr></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr marL="0" algn="l"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr marL="0" algn="l"><a:defRPr sz="1800" kern="1200"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+mn-lt"/><a:ea typeface="+mn-ea"/><a:cs typeface="+mn-cs"/></a:defRPr></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`;

const LAYOUT = `${XML}<p:sldLayout ${PML} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>${GROUP_PROPS}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;

const PRES_PROPS = `${XML}<p:presentationPr ${PML}/>`;
const VIEW_PROPS = `${XML}<p:viewPr ${PML}><p:normalViewPr><p:restoredLeft sz="15620"/><p:restoredTop sz="94660"/></p:normalViewPr><p:gridSpacing cx="76200" cy="76200"/></p:viewPr>`;
const TABLE_STYLES = `${XML}<a:tblStyleLst xmlns:a="${NS_A}" def="{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}"/>`;

/** Hundredths of a point, within DrawingML's limits. */
const centi = (pt: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, pt * 100)));

function runXml(run: TextRunSpec): string {
  const font = run.font ? xmlText(run.font) : '';
  const attrs = `lang="en-US" sz="${centi(run.size, 100, 400_000)}" b="${run.bold ? 1 : 0}" i="${run.italic ? 1 : 0}" dirty="0"`;
  const faces = font ? `<a:latin typeface="${font}"/><a:cs typeface="${font}"/>` : '';
  return `<a:r><a:rPr ${attrs}>${solid(run.color ?? '000000')}${faces}</a:rPr><a:t${/^\s|\s$/.test(run.text) ? ' xml:space="preserve"' : ''}>${xmlText(run.text)}</a:t></a:r>`;
}

function textBoxXml(box: TextBoxSpec, id: number): string {
  const rot = box.rotation ? ` rot="${Math.round((((box.rotation % 360) + 360) % 360) * 60_000)}"` : '';
  const algn = box.align === 'center' ? 'ctr' : box.align === 'right' ? 'r' : 'l';
  const spacing = box.lineSpacing
    ? `<a:spcPts val="${centi(box.lineSpacing, 0, 158_400)}"/>`
    : '<a:spcPct val="100000"/>';
  const paragraphs = box.lines
    .map((line) => {
      const size = Math.max(1, ...line.map((r) => r.size));
      return `<a:p><a:pPr algn="${algn}"><a:lnSpc>${spacing}</a:lnSpc><a:spcBef><a:spcPts val="0"/></a:spcBef><a:spcAft><a:spcPts val="0"/></a:spcAft><a:buNone/></a:pPr>${line
        .filter((r) => r.text)
        .map(runXml)
        .join('')}<a:endParaRPr lang="en-US" sz="${centi(size, 100, 400_000)}" dirty="0"/></a:p>`;
    })
    .join('');
  return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Text ${id - 1}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm${rot}><a:off x="${emu(box.x)}" y="${emu(box.y)}"/><a:ext cx="${Math.max(1, emu(box.width))}" cy="${Math.max(1, emu(box.height))}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="none" lIns="0" tIns="0" rIns="0" bIns="0" rtlCol="0" anchor="t"><a:noAutofit/></a:bodyPr><a:lstStyle/>${paragraphs}</p:txBody></p:sp>`;
}

function slideXml(slide: SlideSpec): string {
  const bg = slide.background;
  const fill = !bg
    ? ''
    : 'image' in bg
      ? '<a:blipFill dpi="0" rotWithShape="1"><a:blip r:embed="rId2"/><a:srcRect/><a:stretch><a:fillRect/></a:stretch></a:blipFill>'
      : solid(bg.color);
  const background = fill ? `<p:bg><p:bgPr>${fill}<a:effectLst/></p:bgPr></p:bg>` : '';
  const shapes = slide.texts.map((t, i) => textBoxXml(t, i + 2)).join('');
  return `${XML}<p:sld ${PML}><p:cSld>${background}<p:spTree>${GROUP_PROPS}${shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

/** Build the .pptx package. */
export function writePptx(deck: DeckSpec): Uint8Array {
  if (!deck.slides.length) throw new Error('A presentation needs at least one slide');
  const { width, height } = deck;
  if (width < MIN_SLIDE_SIDE || height < MIN_SLIDE_SIDE || width > MAX_SLIDE_SIDE || height > MAX_SLIDE_SIDE)
    throw new Error('Slide size is outside what PowerPoint supports');
  const files: Record<string, Uint8Array> = {};
  const put = (name: string, xml: string) => {
    files[name] = strToU8(xml);
  };
  const overrides: string[] = [
    `<Override PartName="/ppt/presentation.xml" ContentType="${CT}.presentation.main+xml"/>`,
    `<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="${CT}.slideMaster+xml"/>`,
    `<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="${CT}.slideLayout+xml"/>`,
    `<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>`,
    `<Override PartName="/ppt/presProps.xml" ContentType="${CT}.presProps+xml"/>`,
    `<Override PartName="/ppt/viewProps.xml" ContentType="${CT}.viewProps+xml"/>`,
    `<Override PartName="/ppt/tableStyles.xml" ContentType="${CT}.tableStyles+xml"/>`,
  ];

  const presentationRels = [
    { id: 'rId1', type: 'slideMaster', target: 'slideMasters/slideMaster1.xml' },
    { id: 'rId2', type: 'theme', target: 'theme/theme1.xml' },
    { id: 'rId3', type: 'presProps', target: 'presProps.xml' },
    { id: 'rId4', type: 'viewProps', target: 'viewProps.xml' },
    { id: 'rId5', type: 'tableStyles', target: 'tableStyles.xml' },
  ];
  const slideIds: string[] = [];
  deck.slides.forEach((slide, i) => {
    const n = i + 1;
    put(`ppt/slides/slide${n}.xml`, slideXml(slide));
    const slideRels = [{ id: 'rId1', type: 'slideLayout', target: '../slideLayouts/slideLayout1.xml' }];
    if (slide.background && 'image' in slide.background) {
      const media = `image${n}.${slide.background.type === 'png' ? 'png' : 'jpeg'}`;
      files[`ppt/media/${media}`] = slide.background.image;
      slideRels.push({ id: 'rId2', type: 'image', target: `../media/${media}` });
    }
    put(`ppt/slides/_rels/slide${n}.xml.rels`, rels(slideRels));
    overrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="${CT}.slide+xml"/>`);
    presentationRels.push({ id: `rId${5 + n}`, type: 'slide', target: `slides/slide${n}.xml` });
    slideIds.push(`<p:sldId id="${255 + n}" r:id="rId${5 + n}"/>`);
  });

  put(
    '[Content_Types].xml',
    `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>${overrides.join('')}</Types>`,
  );
  put('_rels/.rels', rels([{ id: 'rId1', type: 'officeDocument', target: 'ppt/presentation.xml' }]));
  put(
    'ppt/presentation.xml',
    `${XML}<p:presentation ${PML} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slideIds.join('')}</p:sldIdLst><p:sldSz cx="${emu(width)}" cy="${emu(height)}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="en-US"/></a:defPPr></p:defaultTextStyle></p:presentation>`,
  );
  put('ppt/_rels/presentation.xml.rels', rels(presentationRels));
  put('ppt/slideMasters/slideMaster1.xml', MASTER);
  put(
    'ppt/slideMasters/_rels/slideMaster1.xml.rels',
    rels([
      { id: 'rId1', type: 'slideLayout', target: '../slideLayouts/slideLayout1.xml' },
      { id: 'rId2', type: 'theme', target: '../theme/theme1.xml' },
    ]),
  );
  put('ppt/slideLayouts/slideLayout1.xml', LAYOUT);
  put(
    'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
    rels([{ id: 'rId1', type: 'slideMaster', target: '../slideMasters/slideMaster1.xml' }]),
  );
  put('ppt/theme/theme1.xml', THEME);
  put('ppt/presProps.xml', PRES_PROPS);
  put('ppt/viewProps.xml', VIEW_PROPS);
  put('ppt/tableStyles.xml', TABLE_STYLES);

  // [Content_Types].xml first, as Office writes it; pictures are already compressed.
  const names = Object.keys(files).sort(
    (a, b) => Number(b === '[Content_Types].xml') - Number(a === '[Content_Types].xml'),
  );
  return zipSync(
    Object.fromEntries(
      names.map((name) => [name, name.startsWith('ppt/media/') ? [files[name], { level: 0 }] : files[name]]),
    ),
  );
}
