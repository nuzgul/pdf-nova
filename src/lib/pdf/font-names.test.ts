import { describe, expect, it } from 'vitest';
import { parseFontName, weightLabel } from './font-names';

// [raw, family, weight, italic, display, stretch?]
const CASES: [string, string, number, boolean, string, string?][] = [
  ['ArialMT', 'Arial', 400, false, 'Arial'],
  ['Arial-BoldMT', 'Arial', 700, false, 'Arial Bold'],
  ['Arial-ItalicMT', 'Arial', 400, true, 'Arial Italic'],
  ['Arial-BoldItalicMT', 'Arial', 700, true, 'Arial Bold Italic'],
  ['ABCDEE+Arial-BoldMT', 'Arial', 700, false, 'Arial Bold'],
  ['Arial,Bold', 'Arial', 700, false, 'Arial Bold'],
  ['Arial,BoldItalic', 'Arial', 700, true, 'Arial Bold Italic'],
  ['Arial-Black', 'Arial', 900, false, 'Arial Black'],
  ['ArialNarrow', 'Arial', 400, false, 'Arial Narrow', 'condensed'],
  ['ArialNarrow-Bold', 'Arial', 700, false, 'Arial Narrow Bold', 'condensed'],
  ['ArialUnicodeMS', 'Arial Unicode MS', 400, false, 'Arial Unicode MS'],
  ['TimesNewRomanPSMT', 'Times New Roman', 400, false, 'Times New Roman'],
  ['TimesNewRomanPS-BoldMT', 'Times New Roman', 700, false, 'Times New Roman Bold'],
  ['TimesNewRomanPS-BoldItalicMT', 'Times New Roman', 700, true, 'Times New Roman Bold Italic'],
  ['TimesNewRoman,Italic', 'Times New Roman', 400, true, 'Times New Roman Italic'],
  ['Times-Roman', 'Times', 400, false, 'Times'],
  ['Times-BoldItalic', 'Times', 700, true, 'Times Bold Italic'],
  ['CourierNewPSMT', 'Courier New', 400, false, 'Courier New'],
  ['CourierNewPS-BoldItalicMT', 'Courier New', 700, true, 'Courier New Bold Italic'],
  ['Courier-BoldOblique', 'Courier', 700, true, 'Courier Bold Italic'],
  ['Helvetica', 'Helvetica', 400, false, 'Helvetica'],
  ['Helvetica-Oblique', 'Helvetica', 400, true, 'Helvetica Italic'],
  ['HelveticaNeue-Medium', 'Helvetica Neue', 500, false, 'Helvetica Neue Medium'],
  ['HelveticaNeue-UltraLightItalic', 'Helvetica Neue', 200, true, 'Helvetica Neue ExtraLight Italic'],
  ['Calibri', 'Calibri', 400, false, 'Calibri'],
  ['Calibri-Light', 'Calibri', 300, false, 'Calibri Light'],
  ['BCDFEE+Calibri-Light', 'Calibri', 300, false, 'Calibri Light'],
  ['Calibri-Bold', 'Calibri', 700, false, 'Calibri Bold'],
  ['Calibri-LightItalic', 'Calibri', 300, true, 'Calibri Light Italic'],
  ['Cambria-Italic', 'Cambria', 400, true, 'Cambria Italic'],
  ['CambriaMath', 'Cambria Math', 400, false, 'Cambria Math'],
  ['Georgia-BoldItalic', 'Georgia', 700, true, 'Georgia Bold Italic'],
  ['Verdana', 'Verdana', 400, false, 'Verdana'],
  ['Tahoma-Bold', 'Tahoma', 700, false, 'Tahoma Bold'],
  ['TrebuchetMS-Italic', 'Trebuchet MS', 400, true, 'Trebuchet MS Italic'],
  ['SegoeUI', 'Segoe UI', 400, false, 'Segoe UI'],
  ['SegoeUI-Semibold', 'Segoe UI', 600, false, 'Segoe UI Semibold'],
  ['SegoeUI-SemiLight', 'Segoe UI', 350, false, 'Segoe UI SemiLight'],
  ['Roboto-Medium', 'Roboto', 500, false, 'Roboto Medium'],
  ['Roboto-ThinItalic', 'Roboto', 100, true, 'Roboto Thin Italic'],
  ['OpenSans-SemiBold', 'Open Sans', 600, false, 'Open Sans Semibold'],
  ['OpenSans-CondensedBold', 'Open Sans', 700, false, 'Open Sans Condensed Bold', 'condensed'],
  ['Montserrat-ExtraBold', 'Montserrat', 800, false, 'Montserrat ExtraBold'],
  ['Lato-Hairline', 'Lato', 100, false, 'Lato Thin'],
  ['Lato-Heavy', 'Lato', 800, false, 'Lato ExtraBold'],
  ['Poppins-ExtraLight', 'Poppins', 200, false, 'Poppins ExtraLight'],
  ['Inter-SemiBoldItalic', 'Inter', 600, true, 'Inter Semibold Italic'],
  ['SourceSans3-Bold', 'Source Sans 3', 700, false, 'Source Sans 3 Bold'],
  ['SourceSansPro-It', 'Source Sans Pro', 400, true, 'Source Sans Pro Italic'],
  ['MyriadPro-SemiboldIt', 'Myriad Pro', 600, true, 'Myriad Pro Semibold Italic'],
  ['MinionPro-BoldCnIt', 'Minion Pro', 700, true, 'Minion Pro Condensed Bold Italic', 'condensed'],
  ['HelveticaNeueLTStd-Bd', 'Helvetica Neue LT Std', 700, false, 'Helvetica Neue LT Std Bold'],
  ['AvenirNext-DemiBold', 'Avenir Next', 600, false, 'Avenir Next Semibold'],
  ['Avenir-Book', 'Avenir', 400, false, 'Avenir'],
  [
    'FranklinGothic-DemiCond',
    'Franklin Gothic',
    600,
    false,
    'Franklin Gothic Condensed Semibold',
    'condensed',
  ],
  ['Futura-CondensedExtraBold', 'Futura', 800, false, 'Futura Condensed ExtraBold', 'condensed'],
  ['NotoNaskhArabic-Bold', 'Noto Naskh Arabic', 700, false, 'Noto Naskh Arabic Bold'],
  ['NotoSansArabic-Regular', 'Noto Sans Arabic', 400, false, 'Noto Sans Arabic'],
  ['PlayfairDisplay-Bold', 'Playfair Display', 700, false, 'Playfair Display Bold'],
  ['BookAntiqua-Bold', 'Book Antiqua', 700, false, 'Book Antiqua Bold'],
  ['Garamond', 'Garamond', 400, false, 'Garamond'],
  ['DejaVuSans-Oblique', 'DejaVu Sans', 400, true, 'DejaVu Sans Italic'],
  ['Arial Bold', 'Arial', 700, false, 'Arial Bold'],
  ['Calibri Light', 'Calibri', 300, false, 'Calibri Light'],
  ['Times New Roman Bold Italic', 'Times New Roman', 700, true, 'Times New Roman Bold Italic'],
  ['Segoe UI Black', 'Segoe UI', 900, false, 'Segoe UI Black'],
  ['ZapfDingbats', 'Zapf Dingbats', 400, false, 'Zapf Dingbats'],
  ['MS-Gothic', 'MS Gothic', 400, false, 'MS Gothic'],
  ['SimSun', 'SimSun', 400, false, 'SimSun'],
  ['LiberationSans-4567', 'Liberation Sans', 400, false, 'Liberation Sans'],
  ['ABCDEF+Calibri-Bold-Identity-H', 'Calibri', 700, false, 'Calibri Bold'],
  ['HiraginoSans-W6', 'Hiragino Sans', 600, false, 'Hiragino Sans Semibold'],
  ['Inter-600', 'Inter', 600, false, 'Inter Semibold'],
  ['Univers-65', 'Univers', 500, false, 'Univers Medium'],
  ['HelveticaNeue-75Bold', 'Helvetica Neue', 700, false, 'Helvetica Neue Bold'],
  ['/Arial#20Bold', 'Arial', 700, false, 'Arial Bold'],
];

