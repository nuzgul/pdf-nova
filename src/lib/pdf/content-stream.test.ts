import { describe, expect, it } from 'vitest';
import {
  colorHex,
  interpretContent,
  mul,
  tokenizeContent,
  type FontMetrics,
  type InterpretOptions,
  type Operand,
  type PdfDictToken,
  type PdfStringToken,
} from './content-stream';

const enc = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);
const dec = (b: Uint8Array) => String.fromCharCode(...b);
const str = (v: Operand) => dec((v as PdfStringToken).bytes);
const ops = (s: string) => tokenizeContent(enc(s)).ops;

/** Every code is one byte and half an em wide. */
const halfEm: FontMetrics = {
  codes: (bytes) => Array.from(bytes, (code) => ({ code, length: 1 })),
  width: () => 0.5,
};
const twoByte: FontMetrics = {
  codes: (bytes) => {
    const out = [];
    for (let i = 0; i + 1 < bytes.length; i += 2)
      out.push({ code: (bytes[i] << 8) | bytes[i + 1], length: 2 });
    return out;
  },
  width: () => 1,
};
const run = (s: string, options: InterpretOptions = {}) => interpretContent(enc(s), options);

describe('tokenizeContent', () => {
  it('reads numbers leniently, like pdf.js', () => {
    const [op] = ops('1 -2 +3 .5 -.5 4. 0012 --6 1.2.3 Foo');
    expect(op.op).toBe('Foo');
    expect(op.args).toEqual([1, -2, 3, 0.5, -0.5, 4, 12, -6, 1.2, 0.3]);
    expect(ops('12Tj')).toMatchObject([{ op: 'Tj', args: [12] }]);
  });

  it('reads decimals exactly as parseFloat does, so they are written back unchanged', () => {
    const values = ['0.102', '0.3', '12.345', '-0.007', '612.0001'];
    expect(ops(`${values.join(' ')} X`)[0].args).toEqual(values.map(Number));
  });

  it('keeps a number with hundreds of fraction digits finite (it used to overflow to NaN)', () => {
    const [a, b] = ops(`1.${'0'.repeat(320)} 0.${'5'.repeat(400)} X`)[0].args;
    expect(a).toBe(1);
    expect(b).toBeCloseTo(0.555555555555555, 14);
  });

  it('decodes names, booleans and null', () => {
    const [op] = ops('/F#31 /A#20B /# /Ab#zz true false null X');
    expect(op.args).toEqual([
      { type: 'name', name: 'F1' },
      { type: 'name', name: 'A B' },
      { type: 'name', name: '#' },
      { type: 'name', name: 'Ab#zz' },
      true,
      false,
      null,
    ]);
  });

  it('decodes literal string escapes, nesting, octal and line ends', () => {
    const [op] = ops('(a\\(b\\)c\\\\d\\n\\r\\t\\b\\f\\101\\7\\0123\\q(nested (deep)) end) Tj');
    expect(str(op.args[0])).toBe('a(b)c\\d\n\r\t\b\fA\u0007\n3q(nested (deep)) end');
    expect(str(ops('(ab\\\r\ncd\\\nef) Tj')[0].args[0])).toBe('abcdef');
    expect(str(ops('(a\r\nb\rc) Tj')[0].args[0])).toBe('a\nb\nc');
    expect(str(ops('(\\777) Tj')[0].args[0])).toBe('ÿ');
  });

  it('decodes hex strings, ignoring whitespace and padding odd digits', () => {
    const [op] = ops('<48 65 6C6c 6> Tj');
    expect(str(op.args[0])).toBe('Hell`');
    expect((op.args[0] as PdfStringToken).hex).toBe(true);
    expect(str(ops('<> Tj')[0].args[0])).toBe('');
  });

  it('builds arrays and dictionaries', () => {
    const [bdc, tj] = ops('/Span <</MCID 3 /Alt (x) /K [1 [2] <</A 1>>]>> BDC [(A) -120 (B)] TJ');
    expect(bdc.op).toBe('BDC');
    const dict = bdc.args[1] as PdfDictToken;
    expect(dict.entries.get('MCID')).toBe(3);
    expect(str(dict.entries.get('Alt')!)).toBe('x');
    expect((dict.entries.get('K') as Operand[])[1]).toEqual([2]);
    const array = tj.args[0] as Operand[];
    expect(array.map((v) => (typeof v === 'number' ? v : str(v)))).toEqual(['A', -120, 'B']);
  });

  it('skips comments', () => {
    expect(ops('% (x) Tj\n(a) Tj %tail\r(b) Tj').map((o) => str(o.args[0]))).toEqual(['a', 'b']);
  });

  it('records byte ranges that slice back to the operator', () => {
    const source = 'BT\n/F1 12 Tf  100 700 Td [(Hel) 20 (lo)] TJ ET';
    const [, tf, , tj] = ops(source);
    expect(source.slice(tf.start, tf.end)).toBe('/F1 12 Tf');
    expect(source.slice(tj.start, tj.end)).toBe('[(Hel) 20 (lo)] TJ');
    const lo = (tj.args[0] as Operand[])[2] as PdfStringToken;
    expect(source.slice(lo.start, lo.end)).toBe('(lo)');
    expect(tj.index).toBe(3);
  });

  it('skips inline image data even when it contains "EI"', () => {
    const data = [0x00, 0x20, 0x45, 0x49, 0x20, 0xff, 0x80, 0x45, 0x49, 0x0a, 0x01];
    const source = new Uint8Array([
      ...enc('q BI /W 2 /H 2 /BPC 8 /CS /G /F [/AHx] ID '),
      ...data,
      ...enc(' EI Q BT /F1 9 Tf (after) Tj ET'),
    ]);
    const { ops: list } = tokenizeContent(source);
    expect(list.map((o) => o.op)).toEqual(['q', 'BI', 'Q', 'BT', 'Tf', 'Tj', 'ET']);
    const bi = list[1];
    expect((bi.args[0] as PdfDictToken).entries.get('W')).toBe(2);
    expect(dec(source.slice(bi.start, bi.end))).toMatch(/^BI [\s\S]* EI$/);
    expect(str(list[5].args[0])).toBe('after');
  });

  it('uses /L to find the end of inline image data', () => {
    const source = new Uint8Array([...enc('BI /L 4 ID '), 0x20, 0x45, 0x49, 0x20, ...enc('\nEI (x) Tj')]);
    const list = tokenizeContent(source).ops;
    expect(list.map((o) => o.op)).toEqual(['BI', 'Tj']);
  });

  it('survives an inline image without EI or ID', () => {
    expect(ops('BI /W 1 ID ÿþ').map((o) => o.op)).toEqual(['BI']);
    expect(ops('BI /W 1 (a) Tj').map((o) => o.op)).toEqual(['BI', 'Tj']);
  });

  it('tolerates unbalanced and stray delimiters', () => {
    const list = ops(') } { >> ] [(a) (b) TJ (c) Tj [ << /K 1 Tf');
    expect(list.map((o) => o.op)).toEqual(['TJ', 'Tj', 'Tf']);
    expect((list[0].args[0] as Operand[]).map(str)).toEqual(['a', 'b']);
    expect(ops('(unterminated')).toEqual([]);
    // An unterminated string swallows the rest of the stream, operators included.
    expect(ops('(open) Tj (open Tj')).toHaveLength(1);
  });

  it('bounds nesting, operands and operator count', () => {
    const deep = tokenizeContent(enc('['.repeat(100_000) + ' 1 ' + ']'.repeat(100_000) + ' X'), {
      maxDepth: 8,
    });
    expect(deep.ops.map((o) => o.op)).toEqual(['X']);
    let depth = 0;
    for (let v: Operand = deep.ops[0].args[0]; Array.isArray(v); v = v[0]) depth++;
    expect(depth).toBe(8);
    expect(tokenizeContent(enc('1 '.repeat(1000) + 'X'), { maxArgs: 10 }).ops[0].args).toHaveLength(10);
    const capped = tokenizeContent(enc('q '.repeat(1000)), { maxOps: 10 });
    expect(capped.ops).toHaveLength(10);
    expect(capped.truncated).toBe(true);
  });
});

