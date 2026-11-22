/**
 * Pure logic of the font picker (FontLibrary.tsx) and the Inspector's font controls: the picker's groups and
 * search, recently used fonts, the weights a face really has, and the name of the font in use. Unit tested.
 */
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import type { EmbeddedFont, FontFamily, TextObject } from '@/lib/pdf/editor-model';
import { textWeight } from '@/lib/pdf/editor-model';
import { parseFontName, weightLabel } from '@/lib/pdf/font-names';
import { styleKey } from '@/lib/pdf/local-edit';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import { closestWeight, CSS_FONT, FONT_REGISTRY, libraryFont } from './font-library';
import { coversText, fontState, resolveFont, standardFamily, type FontChoice } from './font-resolver';
import type { EditorMessages } from './messages';

/** Messages of the font picker (`fonts` section of the editor namespace); English when none are passed. */
type FontMessages = EditorMessages['fonts'];

export type PickerGroupId = 'document' | 'recent' | 'device' | 'uploaded' | 'standard' | 'library';

export interface PickerRow {
  /** Unique within the picker: "lib:Arimo", "std:Helvetica", "up:<id>" or "doc:<id>". */
  key: string;
  kind: 'document' | 'upload' | 'standard' | 'library';
  name: string;
  /** Second line: compatibility or where the font comes from. */
  note?: string;
  /** Library face the row previews itself in (fetched when the row is first shown). */
  face?: { family: string; weight: number; italic: boolean };
  /** Uploaded font (already loaded). */
  upload?: EmbeddedFont;
  /** CSS stack of a standard PDF font. */
  css?: string;
  /** Lower-case text the search looks in. */
  search: string;
}

export interface PickerGroup {
  id: PickerGroupId;
  title: string;
  rows: PickerRow[];
  /** Shown instead of rows when the group has none (only for groups worth showing empty). */
  empty?: string;
}

const compact = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// ---------------------------------------------------------------------------
// Rows
// ---------------------------------------------------------------------------

export const STANDARD_FONTS: readonly { family: FontFamily; generic: keyof FontMessages['generic'] }[] = [
  { family: 'Helvetica', generic: 'sans' },
  { family: 'Times', generic: 'serif' },
  { family: 'Courier', generic: 'monospace' },
];

export function libraryRow(name: string, t: FontMessages = en.fonts): PickerRow {
  const entry = FONT_REGISTRY.find((f) => f.name === name);
  return {
    key: `lib:${name}`,
    kind: 'library',
    name,
    note: entry?.compatibleWith.length ? fmt(t.compatible, { font: entry.compatibleWith[0] }) : undefined,
    face: { family: name, weight: 400, italic: false },
    search: [name, entry?.category, ...(entry?.compatibleWith ?? []), ...(entry?.similarTo ?? [])]
      .join(' ')
      .toLowerCase(),
  };
}

export function standardRow(family: FontFamily, t: FontMessages = en.fonts): PickerRow | undefined {
  const entry = STANDARD_FONTS.find((f) => f.family === family);
  return (
    entry && {
      key: `std:${family}`,
      kind: 'standard',
      name: family,
      note: fmt(t.builtIn, { generic: t.generic[entry.generic] }),
      css: CSS_FONT[family],
      // The English word too, so "serif" finds Times in any language.
      search: [...new Set([family, en.fonts.generic[entry.generic], t.generic[entry.generic]])]
        .join(' ')
        .toLowerCase(),
    }
  );
}

export function uploadRow(font: EmbeddedFont, t: FontMessages = en.fonts): PickerRow {
  const weight = font.weight ?? (font.bold ? 700 : 400);
  const note = font.device
    ? t.device.note
    : [weight === 400 ? 'Regular' : weightLabel(weight), font.italic ? 'Italic' : '']
        .filter(Boolean)
        .join(' ');
  return {
    key: `up:${font.id}`,
    kind: 'upload',
    name: font.name,
    note,
    upload: font,
    search: font.name.toLowerCase(),
  };
}

/** The face a font of the document is written with when picked: the closest the editor has (font-resolver.ts). */
export function documentFontChoice(
  font: DocumentFont,
  text: string,
  uploads: readonly EmbeddedFont[],
): { font: FontFamily; choice: FontChoice } {
  const family = standardFamily(`${font.family} ${font.display}`);
  const choice = resolveFont({
    sourceFont: font.family || font.display,
    weight: font.weight,
    italic: font.italic,
    font: family,
    text,
    uploads,
  });
  return { font: family, choice };
}

