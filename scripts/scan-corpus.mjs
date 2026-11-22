// Generates the scanner's test photos: real documents (text set by a real browser, Latin and Arabic, tables,
// a receipt, handwriting, a certificate) laid on a desk in 3D, lit unevenly, shadowed, tinted, blurred and
// noised, then "photographed" with Chromium. Every photo comes with the true corners of its page and its text.
// Nothing here knows how the scanner works: it is the independent check of src/lib/scan (docs/scan-engine).
//
//   node scripts/scan-corpus.mjs [outDir] [--only name,name] [--scale 0.5]
//
// Default outDir: tests/fixtures/scan-corpus (git-ignored; the few photos the e2e tests use live in
// tests/fixtures/scan and are copied there by hand from a run of this script).
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const only = flag('--only')?.split(',');
const scale = Number(flag('--scale') ?? 1);
// --variant n (n ≥ 1): the same scenes with other angles, positions, light, shadows and grain — a set the
// scanner was never tuned on (the engine's authors only saw variant 0).
const variant = Number(flag('--variant') ?? 0);
const outDir = path.resolve(
  args[0] ?? (variant ? `tests/fixtures/scan-corpus-v${variant}` : 'tests/fixtures/scan-corpus'),
);

const LETTER_TEXT = [
  'Northfield Water Cooperative',
  'Subject: annual meter reading and service agreement',
  'Dear Member, thank you for sending your meter reading before the end of the quarter. Your account shows a usage of 148.6 cubic metres, which is 12 percent lower than last year.',
  'The amount due for this period is 1,284.50 EUR, payable within thirty days. Please quote reference NW-2026-00417 on your transfer so that the payment reaches your account without delay.',
  'If you move house, sell the property or change your bank details, write to the office at least two weeks ahead. A technician will then read the meter on the agreed day and close the contract.',
  'Yours sincerely, the customer service team',
];
const SMALL_PRINT =
  'Terms: readings are estimated when a meter cannot be reached; estimates are corrected at the next visit. Interest of 0.75% per month applies after the due date. Disputes: write within 60 days. Tel. 020 7946 0153.';
const ARABIC_TEXT = [
  'تعاونية مياه الحقل الشمالي',
  'الموضوع: القراءة السنوية للعداد واتفاقية الخدمة',
  'عزيزي العضو، نشكرك على إرسال قراءة العداد قبل نهاية الفصل. يُظهر حسابك استهلاكًا قدره مئة وثمانية وأربعون مترًا مكعبًا، وهو أقل من العام الماضي.',
  'المبلغ المستحق عن هذه الفترة هو ألف ومئتان وأربعة وثمانون دينارًا، ويُدفع خلال ثلاثين يومًا. يُرجى ذكر المرجع عند التحويل حتى يصل المبلغ إلى حسابك دون تأخير.',
  'إِذَا غَيَّرْتَ عُنْوَانَكَ أَوْ بَيَانَاتِ مَصْرِفِكَ فَاكْتُبْ إِلَى المَكْتَبِ قَبْلَ أُسْبُوعَيْنِ عَلَى الأَقَلِّ.',
  'مع خالص التحية، فريق خدمة العملاء',
];
const NOTE_TEXT = [
  'Meeting notes, Tuesday',
  'Call the printer about the proofs before noon.',
  'Budget: 3 quotes needed, cheapest so far 420.',
  'Ask Lena to check the venue and the parking.',
  'Send the final list to everyone by Friday.',
];
const RECEIPT_ITEMS = [
  ['Wholemeal bread 800g', '2.35'],
  ['Semi-skimmed milk 2L', '1.89'],
  ['Free range eggs x12', '3.40'],
  ['Tomatoes loose 0.642kg', '1.93'],
  ['Olive oil extra virgin', '7.25'],
  ['Dark chocolate 70%', '2.10'],
  ['Basmati rice 1kg', '2.79'],
  ['Washing-up liquid', '1.45'],
  ['Greek yoghurt 500g', '2.20'],
  ['Bananas 1.104kg', '1.32'],
  ['Ground coffee 250g', '4.85'],
  ['Paper towels x4', '3.15'],
];

const signature = `<svg width="210" height="70" viewBox="0 0 210 70" style="display:block;margin-top:6px"><path d="M6 48c14-30 24-38 30-30s-10 34-2 34 18-40 28-40-6 40 4 38 16-30 26-30-4 28 6 28 22-34 34-36-10 40 8 36 30-14 62-22" fill="none" stroke="#1d3fa8" stroke-width="2.2" stroke-linecap="round"/></svg>`;
const stamp = `<svg width="150" height="150" viewBox="0 0 150 150" style="position:absolute;right:70px;bottom:120px;transform:rotate(-14deg);opacity:.82"><circle cx="75" cy="75" r="68" fill="none" stroke="#c0272d" stroke-width="5"/><circle cx="75" cy="75" r="50" fill="none" stroke="#c0272d" stroke-width="2"/><text x="75" y="70" text-anchor="middle" font-family="Arial" font-weight="700" font-size="20" fill="#c0272d">RECEIVED</text><text x="75" y="94" text-anchor="middle" font-family="Arial" font-size="15" fill="#c0272d">14 NOV 2026</text></svg>`;

