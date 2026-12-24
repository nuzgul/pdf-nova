import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { styleKey } from '@/lib/pdf/local-edit';
import type { DocumentFont } from '@/lib/pdf/scan-page';
import {
  buildGroups,
  deviceFacePatch,
  documentFontChoice,
  documentPickPatch,
  fontTriggerLabel,
  MAX_RECENT,
  parseRecent,
  pushRecent,
  selectedKey,
  styleChangePatch,
  weightChangePatch,
  weightOptions,
  type PickerInput,
} from './font-picker';
import { normalizeObject, patchObject } from './lift';

const documentFont = (display: string, family: string, weight = 400, italic = false): DocumentFont => ({
  id: `${display} 1`,
  display,
  family,
  weight,
  italic,
  subsetTag: null,
  subtype: 'TrueType',
  embedded: true,
  reusable: true,
});
const upload = (id: string, name: string, weight = 400, italic = false): EmbeddedFont => ({
  id,
  name,
  bytes: new Uint8Array(0),
  subset: true,
  bold: weight >= 600,
  italic,
  weight,
});
const library = (name: string, weight = 400, italic = false): EmbeddedFont => ({
  ...upload(`${name}-${weight}`, name, weight, italic),
  library: true,
});

const input = (extra: Partial<PickerInput> = {}): PickerInput => ({
  uploads: [],
  recent: [],
  standard: true,
  query: '',
  ...extra,
});
const ids = (groups: ReturnType<typeof buildGroups>) => groups.map((g) => g.id);
const names = (groups: ReturnType<typeof buildGroups>, id: string) =>
  groups.find((g) => g.id === id)?.rows.map((r) => r.name);

describe('buildGroups', () => {
  it('lists the document fonts first, then recent, uploaded, PDF standard and library fonts', () => {
    const groups = buildGroups(
      input({
        documentFonts: [documentFont('Arial Bold', 'Arial', 700)],
        recent: ['lib:Lato'],
        uploads: [upload('u1', 'My Font')],
      }),
    );
    expect(ids(groups)).toEqual(['document', 'recent', 'uploaded', 'standard', 'library']);
    expect(names(groups, 'standard')).toEqual(['Helvetica', 'Times', 'Courier']);
    expect(names(groups, 'library')).toContain('Arimo');
    expect(groups.map((g) => g.title)).toEqual([
      'Document fonts',
      'Recently used',
      'Uploaded',
      'PDF standard',
      'PDF NOVA fonts',
    ]);
  });

  it('has no document group without a document, a loading note while it is read, and an honest empty state', () => {
    expect(ids(buildGroups(input()))).toEqual(['standard', 'library']);
    const reading = buildGroups(input({ documentFonts: null }))[0];
    expect(reading).toMatchObject({ id: 'document', rows: [], empty: expect.stringMatching(/Reading/) });
    const none = buildGroups(input({ documentFonts: [] }))[0];
    expect(none).toMatchObject({ id: 'document', rows: [], empty: 'No fonts found in this document.' });
  });

  it('offers the standard PDF fonts only where the caller can apply them', () => {
    expect(ids(buildGroups(input({ standard: false })))).toEqual(['library']);
  });

  it('shows a document font as the face it is applied with, never as the embedded program', () => {
    const [group] = buildGroups(
      input({ documentFonts: [documentFont('Calibri Bold', 'Calibri', 700), documentFont('XYZ', '')] }),
    );
    const [calibri, opaque] = group.rows;
    expect(calibri).toMatchObject({ name: 'Calibri Bold', note: 'Uses: Carlito Bold' });
    expect(calibri.face).toEqual({ family: 'Carlito', weight: 700, italic: false });
    expect(opaque.note).toMatch(/^Closest available: /);
  });

  it('marks the object’s own font as the original', () => {
    const font = documentFont('Arial', 'Arial');
    const [group] = buildGroups(input({ documentFonts: [font], exactDocumentId: font.id }));
    expect(group.rows[0].note).toBe('Original font of this text');
  });

  it('resolves recent keys against what exists now and skips the rest', () => {
    const groups = buildGroups(
      input({
        recent: ['lib:Lato', 'lib:Gone', 'std:Times', 'up:u1', 'up:u9', 'bogus'],
        uploads: [upload('u1', 'My Font')],
      }),
    );
    expect(names(groups, 'recent')).toEqual(['Lato', 'Times', 'My Font']);
    const noStandard = buildGroups(input({ recent: ['std:Times'], standard: false }));
    expect(ids(noStandard)).not.toContain('recent');
  });

  describe('search', () => {
    it('filters every group with one query and drops the groups left empty', () => {
      const groups = buildGroups(
        input({
          query: ' ar ',
          documentFonts: [documentFont('Arial', 'Arial'), documentFont('Verdana', 'Verdana')],
          uploads: [upload('u1', 'Arno Pro'), upload('u2', 'Zed')],
          recent: ['lib:Lato', 'lib:Arimo'],
        }),
      );
      expect(names(groups, 'document')).toEqual(['Arial']);
      expect(names(groups, 'recent')).toEqual(['Arimo']);
      expect(names(groups, 'uploaded')).toEqual(['Arno Pro']);
      expect(names(groups, 'standard')).toBeUndefined();
      expect(names(groups, 'library')).toContain('Arimo');
      expect(names(groups, 'library')).not.toContain('Lato');
    });

    it('finds a family by the proprietary font it stands in for, and by category', () => {
      expect(names(buildGroups(input({ query: 'calibri' })), 'library')).toEqual(['Carlito']);
      expect(names(buildGroups(input({ query: 'MONO' })), 'library')).toEqual([
        'Cousine',
        'Roboto Mono',
        'Source Code Pro',
        'Noto Sans Mono',
      ]);
    });

    it('hides the empty-state group while searching, and returns nothing for an unknown font', () => {
      expect(ids(buildGroups(input({ documentFonts: [], query: 'lato' })))).toEqual(['library']);
      expect(buildGroups(input({ documentFonts: [], query: 'zzzz' }))).toEqual([]);
    });

    it('matches Lato exactly once in the library group', () => {
      expect(names(buildGroups(input({ query: 'Lato' })), 'library')).toEqual(['Lato']);
    });
  });
});