describe('interpretContent', () => {
  it('reports font, size and the text-space → user-space matrix', () => {
    const { shows } = run('BT /F1 12 Tf 100 700 Td (Hello) Tj ET');
    expect(shows).toHaveLength(1);
    expect(shows[0]).toMatchObject({
      op: 'Tj',
      font: 'F1',
      size: 12,
      matrix: [12, 0, 0, 12, 100, 700],
      origin: [100, 700],
      hScale: 100,
      renderMode: 0,
      btIndex: 0,
      etIndex: 4,
      opIndex: 3,
    });
    expect(dec(shows[0].bytes)).toBe('Hello');
    expect(shows[0].endPoint).toBeNull();
    expect(shows[0].glyphs).toBeNull();
  });

  it('tracks text state operators', () => {
    const [s] = run('BT /F2 9.5 Tf 1.5 Tc 3 Tw 80 Tz 14 TL 2 Ts 3 Tr (x) Tj ET').shows;
    expect(s).toMatchObject({
      font: 'F2',
      size: 9.5,
      charSpacing: 1.5,
      wordSpacing: 3,
      hScale: 80,
      leading: 14,
      rise: 2,
      renderMode: 3,
    });
    expect(s.matrix).toEqual([9.5 * 0.8, 0, 0, 9.5, 0, 2]);
  });

  it('moves lines with Td, TD, T*, \' and "', () => {
    const { shows } = run(
      'BT /F1 10 Tf 14 TL 50 500 Td (a) Tj T* (b) Tj (c) \' 2 1 (d) " 0 -20 TD (e) Tj T* (f) Tj ET',
    );
    expect(shows.map((s) => s.origin)).toEqual([
      [50, 500],
      [50, 486],
      [50, 472],
      [50, 458],
      [50, 438],
      [50, 418],
    ]);
    expect(shows.map((s) => s.op)).toEqual(['Tj', 'Tj', "'", '"', 'Tj', 'Tj']);
    expect(shows[3]).toMatchObject({ wordSpacing: 2, charSpacing: 1 });
    expect(shows[5].leading).toBe(20);
  });

  it('resets Tm at BT and applies Tm absolutely', () => {
    const { shows } = run('BT 10 10 Td (a) Tj ET BT (b) Tj 0 1 -1 0 300 400 Tm 5 0 Td (c) Tj ET');
    expect(shows[0].origin).toEqual([10, 10]);
    expect(shows[1].origin).toEqual([0, 0]);
    // Rotated 90°: Td moves along the rotated x axis.
    expect(shows[2].textMatrix).toEqual([0, 1, -1, 0, 300, 405]);
  });

  it('applies cm with q/Q and survives unbalanced or excessive nesting', () => {
    const { shows } = run(
      'q 2 0 0 2 10 10 cm BT /F1 5 Tf 1 1 Td (x) Tj ET Q Q Q BT /F1 5 Tf (y) Tj ET ' +
        'q '.repeat(500) +
        '1 0 0 1 7 7 cm ' +
        'Q '.repeat(500) +
        'BT (z) Tj ET',
      { maxStack: 16 },
    );
    expect(shows[0].matrix).toEqual([10, 0, 0, 10, 12, 12]);
    expect(shows[1].origin).toEqual([0, 0]);
    expect(shows[2].origin).toEqual([0, 0]);
  });

  it('keeps fill and stroke colours with their spaces', () => {
    const { shows } = run(
      [
        'BT /F1 9 Tf',
        '0.25 g (gray) Tj',
        '1 0 0 rg (rgb) Tj',
        '0 1 1 0 k 0 0 1 RG (cmyk) Tj',
        '/DeviceRGB cs 0 0 1 sc (sc) Tj',
        '/CS0 cs 0.2 0.4 0.6 scn (icc) Tj',
        '/Sep cs 0.7 scn (sep) Tj',
        '/Pattern cs /P0 scn (pattern) Tj',
        'ET',
      ].join('\n'),
      { colorSpace: (name) => (name === 'CS0' ? 'rgb' : null) },
    );
    const fills = Object.fromEntries(shows.map((s) => [dec(s.bytes), s.fill]));
    expect(fills.gray).toEqual({ space: 'gray', comps: [0.25], hex: '#404040' });
    expect(fills.rgb).toEqual({ space: 'rgb', comps: [1, 0, 0], hex: '#ff0000' });
    expect(fills.cmyk).toEqual({ space: 'cmyk', comps: [0, 1, 1, 0], hex: '#ff2e17' });
    expect(shows[2].stroke).toMatchObject({ space: 'rgb', hex: '#0000ff' });
    expect(fills.sc).toEqual({ space: 'rgb', comps: [0, 0, 1], hex: '#0000ff' });
    expect(fills.icc).toEqual({ space: 'rgb', comps: [0.2, 0.4, 0.6], hex: '#336699', name: 'CS0' });
    expect(fills.sep).toEqual({ space: 'other', comps: [0.7], hex: null, name: 'Sep' });
    expect(fills.pattern).toMatchObject({ space: 'other', hex: null });
  });

  it('restores colour and text state on Q', () => {
    const { shows } = run('1 0 0 rg BT /F1 10 Tf q 0 g /F2 20 Tf 5 Tc (in) Tj Q (out) Tj ET');
    expect(shows[0]).toMatchObject({ font: 'F2', size: 20, charSpacing: 5, fill: { hex: '#000000' } });
    expect(shows[1]).toMatchObject({ font: 'F1', size: 10, charSpacing: 0, fill: { hex: '#ff0000' } });
  });

  it('reads fill alpha from gs through the callback', () => {
    const { shows } = run('/GS1 gs BT (a) Tj ET /GS2 gs BT (b) Tj ET', {
      extGState: (name) => (name === 'GS1' ? { ca: 0.5, CA: 0.25 } : { ca: 7 }),
    });
    expect(shows[0]).toMatchObject({ alpha: 0.5, strokeAlpha: 0.25 });
    expect(shows[1].alpha).toBe(1);
  });

  it('positions every glyph from font widths, Tc, Tw (single-byte 32 only) and Tz', () => {
    const font = (name: string) => (name === 'F1' ? halfEm : twoByte);
    const [s] = run('BT /F1 10 Tf 1 Tc 2 Tw 100 200 Td (a b) Tj ET', { font }).shows;
    expect(s.glyphs!.map((g) => [g.code, g.x, g.advance])).toEqual([
      [97, 100, 6],
      [32, 106, 8],
      [98, 114, 6],
    ]);
    expect(s.endPoint).toEqual([120, 200]);

    const [scaled] = run('BT /F1 10 Tf 50 Tz (ab) Tj ET', { font }).shows;
    expect(scaled.glyphs!.map((g) => g.x)).toEqual([0, 2.5]);

    // Two-byte code 0x0020 is not a word space.
    const [cid] = run('BT /F2 10 Tf 5 Tw <00200041> Tj ET', { font }).shows;
    expect(cid.glyphs!.map((g) => [g.code, g.x, g.length, g.offset])).toEqual([
      [0x20, 0, 2, 0],
      [0x41, 10, 2, 2],
    ]);
  });

  it('applies TJ kerning and keeps each element', () => {
    const source = 'BT /F1 10 Tf [(A) -1000 (B) 500 <43>] TJ ET';
    const [s] = run(source, { font: () => halfEm }).shows;
    expect(s.glyphs!.map((g) => [g.x, g.part])).toEqual([
      [0, 0],
      [15, 2],
      [15, 4],
    ]);
    expect(s.parts.map((p) => (p.kind === 'adjust' ? p.value : dec(p.bytes)))).toEqual([
      'A',
      -1000,
      'B',
      500,
      'C',
    ]);
    const c = s.parts[4];
    expect(c.kind === 'string' && source.slice(c.start, c.end)).toBe('<43>');
    expect(dec(s.bytes)).toBe('ABC');
    expect(s.endPoint).toEqual([20, 0]);
  });

  it('includes the rise in glyph origins and the CTM in all positions', () => {
    const [s] = run('0 1 -1 0 500 0 cm BT /F1 10 Tf 3 Ts 20 30 Td (ab) Tj ET', { font: () => halfEm }).shows;
    // User x = 500 - (30 + 3), y = 20 (+5 for the second glyph).
    expect(s.origin).toEqual([467, 20]);
    expect(s.glyphs!.map((g) => [g.x, g.y])).toEqual([
      [467, 20],
      [467, 25],
    ]);
  });

  it('follows form XObjects with their matrix up to the depth limit', () => {
    const form = {
      content: enc('BT /F9 8 Tf 1 2 Td (in form) Tj ET /Fm0 Do /Im1 Do'),
      matrix: [1, 0, 0, 1, 100, 100],
    };
    const result = run('q 2 0 0 2 0 0 cm /Fm0 Do Q BT /F1 5 Tf (page) Tj ET', {
      xobject: (name) => (name === 'Fm0' ? form : name === 'Im1' ? 'image' : null),
      maxDepth: 2,
    });
    const inForm = result.shows.filter((s) => dec(s.bytes) === 'in form');
    expect(inForm.map((s) => s.path)).toEqual([['Fm0'], ['Fm0', 'Fm0']]);
    expect(inForm[0]).toMatchObject({ font: 'F9', origin: [202, 204], matrix: [16, 0, 0, 16, 202, 204] });
    expect(inForm[1].origin).toEqual([402, 404]);
    expect(result.shows.at(-1)).toMatchObject({ path: [], origin: [0, 0], size: 5 });
    expect(result.xobjects.map((x) => [x.name, x.kind, x.expanded, x.path.length])).toEqual([
      ['Fm0', 'form', true, 0],
      ['Fm0', 'form', true, 1],
      ['Fm0', 'form', false, 2],
      ['Im1', 'image', false, 2],
      ['Im1', 'image', false, 1],
    ]);
  });

  it('isolates graphics state changes made inside a form', () => {
    const form = { content: enc('1 0 0 rg 9 0 0 9 0 0 cm') };
    const [s] = run('/Fm0 Do BT (x) Tj ET', { xobject: () => form }).shows;
    expect(s.fill.hex).toBe('#000000');
    expect(s.ctm).toEqual([1, 0, 0, 1, 0, 0]);
  });

  it('never lets a throwing callback escape', () => {
    const boom = () => {
      throw new Error('boom');
    };
    const result = run('/G gs /C cs BT /F1 9 Tf (x) Tj ET /X Do', {
      font: boom,
      extGState: boom,
      colorSpace: boom,
      xobject: boom,
    });
    expect(result.shows).toHaveLength(1);
    const broken: FontMetrics = { codes: boom, width: boom };
    expect(run('BT /F1 9 Tf (x) Tj ET', { font: () => broken }).shows[0].glyphs).toEqual([]);
    const badWidth: FontMetrics = { codes: halfEm.codes, width: boom };
    expect(run('BT /F1 9 Tf (x) Tj ET', { font: () => badWidth }).shows[0].glyphs![0].advance).toBe(0);
  });

  it('shares one op budget across forms', () => {
    const form = { content: enc('q Q '.repeat(1000) + '/Fm0 Do') };
    const result = run('/Fm0 Do', { xobject: () => form, maxDepth: 50, maxOps: 3000 });
    expect(result.truncated).toBe(true);
    expect(result.opCount).toBeLessThanOrEqual(3000);
  });

  it('marks shows of an unterminated BT and shows outside BT', () => {
    const { shows } = run('(loose) Tj BT (open) Tj');
    expect(shows.map((s) => [s.btIndex, s.etIndex])).toEqual([
      [-1, -1],
      [1, -1],
    ]);
  });
});