const letter = (small = false) => `
  <div style="padding:${small ? 60 : 78}px ${small ? 64 : 84}px;font:${small ? 12 : 19}px/1.5 'Times New Roman',serif;color:#1b1b1b">
    <div style="font:700 ${small ? 20 : 30}px Arial;letter-spacing:.5px">${LETTER_TEXT[0]}</div>
    <div style="font:${small ? 10 : 14}px Arial;color:#8a8a8a;margin:4px 0 26px">12 Mill Lane, Northfield · office@northfield-water.example · 14 November 2026</div>
    <div style="font-weight:700;margin-bottom:14px">${LETTER_TEXT[1]}</div>
    ${LETTER_TEXT.slice(2, 5)
      .map((p) => `<p style="margin:0 0 14px;text-align:justify">${p}</p>`)
      .join('')}
    ${
      small
        ? LETTER_TEXT.slice(2, 5)
            .map((p) => `<p style="margin:0 0 14px;text-align:justify">${p}</p>`)
            .join('')
            .repeat(2)
        : ''
    }
    <p style="margin:0 0 4px"><span style="background:#fff27a">Please quote reference NW-2026-00417.</span></p>
    <p style="margin:18px 0 0">${LETTER_TEXT[5]}</p>
    ${signature}
    <div style="position:absolute;left:${small ? 64 : 84}px;right:${small ? 64 : 84}px;bottom:${small ? 44 : 56}px;font:${small ? 7.5 : 10.5}px/1.35 Arial;color:#666;border-top:1px solid #999;padding-top:8px">${SMALL_PRINT}</div>
    ${stamp}
  </div>`;

const arabic = () => `
  <div dir="rtl" lang="ar" style="padding:78px 84px;font:22px/1.9 'Traditional Arabic','Segoe UI','Arial',sans-serif;color:#1b1b1b">
    <div style="font-weight:700;font-size:32px">${ARABIC_TEXT[0]}</div>
    <div style="font-size:15px;color:#777;margin:2px 0 24px">١٤ نوفمبر ٢٠٢٦</div>
    <div style="font-weight:700;margin-bottom:12px">${ARABIC_TEXT[1]}</div>
    ${ARABIC_TEXT.slice(2, 5)
      .map((p) => `<p style="margin:0 0 14px;text-align:justify">${p}</p>`)
      .join('')}
    <p style="margin:18px 0 0">${ARABIC_TEXT[5]}</p>
    ${signature}
    ${stamp}
  </div>`;

const table = () => `
  <div style="padding:70px 64px;font:15px/1.4 Arial;color:#1b1b1b">
    <div style="font:700 28px Arial;margin-bottom:6px">INVOICE 2026-0931</div>
    <div style="color:#666;margin-bottom:22px;font-size:13px">Brightline Joinery Ltd · VAT GB 271 8281 82 · due 30.11.2026</div>
    <table style="border-collapse:collapse;width:100%;font-size:13.5px">
      <tr>${['Pos', 'Description', 'Qty', 'Unit price', 'VAT %', 'Amount'].map((h) => `<th style="border:.6px solid #555;padding:6px 8px;text-align:left;background:#f1f1f1">${h}</th>`).join('')}</tr>
      ${[
        ['1', 'Oak worktop 2400 × 620 × 40 mm, oiled', '2', '318.00', '20', '636.00'],
        ['2', 'Soft-close hinge, nickel, 110°', '24', '3.85', '20', '92.40'],
        ['3', 'Drawer runner 500 mm, full extension', '8', '21.90', '20', '175.20'],
        ['4', 'Fitting, two joiners, per hour', '11.5', '46.00', '20', '529.00'],
        ['5', 'Delivery within 25 km', '1', '35.00', '20', '35.00'],
        ['6', 'Disposal of old units', '1', '60.00', '0', '60.00'],
        ['7', 'Silicone seal, clear, 310 ml', '3', '6.75', '20', '20.25'],
        ['8', 'Plinth 150 mm, white, per metre', '4.2', '12.40', '20', '52.08'],
      ]
        .map(
          (r) =>
            `<tr>${r.map((c, i) => `<td style="border:.6px solid #777;padding:5px 8px;${i > 1 ? 'text-align:right' : ''}">${c}</td>`).join('')}</tr>`,
        )
        .join('')}
      <tr><td colspan="5" style="border:.6px solid #777;padding:6px 8px;text-align:right;font-weight:700">Total incl. VAT</td><td style="border:.6px solid #777;padding:6px 8px;text-align:right;font-weight:700">1,907.92</td></tr>
    </table>
    <div style="margin-top:26px;font-size:10px;color:#888">IBAN GB29 NWBK 6016 1331 9268 19 · Payment within 14 days · Thank you for your order.</div>
    ${signature}
  </div>`;