export function documentRow(
  font: DocumentFont,
  text: string,
  uploads: readonly EmbeddedFont[],
  exact: boolean,
  t: FontMessages = en.fonts,
): PickerRow {
  const { choice, font: family } = documentFontChoice(font, text, uploads);
  const note = exact
    ? t.originalOfText
    : fmt(choice.status === 'fallback' ? t.closestAvailable : t.uses, { font: choice.label });
  return {
    key: `doc:${font.id}`,
    kind: 'document',
    name: font.display,
    note,
    // The embedded program itself cannot be shown here: the row previews in the face it is picked as.
    ...(choice.source === 'library'
      ? { face: { family: choice.family!, weight: choice.weight, italic: choice.italic } }
      : choice.source === 'upload'
        ? { upload: choice.upload }
        : { css: CSS_FONT[family] }),
    search: `${font.display} ${font.family} ${note}`.toLowerCase(),
  };
}

// ---------------------------------------------------------------------------
// Recently used fonts: in memory, and in localStorage for the fonts that exist in every session
// ---------------------------------------------------------------------------

export const RECENT_KEY = 'pdfnow:recent-fonts';
export const MAX_RECENT = 5;
/** Only library and standard fonts survive a reload; an uploaded font is gone with its document. */
const PERSISTED = /^(lib|std):[\w .-]{1,60}$/;

/** `key` moved to the front of `list`, without duplicates, at most `max` long. */
export function pushRecent(list: readonly string[], key: string, max = MAX_RECENT): string[] {
  return [key, ...list.filter((k) => k !== key)].slice(0, max);
}

/** The stored list, or [] when it is missing or not what this code wrote. */
export function parseRecent(raw: string | null): string[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(value)
      ? value.filter((k): k is string => typeof k === 'string' && PERSISTED.test(k)).slice(0, MAX_RECENT)
      : [];
  } catch {
    return [];
  }
}

let recent: string[] | undefined;

/** Recently used font keys, newest first. Storage may be unavailable (private windows): memory then. */
export function recentFonts(): readonly string[] {
  if (!recent) {
    try {
      recent = parseRecent(window.localStorage.getItem(RECENT_KEY));
    } catch {
      recent = [];
    }
  }
  return recent;
}

export function rememberFont(key: string): void {
  recent = pushRecent(recentFonts(), key);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(recent.filter((k) => PERSISTED.test(k))));
  } catch {
    /* Kept in memory only. */
  }
}

/** The recently-used key for a face the editor resolved to. */
export function choiceKey(choice: FontChoice, font: FontFamily): string {
  return choice.source === 'library'
    ? `lib:${choice.family}`
    : choice.source === 'upload'
      ? `up:${choice.upload!.id}`
      : `std:${font}`;
}

// ---------------------------------------------------------------------------
// Groups and search
// ---------------------------------------------------------------------------

export interface PickerInput {
  /** Fonts of the open document; undefined = no document (no group), null = still being read. */
  documentFonts?: readonly DocumentFont[] | null;
  /** Text of the object being styled, for the character coverage of the document fonts' stand-ins. */
  documentText?: string;
  /** Id of the document font the object is written with (EXACT). */
  exactDocumentId?: string;
  uploads: readonly EmbeddedFont[];
  recent: readonly string[];
  /** Offer the three standard PDF fonts. */
  standard: boolean;
  query: string;
  /** The picker's strings in the page language (English when omitted). */
  messages?: FontMessages;
}

/**
 * The picker's groups, in order: Document fonts (when a document is open), Recently used, Uploaded, PDF
 * standard, PDF NOVA fonts. One query filters every group; groups left without rows disappear.
 */