describe('helpers', () => {
  it('multiplies matrices in PDF order', () => {
    expect(mul([1, 0, 0, 1, 10, 20], [2, 0, 0, 3, 5, 5])).toEqual([2, 0, 0, 3, 25, 65]);
  });
  it('converts device colours to hex', () => {
    expect(colorHex('gray', [1])).toBe('#ffffff');
    expect(colorHex('cmyk', [0, 0, 0, 1])).toBe('#2c2e35'); // as pdf.js renders it
    expect(colorHex('cmyk', [1, 0, 0, 0])).toBe('#00b9f2');
    expect(colorHex('cmyk', [0, 0, 0, 0])).toBe('#ffffff');
    expect(colorHex('rgb', [2, -1, NaN])).toBe('#ff0000');
    expect(colorHex('other', [1])).toBeNull();
    expect(colorHex('rgb', [1])).toBeNull();
  });
});

describe('fuzz: hostile content never throws and stays bounded', () => {
  let seed = 12345;
  const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)];

  it('random bytes', () => {
    const started = Date.now();
    for (let i = 0; i < 300; i++) {
      const bytes = Uint8Array.from({ length: Math.floor(rand() * 4096) }, () => Math.floor(rand() * 256));
      const result = interpretContent(bytes, { font: () => halfEm, xobject: () => ({ content: bytes }) });
      expect(result.opCount).toBeLessThanOrEqual(bytes.length * 4 + 1);
    }
    expect(Date.now() - started).toBeLessThan(15_000);
  });

  it('random token soup', () => {
    const tokens = [
      'BT',
      'ET',
      'q',
      'Q',
      '(',
      ')',
      '\\',
      '[',
      ']',
      '<<',
      '>>',
      '<',
      '>',
      '/F1',
      '/Fm0',
      '1',
      '-2.5',
      '0',
      '1e9',
      'Tj',
      'TJ',
      "'",
      '"',
      'Tf',
      'Td',
      'TD',
      'Tm',
      'T*',
      'cm',
      'Tc',
      'Tw',
      'Tz',
      'TL',
      'Ts',
      'Tr',
      'g',
      'rg',
      'k',
      'cs',
      'scn',
      'gs',
      'Do',
      'BI',
      'ID',
      'EI',
      '%',
      '\n',
      ' ',
      '{',
      '}',
      '#',
      'ÿ',
    ];
    const started = Date.now();
    for (let i = 0; i < 300; i++) {
      const source = Array.from({ length: Math.floor(rand() * 600) }, () => pick(tokens)).join(
        pick([' ', '', '\n']),
      );
      const content = enc(source);
      expect(() =>
        interpretContent(content, {
          font: () => (rand() < 0.5 ? halfEm : twoByte),
          extGState: () => ({ ca: rand() }),
          colorSpace: () => pick(['gray', 'rgb', 'cmyk', 'other'] as const),
          xobject: () => ({ content, matrix: [1, 0, 0, 1, 1, 1] }),
          maxDepth: 4,
          maxOps: 20_000,
        }),
      ).not.toThrow();
    }
    expect(Date.now() - started).toBeLessThan(15_000);
  });

  it('pathological inputs finish quickly', () => {
    const started = Date.now();
    const big = 1 << 20;
    for (const source of [
      '['.repeat(big),
      '('.repeat(big),
      '<'.repeat(big),
      'q '.repeat(big / 2),
      '9'.repeat(big),
      '/'.repeat(big),
      'x'.repeat(big),
      'BI ID ' + 'E'.repeat(big),
    ]) {
      expect(() => interpretContent(enc(source))).not.toThrow();
    }
    expect(Date.now() - started).toBeLessThan(15_000);
  });
});