const receipt = () => `
  <div style="padding:26px 22px;font:13px/1.45 'Courier New',monospace;color:#3f3f3f">
    <div style="text-align:center;font-weight:700;font-size:17px">GREENGATE MARKET</div>
    <div style="text-align:center;font-size:11px;margin-bottom:10px">41 Station Road · VAT 104 5562 19</div>
    <div style="border-top:1px dashed #666;margin:6px 0"></div>
    ${RECEIPT_ITEMS.map(([n, p]) => `<div style="display:flex;justify-content:space-between"><span>${n}</span><span>${p}</span></div>`).join('')}
    <div style="border-top:1px dashed #666;margin:6px 0"></div>
    <div style="display:flex;justify-content:space-between;font-weight:700;font-size:15px"><span>TOTAL</span><span>34.68</span></div>
    <div style="display:flex;justify-content:space-between"><span>CARD **** 4417</span><span>34.68</span></div>
    <div style="font-size:10.5px;margin-top:10px;color:#666">14/11/2026 18:42 · till 03 · op 117 · items 12<br>Keep this receipt for returns within 28 days.</div>
  </div>`;

const notes = () => `
  <div style="height:100%;box-sizing:border-box;padding:92px 70px 0 96px;font:30px/52px 'Segoe Script','Ink Free','Comic Sans MS',cursive;color:#1e2f6e;background:repeating-linear-gradient(#0000 0 51px,#9db6d8 51px 52px);border-left:2px solid #e59a9a;margin-left:60px">
    ${NOTE_TEXT.map((l, i) => `<div style="${i === 0 ? 'text-decoration:underline' : ''}">${l}</div>`).join('')}
    <div style="color:#333;font-size:24px">— don't forget the keys!</div>
  </div>`;

const certificate = () => `
  <div style="height:100%;box-sizing:border-box;padding:46px;background:linear-gradient(135deg,#f7ecd0,#efe0b4)">
    <div style="height:100%;box-sizing:border-box;border:10px double #7a5a12;padding:54px 60px;text-align:center;font:20px/1.5 Georgia,serif;color:#3a2a08">
      <div style="font:700 50px Georgia;color:#7a1f2b;letter-spacing:2px">Certificate</div>
      <div style="font:italic 24px Georgia;margin-bottom:26px">of Completion</div>
      <div>This is to certify that</div>
      <div style="font:700 36px Georgia;color:#12406a;margin:10px 0 12px;border-bottom:1.5px solid #7a5a12;display:inline-block;padding:0 30px">Amelia R. Whitcombe</div>
      <div>has completed the course <b>Furniture Restoration, Level 2</b><br>with a final mark of 87.5 out of 100.</div>
      <div style="display:flex;justify-content:space-between;align-items:end;margin-top:50px;font-size:15px">
        <div>${signature}<div style="border-top:1px solid #3a2a08;padding-top:4px">Course director</div></div>
        <svg width="140" height="140" viewBox="0 0 140 140"><circle cx="70" cy="70" r="62" fill="#c79a1e"/><circle cx="70" cy="70" r="50" fill="none" stroke="#7a5a12" stroke-width="3"/><text x="70" y="64" text-anchor="middle" font-family="Georgia" font-weight="700" font-size="17" fill="#3a2a08">OFFICIAL</text><text x="70" y="86" text-anchor="middle" font-family="Georgia" font-size="14" fill="#3a2a08">SEAL · 2026</text></svg>
        <div><div style="font:italic 22px Georgia;color:#12406a">14 November 2026</div><div style="border-top:1px solid #3a2a08;padding-top:4px">Date</div></div>
      </div>
    </div>
  </div>`;

const DOCS = {
  letter: { html: letter(), w: 794, h: 1123, text: [...LETTER_TEXT, SMALL_PRINT].join(' '), lang: 'eng' },
  small: { html: letter(true), w: 794, h: 1123, text: [...LETTER_TEXT, SMALL_PRINT].join(' '), lang: 'eng' },
  arabic: { html: arabic(), w: 794, h: 1123, text: ARABIC_TEXT.join(' '), lang: 'ara' },
  table: {
    html: table(),
    w: 794,
    h: 1123,
    text: 'INVOICE 2026-0931 Oak worktop Soft-close hinge Drawer runner Fitting Delivery Disposal Silicone seal Plinth Total incl. VAT 1,907.92 636.00 92.40 175.20 529.00',
    lang: 'eng',
  },
  receipt: {
    html: receipt(),
    w: 330,
    h: 620,
    text: `GREENGATE MARKET ${RECEIPT_ITEMS.flat().join(' ')} TOTAL 34.68`,
    lang: 'eng',
  },
  notes: { html: notes(), w: 794, h: 1123, text: NOTE_TEXT.join(' '), lang: 'eng' },
  certificate: {
    html: certificate(),
    w: 1123,
    h: 794,
    text: 'Certificate of Completion Amelia R. Whitcombe Furniture Restoration, Level 2 87.5 out of 100 Course director',
    lang: 'eng',
  },
};