describe('documentFontChoice', () => {
  it('uses the metric-compatible library family at the original weight', () => {
    const { choice, font } = documentFontChoice(documentFont('Arial Bold', 'Arial', 700), 'Total', []);
    expect(choice).toMatchObject({ status: 'matched', source: 'library', family: 'Arimo', weight: 700 });
    expect(font).toBe('Helvetica');
  });
  it('prefers an uploaded font of the same family', () => {
    const mine = upload('u1', 'Brandon', 400);
    const { choice } = documentFontChoice(documentFont('Brandon', 'Brandon'), 'Total', [mine]);
    expect(choice).toMatchObject({ status: 'matched', source: 'upload', upload: mine });
  });
  it('keeps a monospaced or serif original in its own category when nothing matches', () => {
    expect(documentFontChoice(documentFont('Foo Mono', 'Foo Mono'), 'x', []).font).toBe('Courier');
    expect(documentFontChoice(documentFont('Foo Serif', 'Foo Serif'), 'x', []).font).toBe('Times');
  });
});

describe('selectedKey', () => {
  it('checks the PDF’s own font, else the picked face, else the standard font', () => {
    expect(selectedKey(library('Arimo'), 'Helvetica', 'F1')).toBe('doc:F1');
    expect(selectedKey(library('Arimo'), 'Helvetica')).toBe('lib:Arimo');
    expect(selectedKey(upload('u1', 'Mine'), 'Helvetica')).toBe('up:u1');
    expect(selectedKey(undefined, 'Times')).toBe('std:Times');
    expect(selectedKey()).toBeUndefined();
  });
});