export function buildGroups(input: PickerInput): PickerGroup[] {
  const { documentFonts, uploads, query } = input;
  const t = input.messages ?? en.fonts;
  const q = query.trim().toLowerCase();
  const text = input.documentText ?? '';
  const standard = input.standard ? STANDARD_FONTS.map((f) => standardRow(f.family, t)!) : [];
  const recentRows = input.recent
    .map((key): PickerRow | undefined => {
      const [kind, ...rest] = key.split(':');
      const id = rest.join(':');
      if (kind === 'lib') return FONT_REGISTRY.some((f) => f.name === id) ? libraryRow(id, t) : undefined;
      if (kind === 'std') return input.standard ? standardRow(id as FontFamily, t) : undefined;
      const upload = kind === 'up' ? uploads.find((u) => u.id === id) : undefined;
      return upload && uploadRow(upload, t);
    })
    .filter((row): row is PickerRow => !!row);
  const groups: PickerGroup[] = [
    ...(documentFonts === undefined
      ? []
      : [
          {
            id: 'document' as const,
            title: t.groups.document,
            rows: (documentFonts ?? []).map((f) =>
              documentRow(f, text, uploads, input.exactDocumentId === f.id, t),
            ),
            empty: documentFonts === null ? t.readingDocument : t.noDocumentFonts,
          },
        ]),
    { id: 'recent', title: t.groups.recent, rows: recentRows },
    {
      id: 'device',
      title: t.groups.device,
      rows: uploads.filter((u) => u.device).map((u) => uploadRow(u, t)),
    },
    {
      id: 'uploaded',
      title: t.groups.uploaded,
      rows: uploads.filter((u) => !u.device).map((u) => uploadRow(u, t)),
    },
    { id: 'standard', title: t.groups.standard, rows: standard },
    { id: 'library', title: t.groups.library, rows: FONT_REGISTRY.map((f) => libraryRow(f.name, t)) },
  ];
  return groups
    .map((g) => (q ? { ...g, rows: g.rows.filter((r) => r.search.includes(q)) } : g))
    .filter((g) => g.rows.length > 0 || (!q && !!g.empty));
}

/** The row to check: the PDF's own font (EXACT), else the picked library or uploaded face, else a standard font. */
export function selectedKey(
  value?: Pick<EmbeddedFont, 'id' | 'name' | 'library'>,
  standard?: FontFamily,
  exactDocumentId?: string,
): string | undefined {
  if (exactDocumentId) return `doc:${exactDocumentId}`;
  if (value) return value.library ? `lib:${value.name}` : `up:${value.id}`;
  return standard && `std:${standard}`;
}

// ---------------------------------------------------------------------------
// Weight and the name of the font in use
// ---------------------------------------------------------------------------

type FaceState = Pick<TextObject, 'embeddedFont' | 'bold' | 'italic' | 'weight' | 'fontStatus' | 'pdfFont'>;

/**
 * The weights the object's font really has, and the one it uses: a library family's static faces, the one
 * face of an uploaded font or of the PDF's own font, or regular and bold for the standard PDF fonts.
 */
export function weightOptions(o: FaceState): { weights: number[]; current: number } {
  const wanted = textWeight(o);
  const face = o.embeddedFont;
  let weights: readonly number[];
  if (o.fontStatus === 'exact' && o.pdfFont) weights = [wanted];
  else if (face?.library) {
    const entry = FONT_REGISTRY.find((f) => f.name === face.name);
    const faces = face.italic ? entry?.italicWeights : entry?.weights;
    weights = faces?.length ? faces : [face.weight ?? wanted];
  } else if (face) weights = [face.weight ?? (face.bold ? 700 : 400)];
  else weights = [400, 700];
  return { weights: [...weights], current: closestWeight(weights, face?.weight ?? wanted) };
}

export const weightOptionLabel = (weight: number) => `${weightLabel(weight)} (${weight})`;

/**
 * Name of the font in use for the picker's button, when it is more than the picked face's name: the PDF's own
 * font ("Arial Bold (original)"), or its metric-compatible stand-in ("Carlito, Calibri-compatible").
 * A closest-available fallback is explained by a note instead, and a font the user picked has no status.
 */
export function fontTriggerLabel(
  o: Pick<TextObject, 'fontStatus' | 'fontLabel' | 'embeddedFont' | 'sourceFont'>,
  t: FontMessages = en.fonts,
): string | undefined {
  if (!o.fontLabel) return undefined;
  if (o.fontStatus === 'exact') return fmt(t.original, { font: o.fontLabel });
  if (o.fontStatus !== 'matched') return undefined;
  const face = o.embeddedFont;
  if (face?.device) return fmt(t.triggerDevice, { font: o.fontLabel });
  const entry = face?.library ? FONT_REGISTRY.find((f) => f.name === face.name) : undefined;
  const original = compact(parseFontName(o.sourceFont ?? '').family);
  const compatible = entry?.compatibleWith.find((c) => compact(c) === original);
  return compatible ? fmt(t.triggerCompatible, { font: o.fontLabel, compatible }) : o.fontLabel;
}