const BACKGROUNDS = {
  wood: { base: '#7b4a26', grain: '0.004 0.11', strength: 1 },
  darkwood: { base: '#3c2516', grain: '0.005 0.14', strength: 1 },
  lightdesk: { base: '#e9e6df', grain: '0.02 0.02', strength: 0.25 },
  white: { base: '#f4f3f0', grain: '0.03 0.03', strength: 0.12 },
  cloth: { base: '#2f4a5c', grain: '0.35 0.35', strength: 0.6 },
  wall: { base: '#cfc9bd', grain: '0.012 0.012', strength: 0.3 },
  darkdesk: { base: '#15120f', grain: '0.006 0.09', strength: 0.6 },
  // Patterned cloth whose edges compete with the page border (light stripes/checks as bright as paper).
  stripes: {
    base: '#d8d3c7',
    grain: '0.3 0.3',
    strength: 0.2,
    pattern: (u) => `repeating-linear-gradient(0deg,#ebe7dd 0 ${u}px,#34465e ${u}px ${2 * u}px)`,
  },
  checks: {
    base: '#f1ede4',
    grain: '0.3 0.3',
    strength: 0.2,
    pattern: (u) =>
      `repeating-linear-gradient(0deg,rgba(176,30,48,.55) 0 ${u}px,#0000 ${u}px ${2 * u}px),repeating-linear-gradient(90deg,rgba(176,30,48,.55) 0 ${u}px,#0000 ${u}px ${2 * u}px),#f3efe6`,
  },
};

/**
 * Scenes. page: zoom (page width / photo width), x/y centre (0…1), rz/rx/ry degrees. light: 0 even … 1 strong
 * falloff. shadow: [x, y, radius, darkness] of a soft blob. cast: multiply colour. noise 0…1. blur px.
 * expect: 'page' (standard), 'hard' (doubtful edges: lower bar), 'none' (no page in the photo), 'full' (fills frame).
 */