describe('recently used fonts', () => {
  it('moves a font to the front without duplicates and keeps at most MAX_RECENT', () => {
    expect(pushRecent(['lib:A', 'lib:B'], 'lib:B')).toEqual(['lib:B', 'lib:A']);
    const many = Array.from({ length: 12 }, (_, i) => `lib:F${i}`);
    const list = many.reduce<string[]>((acc, key) => pushRecent(acc, key), []);
    expect(list).toHaveLength(MAX_RECENT);
    expect(list[0]).toBe('lib:F11');
  });

  it('reads only what this code wrote', () => {
    expect(parseRecent(null)).toEqual([]);
    expect(parseRecent('not json')).toEqual([]);
    expect(parseRecent('{"a":1}')).toEqual([]);
    expect(
      parseRecent(JSON.stringify(['lib:Lato', 7, 'up:abc', 'std:Times', '<script>', 'lib:Lato'])),
    ).toEqual(['lib:Lato', 'std:Times', 'lib:Lato']);
  });

  describe('storage', () => {
    afterEach(() => {
      vi.unstubAllGlobals();
      vi.resetModules();
    });
    const fresh = async (storage: unknown) => {
      vi.resetModules();
      vi.stubGlobal('window', {
        addEventListener() {},
        ...(storage === undefined ? {} : { localStorage: storage }),
      });
      return import('./font-picker');
    };

    it('keeps the list in memory and persists library and standard fonts only', async () => {
      const store = new Map<string, string>();
      const picker = await fresh({
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => void store.set(k, v),
      });
      expect(picker.recentFonts()).toEqual([]);
      picker.rememberFont('lib:Lato');
      picker.rememberFont('up:u1');
      picker.rememberFont('std:Times');
      expect(picker.recentFonts()).toEqual(['std:Times', 'up:u1', 'lib:Lato']);
      expect(JSON.parse(store.get(picker.RECENT_KEY)!)).toEqual(['std:Times', 'lib:Lato']);
      // A new session starts from the stored list.
      const next = await fresh({ getItem: (k: string) => store.get(k) ?? null, setItem: () => {} });
      expect(next.recentFonts()).toEqual(['std:Times', 'lib:Lato']);
    });

    it('works when storage is missing or throws on every access', async () => {
      const none = await fresh(undefined);
      expect(none.recentFonts()).toEqual([]);
      none.rememberFont('lib:Lato');
      expect(none.recentFonts()).toEqual(['lib:Lato']);
      const blocked = await fresh({
        getItem: () => {
          throw new Error('blocked');
        },
        setItem: () => {
          throw new Error('blocked');
        },
      });
      expect(blocked.recentFonts()).toEqual([]);
      blocked.rememberFont('lib:Inter');
      expect(blocked.recentFonts()).toEqual(['lib:Inter']);
    });
  });
});

describe('weightOptions', () => {
  const base = { bold: false, italic: false } as const;
  it('lists only the faces a library family has', () => {
    expect(weightOptions({ ...base, embeddedFont: library('Arimo') })).toEqual({
      weights: [400, 500, 600, 700],
      current: 400,
    });
    expect(weightOptions({ ...base, embeddedFont: library('Pacifico') })).toEqual({
      weights: [400],
      current: 400,
    });
    expect(weightOptions({ ...base, embeddedFont: library('Tinos', 700), bold: true })).toEqual({
      weights: [400, 700],
      current: 700,
    });
  });
  it('lists the italic faces for an italic face and does not offer weights a family lacks', () => {
    expect(
      weightOptions({ ...base, italic: true, embeddedFont: library('Source Serif 4', 600, true) }),
    ).toEqual({
      weights: [300, 400, 600, 700],
      current: 600,
    });
    expect(weightOptions({ ...base, embeddedFont: library('Noto Sans Arabic', 800) }).weights).toEqual([
      300, 400, 500, 600, 700, 800,
    ]);
  });
  it('offers one weight for an uploaded font and for the PDF’s own font', () => {
    expect(weightOptions({ ...base, embeddedFont: upload('u1', 'Light One', 300) })).toEqual({
      weights: [300],
      current: 300,
    });
    expect(
      weightOptions({ ...base, weight: 300, fontStatus: 'exact', pdfFont: { descriptorId: 'F1' } as never }),
    ).toEqual({
      weights: [300],
      current: 300,
    });
  });
  it('offers regular and bold for the standard PDF fonts', () => {
    expect(weightOptions({ ...base })).toEqual({ weights: [400, 700], current: 400 });
    expect(weightOptions({ ...base, bold: true })).toEqual({ weights: [400, 700], current: 700 });
    expect(weightOptions({ ...base, weight: 500 })).toEqual({ weights: [400, 700], current: 400 });
  });
});