// ---------------------------------------------------------------------------
// What a font change sets on a text object
//
// These return only the font fields. The Inspector applies them to the object as it is when the change is
// ready (patchObject in lift.ts): a face loads over the network, and text typed meanwhile must survive it.
// ---------------------------------------------------------------------------

/**
 * A font the user picks replaces the one the text was lifted from: the text no longer claims to be written in
 * it. `pdfFont` stays as the text's origin, so picking that font again can restore it (documentPickPatch).
 */
export const PICKED = { fontStatus: undefined, fontLabel: undefined } as const;

/**
 * Fonts of this computer were just added (device-fonts.ts): a text lifted from the page, still in the font the
 * resolver chose, takes the installed face of its own family as the stand-in for letters its subset lacks, with
 * the status that face earns (fontState). Nothing changes for a font the user picked or when no face matches.
 */
export function deviceFacePatch(o: TextObject, uploads: readonly EmbeddedFont[]): Partial<TextObject> {
  if (!o.sourceFont || !o.fontStatus) return {};
  const choice = resolveFont({
    sourceFont: o.sourceFont,
    weight: textWeight(o),
    italic: o.italic,
    font: o.font,
    text: o.text,
    uploads,
  });
  const face = choice.upload;
  if (!face?.device || face === o.embeddedFont) return {};
  const next = { ...o, embeddedFont: face };
  return {
    embeddedFont: face,
    ...fontState(next),
    // Only the stand-in for new letters changes, at the same weight and slant: the original glyphs stay valid, so a
    // text still edited glyph by glyph (local-edit.ts, keyed to its style) stays so.
    ...(o.source && styleKey(o) === o.source.style ? { source: { ...o.source, style: styleKey(next) } } : {}),
  };
}

/** Bold or italic toggled. The face keeps its own weight (Light, SemiBold) unless Bold itself changed. */
export async function styleChangePatch(
  o: Pick<TextObject, 'embeddedFont' | 'bold'>,
  bold: boolean,
  italic: boolean,
  load: typeof libraryFont = libraryFont,
): Promise<Partial<TextObject>> {
  const face = o.embeddedFont;
  if (!face) return { bold, italic, weight: bold ? 700 : 400, ...PICKED };
  if (!face.library) throw new Error(en.fontErrors.syntheticStyle);
  const next = await load(face.name, bold === o.bold ? (face.weight ?? bold) : bold, italic);
  return { bold, italic, embeddedFont: next, weight: next.weight, ...PICKED };
}

/** Another real face of the same family picked in the weight select. */
export async function weightChangePatch(
  o: Pick<TextObject, 'embeddedFont'>,
  weight: number,
  load: typeof libraryFont = libraryFont,
): Promise<Partial<TextObject>> {
  const face = o.embeddedFont;
  if (!face) return { bold: weight >= 600, weight, ...PICKED };
  if (!face.library) throw new Error(en.fontErrors.uploadedWeight);
  const next = await load(face.name, weight, face.italic);
  return { bold: next.weight >= 600, embeddedFont: next, weight: next.weight, ...PICKED };
}

/**
 * A font of the document picked in the list. The font the text is written with, or was lifted from, is not
 * swapped for the stand-in the other rows apply: while it has every character the text keeps it (nothing to
 * change when it is in use already) or goes back to it (EXACT, as the resolver decides). Any other font is
 * the closest face the editor has, as a font the user chose.
 */
export function documentPickPatch(
  o: TextObject,
  pick: { id: string; font: FontFamily; choice: FontChoice; face?: EmbeddedFont },
): Partial<TextObject> {
  const face = {
    font: pick.font,
    embeddedFont: pick.face,
    bold: pick.choice.weight >= 600,
    italic: pick.choice.italic,
    weight: pick.choice.weight,
    styleWarning: undefined,
  };
  if (o.pdfFont?.descriptorId === pick.id && coversText(o, o.text))
    return o.fontStatus === 'exact' ? {} : { ...face, ...fontState({ ...o, fontStatus: 'fallback' }) };
  return { ...face, ...PICKED };
}