const SCENES = [
  {
    name: '01-wood-frontal',
    doc: 'letter',
    bg: 'wood',
    W: 2000,
    H: 1500,
    page: { zoom: 0.4, x: 0.5, y: 0.5, rz: 3 },
    light: 0.3,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '02-diagonal',
    doc: 'letter',
    bg: 'darkwood',
    W: 2000,
    H: 1500,
    page: { zoom: 0.36, x: 0.5, y: 0.5, rz: 27 },
    light: 0.3,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '03-strong-perspective',
    doc: 'table',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.62, x: 0.5, y: 0.5, rz: -6, rx: 38, ry: -8 },
    light: 0.4,
    noise: 0.2,
    blur: 0.7,
  },
  {
    name: '04-receipt-uneven-light',
    doc: 'receipt',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.36, x: 0.5, y: 0.5, rz: -9, rx: 12 },
    light: 0.9,
    noise: 0.25,
    blur: 0.6,
  },
  {
    name: '05-low-light-yellow',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: 5, rx: 14 },
    light: 0.7,
    dim: 0.5,
    cast: '#ffd493',
    noise: 0.6,
    blur: 0.9,
  },
  {
    name: '06-white-on-light',
    doc: 'letter',
    bg: 'lightdesk',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: -4, rx: 10 },
    light: 0.3,
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
  },
  {
    name: '07-hand-shadow',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.68, x: 0.5, y: 0.5, rz: 2, rx: 12, ry: 5 },
    light: 0.4,
    shadow: [0.68, 0.7, 0.42, 0.55],
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '08-small-print',
    doc: 'small',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.72, x: 0.5, y: 0.5, rz: -3, rx: 8 },
    light: 0.3,
    noise: 0.2,
    blur: 0.5,
  },
  {
    name: '09-arabic',
    doc: 'arabic',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.68, x: 0.5, y: 0.5, rz: 6, rx: 15, ry: -6 },
    light: 0.4,
    cast: '#ffe9c4',
    noise: 0.25,
    blur: 0.6,
  },
  {
    name: '10-handwritten',
    doc: 'notes',
    bg: 'cloth',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: -8, rx: 12 },
    light: 0.4,
    noise: 0.25,
    blur: 0.6,
  },
  {
    name: '11-certificate',
    doc: 'certificate',
    bg: 'darkwood',
    W: 2000,
    H: 1500,
    page: { zoom: 0.62, x: 0.5, y: 0.5, rz: 4, rx: 10, ry: 6 },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '12-signature-stamp',
    doc: 'letter',
    bg: 'cloth',
    W: 1500,
    H: 2000,
    page: { zoom: 0.7, x: 0.5, y: 0.5, rz: 9, rx: 10 },
    light: 0.3,
    cast: '#fff0d6',
    noise: 0.2,
    blur: 0.5,
  },
  {
    name: '13-thin-table',
    doc: 'table',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.7, x: 0.5, y: 0.5, rz: -2, rx: 6 },
    light: 0.5,
    shadow: [0.3, 0.25, 0.35, 0.4],
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '14-long-receipt',
    doc: 'receipt',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.4, x: 0.52, y: 0.5, rz: 14, rx: 8 },
    light: 0.4,
    noise: 0.25,
    blur: 0.6,
  },
  {
    name: '15-clutter',
    doc: 'letter',
    bg: 'wood',
    W: 2000,
    H: 1500,
    page: { zoom: 0.38, x: 0.46, y: 0.52, rz: -12, rx: 8 },
    light: 0.4,
    clutter: true,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '16-high-res',
    doc: 'letter',
    bg: 'wood',
    W: 3000,
    H: 4000,
    page: { zoom: 0.68, x: 0.5, y: 0.5, rz: 4, rx: 12, ry: 4 },
    light: 0.4,
    shadow: [0.75, 0.3, 0.3, 0.35],
    noise: 0.25,
    blur: 0.9,
  },
  {
    name: '17-white-on-white',
    doc: 'letter',
    bg: 'white',
    W: 1500,
    H: 2000,
    page: { zoom: 0.64, x: 0.5, y: 0.5, rz: 5, rx: 8 },
    light: 0.25,
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
  },
  {
    name: '18-no-document-wood',
    doc: null,
    bg: 'wood',
    W: 2000,
    H: 1500,
    light: 0.4,
    clutter: true,
    noise: 0.25,
    blur: 0.6,
    expect: 'none',
  },
  {
    name: '19-no-document-wall',
    doc: null,
    bg: 'wall',
    W: 1500,
    H: 2000,
    light: 0.6,
    noise: 0.25,
    blur: 0.6,
    expect: 'none',
  },
  {
    name: '20-fills-frame',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 1.08, x: 0.5, y: 0.5, rz: 0.6 },
    light: 0.3,
    noise: 0.2,
    blur: 0.5,
    expect: 'full',
  },
  {
    name: '21-corner-out-of-frame',
    doc: 'letter',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.78, x: 0.57, y: 0.55, rz: 7, rx: 6 },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
  },
  {
    name: '22-phone-portrait-exif',
    doc: 'table',
    bg: 'cloth',
    W: 2000,
    H: 1500,
    page: { zoom: 0.42, x: 0.5, y: 0.5, rz: 92, rx: 6 },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  // Round 2 (2026-11-21): harder scenes. Page extras: fold/curl (the sheet in hinged panels: axis, angles),
  // corner 'dog' | 'round', paper colour, under (a second sheet partly under the page). glare: [x, y, radius,
  // strength] of a burnt-out reflection. lost: what the photo itself has lost ('glare' | 'dark'), for quality.ts.
  {
    name: '23-dark-desk',
    doc: 'letter',
    bg: 'darkdesk',
    W: 1500,
    H: 2000,
    page: { zoom: 0.62, x: 0.5, y: 0.5, rz: -7, rx: 12 },
    light: 0.6,
    dim: 0.3,
    noise: 0.4,
    blur: 0.7,
  },
  {
    name: '24-striped-cloth',
    doc: 'letter',
    bg: 'stripes',
    bgAngle: 30,
    W: 1500,
    H: 2000,
    page: { zoom: 0.6, x: 0.5, y: 0.5, rz: 4, rx: 10 },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '25-checked-cloth',
    doc: 'table',
    bg: 'checks',
    bgAngle: 8,
    W: 1500,
    H: 2000,
    page: { zoom: 0.62, x: 0.5, y: 0.5, rz: -5, rx: 9 },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '26-folded-in-three',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.64, x: 0.5, y: 0.5, rz: 3, rx: 8, fold: { axis: 'y', angles: [-10, 16] } },
    light: 0.4,
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
  },
  {
    name: '27-curled-edge',
    doc: 'letter',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: {
      zoom: 0.62,
      x: 0.5,
      y: 0.5,
      rz: -4,
      rx: 10,
      fold: { axis: 'x', angles: [0, 0, 0, 0, 0, 0, 4, 7, 10, 13, 16], smooth: true },
    },
    light: 0.4,
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
  },
  {
    name: '28-dog-ear',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.64, x: 0.5, y: 0.5, rz: 6, rx: 10, corner: 'dog' },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '29-rounded-corners',
    doc: 'table',
    bg: 'cloth',
    W: 1500,
    H: 2000,
    page: { zoom: 0.64, x: 0.5, y: 0.5, rz: -6, rx: 10, corner: 'round' },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '30-glare',
    doc: 'letter',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: 3, rx: 10 },
    light: 0.35,
    glare: [0.42, 0.42, 0.13, 1],
    noise: 0.2,
    blur: 0.6,
    lost: 'glare',
  },
  {
    name: '31-deep-shadow',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: -3, rx: 10 },
    light: 0.35,
    shadow: [0.7, 0.72, 0.3, 0.94],
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
    // Paper at about a tenth of the lit paper: the ink still stands out and the cleaning brings it back.
  },
  {
    name: '32-cream-paper',
    doc: 'letter',
    bg: 'darkwood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: 5, rx: 9, paper: '#f2e6c6' },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '33-sheet-under',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.56, x: 0.46, y: 0.47, rz: -4, rx: 8, under: { rz: 9, dx: 0.22, dy: 0.12 } },
    light: 0.35,
    noise: 0.2,
    blur: 0.6,
  },
  {
    name: '34-out-of-focus',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: -5, rx: 10 },
    light: 0.35,
    noise: 0.2,
    blur: 3.2,
    lost: 'blur',
  },
  {
    // Round 2 follow-up: a black shadow (paper at ~3 % of the lit paper, ink under 1 level): the text is gone.
    name: '35-black-shadow',
    doc: 'letter',
    bg: 'wood',
    W: 1500,
    H: 2000,
    page: { zoom: 0.66, x: 0.5, y: 0.5, rz: 4, rx: 10 },
    light: 0.35,
    shadow: [0.62, 0.68, 0.28, 0.97, '0,0,0'],
    noise: 0.2,
    blur: 0.6,
    expect: 'hard',
    lost: 'dark',
  },
];