describe('parseFontName', () => {
  it.each(CASES)('%s', (raw, family, weight, italic, display, stretch) => {
    const parsed = parseFontName(raw);
    expect(parsed).toMatchObject({ family, weight, italic, display, opaque: false });
    expect(parsed.stretch).toBe(stretch);
  });

  it('separates the subset tag from the PostScript name', () => {
    expect(parseFontName('ABCDEE+Arial-BoldMT')).toMatchObject({
      subsetTag: 'ABCDEE',
      postscriptName: 'Arial-BoldMT',
    });
    expect(parseFontName('Arial-BoldMT').subsetTag).toBeNull();
    // Lower-case or short prefixes are not subset tags.
    expect(parseFontName('abcdef+Arial').subsetTag).toBeNull();
  });

  it.each([
    'g_d0_f1',
    'g_d12_sf3',
    'F1',
    'F12',
    'CIDFont+F1',
    'ABCDEF+F3',
    'T1_0',
    'TT2',
    'C2_0',
    'R17',
    'T3Font_0',
    '',
    '   ',
    '12345',
    '+',
  ])('treats %j as opaque', (raw) => {
    const parsed = parseFontName(raw);
    expect(parsed.opaque).toBe(true);
    expect(parsed.family).toBe('');
    expect(parsed.weight).toBe(400);
    expect(parsed.display.length).toBeGreaterThan(0);
  });

  it('keeps the subset tag of opaque names', () => {
    expect(parseFontName('ABCDEF+F3')).toMatchObject({
      subsetTag: 'ABCDEF',
      postscriptName: 'F3',
      opaque: true,
    });
  });

  it('never throws on hostile input and stays within 100–900', () => {
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const alphabet = 'AaBbIiLlTt-,+_ #0123456789MTPSBoldItalicLightNarrow\u0000￿ا';
    for (let i = 0; i < 2000; i++) {
      const s = Array.from(
        { length: Math.floor(rand() * 40) },
        () => alphabet[Math.floor(rand() * alphabet.length)],
      ).join('');
      const parsed = parseFontName(s);
      expect(parsed.weight).toBeGreaterThanOrEqual(100);
      expect(parsed.weight).toBeLessThanOrEqual(900);
      expect(typeof parsed.display).toBe('string');
    }
    expect(parseFontName(null as unknown as string).opaque).toBe(true);
    expect(parseFontName('x'.repeat(100_000)).family.length).toBe(100_000);
  });
});

describe('weightLabel', () => {
  it('names the nearest weight', () => {
    expect(weightLabel(300)).toBe('Light');
    expect(weightLabel(400)).toBe('Regular');
    expect(weightLabel(600)).toBe('Semibold');
    expect(weightLabel(650)).toBe('Semibold');
    expect(weightLabel(1000)).toBe('Black');
  });
});