describe('fontTriggerLabel', () => {
  it('names the PDF’s own font as the original', () => {
    expect(
      fontTriggerLabel({ fontStatus: 'exact', fontLabel: 'Arial Bold', sourceFont: 'ABCDEE+Arial-BoldMT' }),
    ).toBe('Arial Bold (original)');
  });
  it('names a metric-compatible stand-in with the font it stands in for', () => {
    expect(
      fontTriggerLabel({
        fontStatus: 'matched',
        fontLabel: 'Carlito',
        sourceFont: 'ABCDEE+Calibri',
        embeddedFont: library('Carlito'),
      }),
    ).toBe('Carlito, Calibri-compatible');
    expect(
      fontTriggerLabel({
        fontStatus: 'matched',
        fontLabel: 'Arimo Bold',
        sourceFont: 'Arial-BoldMT',
        embeddedFont: library('Arimo', 700),
      }),
    ).toBe('Arimo Bold, Arial-compatible');
  });
  it('adds nothing for the same family, a standard font or an uploaded font', () => {
    const lato = { fontStatus: 'matched' as const, fontLabel: 'Lato', sourceFont: 'Lato-Regular' };
    expect(fontTriggerLabel({ ...lato, embeddedFont: library('Lato') })).toBe('Lato');
    expect(
      fontTriggerLabel({ fontStatus: 'matched', fontLabel: 'Helvetica Bold', sourceFont: 'Helvetica-Bold' }),
    ).toBe('Helvetica Bold');
  });
  it('leaves fallbacks to their note, and fonts the user picked to the face name', () => {
    expect(
      fontTriggerLabel({ fontStatus: 'fallback', fontLabel: 'Noto Sans', sourceFont: 'Gotham-Book' }),
    ).toBeUndefined();
    expect(
      fontTriggerLabel({ fontStatus: undefined, fontLabel: undefined, sourceFont: 'Arial' }),
    ).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// The Inspector's font changes (Inspector.tsx applies these patches)
// ---------------------------------------------------------------------------

/** A library face with real font bytes (objects the tests normalize are measured with them). */
const ARIMO = new Uint8Array(readFileSync('public/fonts/library/arimo/arimo-400-normal.woff'));
const face = (name: string, weight = 400, italic = false): EmbeddedFont => ({
  ...library(name, weight, italic),
  bytes: ARIMO,
});
const textObject = (over: Partial<TextObject> = {}): TextObject => ({
  id: 't1',
  type: 'text',
  page: 0,
  x: 50,
  y: 50,
  w: 200,
  h: 30,
  text: 'Hello',
  font: 'Helvetica',
  size: 12,
  color: '#000000',
  bold: false,
  italic: false,
  underline: false,
  align: 'left',
  ...over,
});
/** A stand-in for libraryFont: the face it would load, without the network. */
const loadFace = () =>
  vi.fn(async (name: string, weight: number | boolean = 400, italic = false) => {
    const w = typeof weight === 'number' ? weight : weight ? 700 : 400;
    return { ...face(name, w, italic), weight: w };
  });

describe('styleChangePatch (Bold and Italic toggles)', () => {
  it('keeps a Light or SemiBold face’s weight when only italic changes', async () => {
    for (const weight of [300, 600]) {
      const load = loadFace();
      const o = textObject({ embeddedFont: face('Inter', weight), bold: weight >= 600, weight });
      const patch = await styleChangePatch(o, o.bold, true, load);
      expect(load).toHaveBeenCalledWith('Inter', weight, true);
      expect(patch).toMatchObject({ bold: o.bold, italic: true, weight });
      expect(patch.embeddedFont).toMatchObject({ name: 'Inter', weight, italic: true });
    }
  });

  it('asks for the regular or bold face when Bold itself is toggled', async () => {
    const load = loadFace();
    const light = textObject({ embeddedFont: face('Inter', 300), weight: 300 });
    expect(await styleChangePatch(light, true, false, load)).toMatchObject({ bold: true, weight: 700 });
    expect(load).toHaveBeenLastCalledWith('Inter', true, false);
    const semi = textObject({ embeddedFont: face('Inter', 600), bold: true, weight: 600 });
    expect(await styleChangePatch(semi, false, false, load)).toMatchObject({ bold: false, weight: 400 });
    expect(load).toHaveBeenLastCalledWith('Inter', false, false);
  });

  it('sets the weight of a standard font, and refuses to fake a style on an uploaded one', async () => {
    expect(await styleChangePatch(textObject(), true, true, loadFace())).toMatchObject({
      bold: true,
      italic: true,
      weight: 700,
      fontStatus: undefined,
    });
    const uploaded = textObject({ embeddedFont: upload('u1', 'My Font') });
    await expect(styleChangePatch(uploaded, true, false, loadFace())).rejects.toThrow(/Upload the matching/);
  });

  it('is only font fields: it carries nothing else from the object it was made for', async () => {
    const o = textObject({ text: 'Typed before', embeddedFont: face('Inter', 400) });
    const patch = await styleChangePatch(o, true, false, loadFace());
    expect(Object.keys(patch).sort()).toEqual(
      ['bold', 'embeddedFont', 'fontLabel', 'fontStatus', 'italic', 'weight'].sort(),
    );
  });
});

describe('weightChangePatch', () => {
  it('loads the face of the same family and slant at that weight', async () => {
    const load = loadFace();
    const o = textObject({ embeddedFont: face('Inter', 400, true), italic: true });
    expect(await weightChangePatch(o, 600, load)).toMatchObject({ bold: true, weight: 600 });
    expect(load).toHaveBeenCalledWith('Inter', 600, true);
  });
  it('sets a standard font’s weight directly, and refuses an uploaded font', async () => {
    expect(await weightChangePatch(textObject(), 700)).toMatchObject({ bold: true, weight: 700 });
    await expect(
      weightChangePatch(textObject({ embeddedFont: upload('u1', 'My Font') }), 700),
    ).rejects.toThrow(/weight of its own file/);
  });
});

describe('a font that loads while the text is being edited', () => {
  it('is merged onto the object as it is now, so the text typed meanwhile is kept', async () => {
    const o = textObject({ text: 'Hello', embeddedFont: face('Inter', 400), weight: 400 });
    let list: TextObject[] = [o];
    // The face is still loading when the user types.
    const load = vi.fn(async (name: string, weight: number | boolean = 400, italic = false) => {
      list = [{ ...list[0], text: 'Hello, typed while loading' }];
      return { ...face(name, weight as number, italic), weight: weight as number };
    });
    const patch = await weightChangePatch(o, 300, load);

    // What the Inspector used to do: replace the object with a copy taken before the load.
    expect({ ...o, ...patch }.text).toBe('Hello');

    list = patchObject(list, o.id, patch) as TextObject[];
    expect(list[0]).toMatchObject({ text: 'Hello, typed while loading', weight: 300 });
    expect(list[0].embeddedFont).toMatchObject({ name: 'Inter', weight: 300 });
  });

  it('touches only the object it was made for, and nothing once that object is gone', () => {
    const a = textObject({ id: 'a', text: 'A' });
    const b = textObject({ id: 'b', text: 'B' });
    expect(patchObject([a, b], 'b', { weight: 300 }).map((x) => (x as TextObject).weight)).toEqual([
      undefined,
      300,
    ]);
    expect(patchObject([a], 'b', { weight: 300 })).toEqual([a]);
  });
});

describe('documentPickPatch (a document font picked in the list)', () => {
  const arial = documentFont('Arial Bold', 'Arial', 700);
  const glyphs = Object.fromEntries([...'Helo,'].map((ch, i) => [ch, [i + 1, 0.5] as const]));
  /** A text lifted from `arial`, written in it (EXACT). */
  const exact = () =>
    normalizeObject(
      textObject({
        text: 'Hello',
        sourceFont: 'ABCDEF+Arial-BoldMT',
        bold: true,
        weight: 700,
        embeddedFont: face('Arimo', 700),
        fontStatus: 'fallback',
        pdfFont: { descriptorId: arial.id, resourceName: 'F1', objectRef: '5 0 R', path: [], glyphs },
      }),
    ) as TextObject;
  const pick = (font: DocumentFont, text: string) => {
    const { font: family, choice } = documentFontChoice(font, text, []);
    return { id: font.id, font: family, choice, face: face('Arimo', choice.weight, choice.italic) };
  };
  /** Apply a patch the way the editor does. */
  const apply = (o: TextObject, patch: Partial<TextObject>) =>
    normalizeObject({ ...o, ...patch } as TextObject) as TextObject;

  it('is a no-op for the font the text is written in: it stays EXACT', () => {
    const o = exact();
    expect(o.fontStatus).toBe('exact');
    expect(documentPickPatch(o, pick(arial, o.text))).toEqual({});
  });

  it('goes back to the original font when it is picked again after another font', () => {
    let o = exact();
    // Picking a different font is a font the user chose: no status.
    o = apply(o, documentPickPatch(o, pick(documentFont('Lora', 'Lora'), o.text)));
    expect(o.fontStatus).toBeUndefined();
    // Picking the original font again goes back to it.
    o = apply(o, documentPickPatch(o, pick(arial, o.text)));
    expect(o).toMatchObject({ fontStatus: 'exact', fontLabel: expect.any(String) });
    expect(o.pdfFont?.descriptorId).toBe(arial.id);
  });

  it('uses the closest face when the original font cannot write the text', () => {
    const typed = apply(exact(), { text: 'Hello ✓' }); // a character the original font lacks
    expect(typed.fontStatus).not.toBe('exact');
    const patch = documentPickPatch(typed, pick(arial, typed.text));
    expect(patch).toMatchObject({
      fontStatus: undefined,
      embeddedFont: expect.objectContaining({ name: 'Arimo' }),
    });
  });

  it('treats a font of another document entry as an ordinary pick', () => {
    const patch = documentPickPatch(exact(), pick(documentFont('Calibri Light', 'Calibri', 300), 'Hello'));
    expect(patch).toMatchObject({ fontStatus: undefined, weight: expect.any(Number) });
  });
});

describe('fonts installed on this computer (device-fonts.ts)', () => {
  const device = (name: string, weight = 400): EmbeddedFont => ({
    ...upload(`d-${name}`, name, weight),
    bytes: ARIMO,
    device: true,
  });
  const glyphs = Object.fromEntries([...'Hel o'].map((ch, i) => [ch, [i + 1, 0.5] as const]));
  /** Text lifted from an Arial subset, its stand-in the look-alike Arimo. */
  const lifted = (text: string, over: Partial<TextObject> = {}) =>
    normalizeObject(
      textObject({
        text,
        sourceFont: 'ABCDEF+ArialMT',
        embeddedFont: face('Arimo'),
        fontStatus: 'matched',
        pdfFont: { descriptorId: 'F1', resourceName: 'F1', objectRef: '5 0 R', path: [], glyphs },
        ...over,
      }),
    ) as TextObject;

  it('lists them apart from uploads, and names them as this computer’s', () => {
    const groups = buildGroups(input({ uploads: [upload('u1', 'My Font'), device('Arial')] }));
    expect(ids(groups)).toEqual(['device', 'uploaded', 'standard', 'library']);
    expect(names(groups, 'device')).toEqual(['Arial']);
    expect(names(groups, 'uploaded')).toEqual(['My Font']);
    expect(groups[0].rows[0].note).toBe('Installed on this computer');
    expect(
      fontTriggerLabel({
        fontStatus: 'matched',
        fontLabel: 'Arial',
        sourceFont: 'ABCDEF+ArialMT',
        embeddedFont: device('Arial'),
      }),
    ).toBe('Arial (this computer)');
  });

  it('makes the installed face the stand-in of a lifted text, keeping its status', () => {
    const arial = device('Arial');
    const typed = lifted('Hellow');
    expect(typed.fontLabel).toBe('Arimo');
    const patch = deviceFacePatch(typed, [device('Arial Bold', 700), arial]);
    expect(patch).toEqual({ embeddedFont: arial, fontStatus: 'matched', fontLabel: 'Arial' });
    // Still EXACT while the PDF's own subset has every letter.
    expect(deviceFacePatch(lifted('Hello'), [arial])).toMatchObject({
      embeddedFont: arial,
      fontStatus: 'exact',
    });
    // A text edited glyph by glyph (keyed to its style, the stand-in included) stays so with the new stand-in.
    const local = lifted('Hellow');
    local.source = { text: 'Hello', lines: [], fonts: [], style: styleKey(local), limit: 300 };
    const rekeyed = { ...local, ...deviceFacePatch(local, [arial]) };
    expect(rekeyed.source!.style).toBe(styleKey(rekeyed));
    expect(rekeyed.source!.style).not.toBe(local.source.style);
  });

  it('changes nothing for a font the user picked, another family, or the face already in use', () => {
    const arial = device('Arial');
    expect(deviceFacePatch(lifted('Hellow', { fontStatus: undefined }), [arial])).toEqual({});
    expect(deviceFacePatch(lifted('Hellow'), [device('Calibri')])).toEqual({});
    expect(deviceFacePatch(lifted('Hellow', { embeddedFont: arial }), [arial])).toEqual({});
    // An upload of the same family is the user's own pick, not this computer's font.
    expect(deviceFacePatch(lifted('Hellow'), [upload('u1', 'Arial')])).toEqual({});
  });
});