/** Small deterministic generator, so a variant is the same photos on every run. */
function random(seed) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** The scene with other angles, place, light and shadow; what is being tested (expect) stays the same. */
function vary(s, index) {
  if (!variant) return s;
  const rnd = random(variant * 1000 + index);
  const span = (amount) => (rnd() * 2 - 1) * amount;
  const out = { ...s, seed: 20 + variant * 7 + index, lightAt: [20 + rnd() * 60, 15 + rnd() * 60] };
  if (s.page && s.expect !== 'full') {
    const flip = rnd() < 0.5 ? -1 : 1;
    out.page = {
      ...s.page,
      zoom: s.page.zoom * (1 + span(0.06)),
      x: s.expect === 'hard' && s.name.includes('out-of-frame') ? s.page.x : 0.5 + span(0.04),
      y: s.expect === 'hard' && s.name.includes('out-of-frame') ? s.page.y : 0.5 + span(0.03),
      rz: (s.page.rz ?? 0) * flip + span(5),
      rx: (s.page.rx ?? 0) * (0.6 + rnd() * 0.6),
      ry: ((s.page.ry ?? 0) + span(5)) * flip,
    };
  }
  if (s.shadow)
    out.shadow = [
      0.25 + rnd() * 0.5,
      0.25 + rnd() * 0.5,
      s.shadow[2] * (0.8 + rnd() * 0.4),
      s.shadow[3],
      s.shadow[4],
    ];
  out.light = Math.min(1, (s.light ?? 0) * (0.8 + rnd() * 0.5));
  // Round 2 extras: drawn after everything above, so the older scenes stay exactly as they were.
  if (s.page?.fold) {
    const k = 0.7 + rnd() * 0.6;
    out.page.fold = { ...s.page.fold, angles: s.page.fold.angles.map((a) => a * k) };
  }
  if (s.glare)
    out.glare = [0.36 + rnd() * 0.28, 0.36 + rnd() * 0.28, s.glare[2] * (0.8 + rnd() * 0.4), s.glare[3]];
  if (s.bgAngle !== undefined) out.bgAngle = s.bgAngle + span(25);
  if (s.page?.under)
    out.page.under = {
      ...s.page.under,
      rz: s.page.under.rz + span(6),
      dx: s.page.under.dx * (rnd() < 0.5 ? -1 : 1),
    };
  return out;
}

function sceneHtml(s) {
  const bg = BACKGROUNDS[s.bg];
  const doc = s.doc ? DOCS[s.doc] : null;
  const p = s.page ?? {};
  const k = doc ? (s.W * p.zoom) / doc.w : 1;
  const clutter = s.clutter
    ? `<div style="position:absolute;left:${s.W * 0.78}px;top:${s.H * 0.12}px;width:${s.W * 0.2}px;height:${s.W * 0.2}px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#f5f5f5 0 52%,#c9c9c9 53% 60%,#eee 61%);box-shadow:8px 12px 30px #0008"></div>
       <div style="position:absolute;left:${s.W * 0.06}px;top:${s.H * 0.08}px;width:${s.W * 0.34}px;height:26px;border-radius:13px;background:linear-gradient(#27324f,#0f1626);transform:rotate(38deg);box-shadow:4px 6px 12px #0007"></div>
       <div style="position:absolute;left:${-s.W * 0.06}px;top:${s.H * 0.72}px;width:${s.W * 0.3}px;height:${s.H * 0.4}px;background:#f3efe4;transform:rotate(-22deg);box-shadow:4px 6px 16px #0006"></div>`
    : '';
  const paperColour = p.paper ?? '#fcfbf8';
  const place = `left:${s.W * p.x - (doc?.w ?? 0) / 2}px;top:${s.H * p.y - (doc?.h ?? 0) / 2}px`;
  const pose = `scale(${k}) rotateZ(${p.rz ?? 0}deg) rotateX(${p.rx ?? 0}deg) rotateY(${p.ry ?? 0}deg)`;
  const marker = (i, x, y) => `<i id="c${i}" style="position:absolute;left:${x};top:${y}"></i>`;
  const markers = [marker(0, 0, 0), marker(1, '100%', 0), marker(2, '100%', '100%'), marker(3, 0, '100%')];
  const dog = 0.11 * (doc?.w ?? 0);
  const flat = () =>
    `<div id="page" style="position:absolute;${place};width:${doc.w}px;height:${doc.h}px;background:${paperColour};box-shadow:${6 / k}px ${9 / k}px ${22 / k}px #0007;transform:${pose};overflow:hidden;${
      p.corner === 'round' ? 'border-radius:34px;' : ''
    }${p.corner === 'dog' ? `clip-path:polygon(0 0,100% 0,100% calc(100% - ${dog}px),calc(100% - ${dog}px) 100%,0 100%);` : ''}">
      ${doc.html}
      ${p.corner === 'dog' ? `<div style="position:absolute;right:0;bottom:0;width:${dog}px;height:${dog}px;background:linear-gradient(315deg,#cfcabd,#efebe2 60%);clip-path:polygon(0 0,100% 0,0 100%)"></div>` : ''}
      ${markers.join('')}
    </div>`;
  // A folded or curled sheet: hinged panels (each face shows its slice of the document), shaded by its tilt,
  // with a crease shadow at each hinge. Corners stay the outer corners of the sheet.
  const panels = () => {
    const { axis, angles } = p.fold;
    const n = angles.length + 1;
    const size = (axis === 'y' ? doc.h : doc.w) / n;
    let html = '';
    let tilt = angles.reduce((a, b) => a + b, 0);
    for (let i = n - 1; i >= 0; i--) {
      const x0 = axis === 'x' ? i * size : 0;
      const y0 = axis === 'y' ? i * size : 0;
      const w = axis === 'x' ? size : doc.w;
      const h = axis === 'y' ? size : doc.h;
      const pos = i === 0 ? 'left:0;top:0' : axis === 'y' ? 'left:0;top:100%' : 'left:100%;top:0';
      const hinge =
        i === 0
          ? ''
          : `transform-origin:${axis === 'y' ? '50% 0' : '0 50%'};transform:${axis === 'y' ? 'rotateX' : 'rotateY'}(${angles[i - 1]}deg);`;
      const shade = Math.min(0.3, Math.abs(tilt) * 0.01);
      const dir = axis === 'y' ? 'to bottom' : 'to right';
      const crease = i > 0 && !p.fold.smooth ? `linear-gradient(${dir},rgba(0,0,0,.16),#0000 4%),` : '';
      const own = [];
      if (i === 0) own.push(markers[0], axis === 'y' ? markers[1] : markers[3]);
      if (i === n - 1) own.push(markers[2], axis === 'y' ? markers[3] : markers[1]);
      html = `<div style="position:absolute;${pos};width:${w}px;height:${h}px;transform-style:preserve-3d;${hinge}">
        <div style="position:absolute;left:0;top:0;width:${w + (axis === 'x' && i < n - 1 ? 2 : 0)}px;height:${h + (axis === 'y' && i < n - 1 ? 2 : 0)}px;overflow:hidden;background:${paperColour}">
          <div style="position:absolute;left:${-x0}px;top:${-y0}px;width:${doc.w}px;height:${doc.h}px">${doc.html}</div>
          <div style="position:absolute;inset:0;background:${crease}rgba(0,0,0,${shade})"></div>
        </div>${own.join('')}${html}</div>`;
      if (i > 0) tilt -= angles[i - 1];
    }
    return `<div id="page" style="position:absolute;${place};width:${doc.w}px;height:${doc.h}px;transform-style:preserve-3d;transform:${pose}">${html}</div>`;
  };
  const u = p.under;
  const under = u
    ? `<div style="position:absolute;${place};width:${doc.w}px;height:${doc.h}px;background:#f5f4f0;box-shadow:${4 / k}px ${6 / k}px ${16 / k}px #0006;transform:scale(${k}) rotateZ(${(p.rz ?? 0) + u.rz}deg) rotateX(${p.rx ?? 0}deg) translate(${u.dx * doc.w}px,${u.dy * doc.h}px)">
        <div style="padding:70px 80px;font:16px/1.6 Arial;color:#9a9a9a">Copy for your records · page 2 of 2<br>Account summary and payment history</div></div>`
    : '';
  const page = doc
    ? `<div style="position:absolute;inset:0;perspective:${s.W * 1.5}px;perspective-origin:50% 50%">
        ${under}${p.fold ? panels() : flat()}</div>`
    : '';
  const pattern = bg.pattern
    ? `<div style="position:absolute;left:-50%;top:-50%;width:200%;height:200%;background:${bg.pattern(Math.round(s.W * 0.018))};transform:rotate(${s.bgAngle ?? 0}deg)"></div>`
    : '';
  const gl = s.glare;
  const glare = gl
    ? `<div style="position:absolute;left:${(gl[0] - gl[2]) * s.W}px;top:${gl[1] * s.H - gl[2] * 0.7 * s.W}px;width:${gl[2] * 2 * s.W}px;height:${gl[2] * 1.4 * s.W}px;background:radial-gradient(closest-side,rgba(255,255,255,${gl[3]}) 0 50%,rgba(255,255,255,0) 100%)"></div>`
    : '';
  const light = s.light ?? 0;
  const dim = s.dim ?? 0;
  const sh = s.shadow;
  return `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#000">
  <div id="scene" style="position:relative;width:${s.W}px;height:${s.H}px;overflow:hidden;filter:blur(${s.blur ?? 0}px)">
    <div style="position:absolute;inset:0;background:${bg.base}"></div>
    ${pattern}
    <svg width="${s.W}" height="${s.H}" style="position:absolute;inset:0;mix-blend-mode:multiply;opacity:${bg.strength}">
      <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${bg.grain}" numOctaves="5" seed="${s.seed ?? 11}"/><feColorMatrix values=".4 .4 .4 0 .28  .4 .4 .4 0 .28  .4 .4 .4 0 .28  0 0 0 0 1"/></filter>
      <rect width="100%" height="100%" filter="url(#grain)"/></svg>
    ${clutter}
    ${page}
    <div style="position:absolute;inset:0;mix-blend-mode:multiply;background:radial-gradient(ellipse 90% 80% at ${s.lightAt?.[0] ?? 30}% ${s.lightAt?.[1] ?? 22}%,#fff 0,rgb(${255 - 150 * light},${255 - 150 * light},${255 - 140 * light}) 100%)"></div>
    ${sh ? `<div style="position:absolute;left:${(sh[0] - sh[2]) * s.W}px;top:${(sh[1] - sh[2] * 0.7) * s.H}px;width:${sh[2] * 2 * s.W}px;height:${sh[2] * 1.4 * s.H}px;border-radius:45% 55% 60% 40%;background:rgba(${sh[4] ?? '10,10,25'},${sh[3]});filter:blur(${s.W * 0.045}px);mix-blend-mode:multiply"></div>` : ''}
    ${glare}
    ${s.cast ? `<div style="position:absolute;inset:0;mix-blend-mode:multiply;background:${s.cast}"></div>` : ''}
    ${dim ? `<div style="position:absolute;inset:0;background:rgba(0,0,0,${dim})"></div>` : ''}
    <svg width="${s.W}" height="${s.H}" style="position:absolute;inset:0;mix-blend-mode:overlay;opacity:${(s.noise ?? 0) * 0.5}">
      <filter id="noise" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feColorMatrix values="1.4 0 0 0 -.2  0 1.4 0 0 -.2  0 0 1.4 0 -.2  0 0 0 0 1"/></filter>
      <rect width="100%" height="100%" filter="url(#noise)"/></svg>
  </div></body>`;
}

await mkdir(outDir, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const truth = {};
for (const [index, original] of SCENES.entries()) {
  if (only && !only.some((n) => original.name.includes(n))) continue;
  const s = vary(original, index);
  const scene = { ...s, W: Math.round(s.W * scale), H: Math.round(s.H * scale) };
  const page = await browser.newPage({ viewport: { width: scene.W, height: scene.H }, deviceScaleFactor: 1 });
  await page.setContent(sceneHtml(scene));
  await page.evaluate(() => document.fonts.ready);
  const corners = scene.doc
    ? await page.evaluate(
        ([w, h]) =>
          [0, 1, 2, 3].map((i) => {
            const r = document.getElementById(`c${i}`).getBoundingClientRect();
            return { x: r.x / w, y: r.y / h };
          }),
        [scene.W, scene.H],
      )
    : null;
  const jpeg = await page.locator('#scene').screenshot({ type: 'jpeg', quality: 86 });
  await page.close();
  await writeFile(path.join(outDir, `${s.name}.jpg`), jpeg);
  const doc = scene.doc ? DOCS[scene.doc] : null;
  truth[s.name] = {
    width: scene.W,
    height: scene.H,
    expect: s.expect ?? 'page',
    // Corners of the sheet in reading order of its content: top-left, top-right, bottom-right, bottom-left.
    corners,
    aspect: doc ? doc.w / doc.h : null,
    text: doc?.text ?? null,
    lang: doc?.lang ?? null,
    doc: s.doc,
    lost: s.lost ?? null,
  };
  console.log(`${s.name}  ${(jpeg.length / 1024).toFixed(0)} KB`);
}
await browser.close();
await writeFile(path.join(outDir, 'truth.json'), JSON.stringify(truth, null, 1));
