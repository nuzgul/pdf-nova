/**
 * Real-producer corpus for Edit Text: PDFs written by Chromium (Skia's PDF backend, real subset fonts of the
 * Windows system fonts), not by pdf-lib. For every document it writes
 *
 *   tests/fixtures/real-pdfs/<name>.pdf          the original
 *   tests/fixtures/real-pdfs/<name>.json         its text, the lines to edit and the planned edits
 *   tests/fixtures/real-pdfs/<name>--<edit>.pdf  the native reference: the same HTML with the edited text
 *
 * The folder is git-ignored (the PDFs embed subsets of proprietary system fonts). Measured by
 * tests/real-pdfs/real-producers.test.ts:
 *
 *   node scripts/real-pdf-corpus.mjs [--only name,name]
 *   REAL_PDFS=1 npx vitest run tests/real-pdfs/real-producers.test.ts --maxWorkers=2
 *
 * PLAYWRIGHT_CHROMIUM_EXECUTABLE picks another Chromium (the bundled one is used otherwise).
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from '@playwright/test';

const OUT = path.resolve('tests/fixtures/real-pdfs');
const only = process.argv.includes('--only')
  ? process.argv[process.argv.indexOf('--only') + 1].split(',')
  : null;

const FAMILIES = [
  'Arial',
  'Calibri',
  'Times New Roman',
  'Segoe UI',
  'Georgia',
  'Verdana',
  'Tahoma',
  'Courier New',
  'Cambria',
];
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const BASE_CSS = `
  @page { size: A4; margin: 0 }
  html, body { margin: 0; padding: 0; background: #fff; color: #000 }
  .page { box-sizing: border-box; width: 210mm; height: 297mm; padding: 48pt 54pt; position: relative; overflow: hidden }
  .page + .page { break-before: page }
  .l { white-space: nowrap; margin: 0 0 9pt }
`;

/** Every planned edit kind (see plan() in the page). */
const ALL = ['same', 'iw', 'digit', 'word', 'delete', 'insert'];
const SOME = ['same', 'iw', 'insert'];

/**
 * A document: `pages` are HTML fragments; `targets` the ids of the lines to edit with the edit kinds wanted, or
 * explicit edits ([kind, find, replace]) where the automatic plan cannot express the case.
 */
const DOCS = [];
const doc = (name, pages, targets, css = '', lang = 'en') => DOCS.push({ name, pages, targets, css, lang });

// 1. The nine families, regular / bold / italic / bold italic at 11 pt.
for (const family of FAMILIES) {
  const f = `font-family: '${family}'; font-size: 11pt`;
  doc(
    `font-${slug(family)}`,
    [
      `<p class="l" id="r" style="${f}">Invoice 4721 was issued to the client on Tuesday, payment within thirty days.</p>
       <p class="l" id="b" style="${f}; font-weight: 700">Delivery note 3956 confirms shipping of the main parts.</p>
       <p class="l" id="i" style="${f}; font-style: italic">Remarks: the inspection found minor visible damage only.</p>
       <p class="l" id="bi" style="${f}; font-weight: 700; font-style: italic">Signed for the company by its director.</p>`,
    ],
    { r: ALL, b: SOME, i: SOME, bi: SOME },
  );
}

// 2. Sizes 7 to 28 pt.
doc(
  'sizes-arial',
  [
    [
      [7, 'Footnote seven: conditions apply to orders 2048'],
      [9, 'Small print nine about the warranty 3170'],
      [12, 'Body copy twelve for the quarterly letter 5862'],
      [16, 'Heading sixteen with a date 0419'],
      [22, 'Display title twentytwo 7305'],
      [28, 'Poster quick brown 9164'],
    ]
      .map(([s, text]) => `<p class="l" id="s${s}" style="font-family: Arial; font-size: ${s}pt">${text}</p>`)
      .join(''),
  ],
  { s7: ALL, s9: SOME, s12: SOME, s16: SOME, s22: SOME, s28: ALL },
);

// 3. Coloured text.
doc(
  'colours-calibri',
  [
    `<p class="l" id="red" style="font-family: Calibri; font-size: 12pt; color: #c0392b">Overdue balance reminder for account 5530.</p>
     <p class="l" id="blue" style="font-family: Calibri; font-size: 12pt; color: #1f4e9c">Contact our billing office for questions.</p>
     <p class="l" id="grey" style="font-family: Calibri; font-size: 12pt; color: #777777">Printed copy kept in the archive folder.</p>`,
  ],
  { red: ALL, blue: SOME, grey: SOME },
);

// 4. Letter and word spacing.
doc(
  'spacing',
  [
    `<p class="l" id="ls" style="font-family: Georgia; font-size: 12pt; letter-spacing: 1.2pt">Tracked heading for the quarterly summary 2026</p>
     <p class="l" id="ws" style="font-family: Arial; font-size: 12pt; word-spacing: 5pt">Wide word spacing in this simple sentence 318</p>
     <p class="l" id="neg" style="font-family: Verdana; font-size: 11pt; letter-spacing: -0.4pt">Condensed label printed on box 4410</p>`,
  ],
  { ls: ALL, ws: ALL, neg: SOME },
);

// 5. Justified paragraphs.
const LOREM =
  'This agreement sets out the terms under which the supplier provides maintenance services to the client during the period stated below. Either party may end it with written notice of 60 days, and invoices remain payable for work already completed before the notice.';
doc(
  'justified',
  [
    `<p id="j1" style="font-family: 'Times New Roman'; font-size: 12pt; text-align: justify; width: 330pt; margin: 0 0 14pt">${LOREM}</p>
     <p id="j2" style="font-family: 'Segoe UI'; font-size: 10pt; text-align: justify; width: 300pt; margin: 0">Our warehouse ships orders within two working days of payment. Items returned unused within thirty days are refunded in full, less the original delivery charge of 4.90 for each parcel.</p>`,
  ],
  { j1: ALL, j2: ['same', 'iw', 'digit', 'insert'] },
);

// 6. Right-aligned and centred lines.
doc(
  'aligned',
  [
    `<div style="font-family: Arial; font-size: 12pt; width: 480pt">
       <p class="l" id="right" style="text-align: right">Total amount due: 1,284.50</p>
       <p class="l" id="right2" style="text-align: right">Reference QX-2291 dated Monday</p>
       <p class="l" id="centre" style="text-align: center; font-size: 16pt; font-weight: 700">Annual Report of the Board</p>
       <p class="l" id="centre2" style="text-align: center">Prepared in Lyon on 14 March 2026</p>
     </div>`,
  ],
  {
    right: ['same', 'iw', 'digit', 'insert', 'delete'],
    right2: ['same', 'digit', 'insert'],
    centre: ['same', 'iw', 'word', 'delete', 'insert'],
    centre2: ['same', 'digit', 'insert'],
  },
);

// 7. A table of amounts.
const rows = [
  ['Consulting hours', '12', '1,250.00'],
  ['Travel expenses', '1', '384.20'],
  ['Software licence', '3', '2,097.75'],
  ['Discount', '', '-150.00'],
];
doc(
  'table-amounts',
  [
    `<table style="font-family: Calibri; font-size: 11pt; border-collapse: collapse; table-layout: fixed; width: 420pt">
       <colgroup><col style="width: 220pt"><col style="width: 60pt"><col style="width: 140pt"></colgroup>
       ${rows
         .map(
           (r, i) =>
             `<tr><td id="d${i}" style="border-bottom: 0.5pt solid #999; padding: 4pt">${r[0]}</td><td style="border-bottom: 0.5pt solid #999; padding: 4pt; text-align: right">${r[1]}</td><td id="a${i}" style="border-bottom: 0.5pt solid #999; padding: 4pt; text-align: right">${r[2]}</td></tr>`,
         )
         .join('')}
     </table>`,
  ],
  {
    d0: ['same', 'iw', 'word'],
    a0: [
      ['digit', '1,250.00', '1,750.00'],
      ['insert', '1,250.00', '11,250.00'],
      ['delete', '1,250.00', '250.00'],
    ],
    a1: [['digit', '384.20', '389.20']],
    a2: [['digit', '2,097.75', '2,097.15']],
  },
);

// 8. Two columns.
doc(
  'two-columns',
  [
    `<div style="column-count: 2; column-gap: 24pt; font-family: Cambria; font-size: 10.5pt; text-align: left">
       <p id="c1" style="margin: 0 0 8pt">The left column describes the project scope and its main deliverables for the first phase of the work.</p>
       <p id="c2" style="margin: 0 0 8pt">Budget figures for 2026 were approved by the steering group in its meeting of the seventh of May.</p>
       <p id="c3" style="margin: 0 0 8pt">The right column lists the risks: supplier delays, staff turnover and changes in local regulation.</p>
       <p id="c4" style="margin: 0">Each risk has an owner who reports monthly to the programme office and its manager.</p>
     </div>`,
  ],
  {
    c1: ['same', 'iw', 'word', 'delete', 'insert'],
    c2: ['digit'],
    c3: ['same', 'iw', 'insert'],
    c4: ['same', 'iw'],
  },
);

// 9. Rotated blocks.
doc(
  'rotated',
  [
    `<p class="l" id="flat" style="font-family: Verdana; font-size: 11pt">Upright line kept for comparison 9024</p>
     <div style="position: absolute; left: 120pt; top: 220pt; transform: rotate(-20deg); transform-origin: left top">
       <p class="l" id="tilt" style="font-family: Verdana; font-size: 12pt">Stamped approved on site 7713</p></div>
     <div style="position: absolute; left: 470pt; top: 400pt; transform: rotate(90deg); transform-origin: left top">
       <p class="l" id="side" style="font-family: Verdana; font-size: 11pt">Vertical margin note number 6402</p></div>`,
  ],
  { flat: SOME, tilt: ALL, side: ['same', 'iw', 'digit', 'insert'] },
);

// 10. Text over a tinted background and beside an image (the image is added at run time, see IMAGE).
doc(
  'background-image',
  [
    `<div style="background: #fde9c8; padding: 10pt; width: 400pt">
       <p class="l" id="tint" style="font-family: Tahoma; font-size: 11pt; margin: 0">Highlighted notice: office closed on Friday 1 May</p></div>
     <div style="display: flex; gap: 10pt; align-items: center; margin-top: 18pt">
       <img src="IMAGE" style="width: 90pt; height: 60pt">
       <p class="l" id="beside" style="font-family: Tahoma; font-size: 11pt; margin: 0">Photo of the site entrance taken in 2025</p></div>
     <p class="l" id="tahit" style="font-family: Tahoma; font-size: 11pt; font-style: italic; margin-top: 18pt">Tahoma has no italic face: Chromium slants it</p>`,
  ],
  { tint: ALL, beside: ['same', 'iw', 'digit', 'insert'], tahit: SOME },
);

// 11. Five pages; edits on page 3.
doc(
  'five-pages',
  [1, 2, 3, 4, 5].map(
    (n) =>
      `<p class="l" style="font-family: Georgia; font-size: 14pt; font-weight: 700">Chapter ${n}</p>
       <p class="l" id="${n === 3 ? 'p3' : `x${n}`}" style="font-family: Georgia; font-size: 11pt">${n === 3 ? 'Refund procedure for damaged goods, form 330, signed by a manager.' : `Page ${n} of the handbook explains section ${n}${n}0 in detail.`}</p>
       <p class="l" style="font-family: Georgia; font-size: 11pt">Other lines on page ${n} must stay exactly as they were.</p>`,
  ),
  { p3: ALL },
);

// 12. Ligature-prone words.
for (const family of ['Calibri', 'Cambria', 'Times New Roman', 'Segoe UI'])
  doc(
    `ligatures-${slug(family)}`,
    [
      `<p class="l" id="lig" style="font-family: '${family}'; font-size: 13pt">The office staff affiliate official flight fifty</p>`,
    ],
    {
      lig: [
        ['same', 'affiliate', 'affiliote'],
        ['iw', 'flight', 'flwght'],
        ['insert', 'office', 'offices'],
        ['delete', 'official', 'oficial'],
        ['word', 'staff', 'team'],
        ['lig-break', 'fifty', 'fiftw'],
      ],
    },
  );

// 13. Kerning pairs.
doc(
  'kerning',
  [
    `<p class="l" id="k1" style="font-family: Arial; font-size: 20pt">AVATAR To Yo Wave LT</p>
     <p class="l" id="k2" style="font-family: 'Times New Roman'; font-size: 20pt">VAT Today Yonder Wavy LTD</p>`,
  ],
  {
    k1: [
      ['letter', 'AVATAR', 'AVATAB'],
      ['kern-pair', 'To', 'Ta'],
      ['kern-new', 'Yo', 'Yu'],
      ['insert', 'Wave', 'Waves'],
      ['delete', 'AVATAR', 'AVTAR'],
    ],
    // Other words than k1's: an edit applies to the first paragraph holding its find string.
    k2: [
      ['kern-pair', 'Today', 'Taday'],
      ['kern-new', 'Yonder', 'Yunder'],
      ['iw', 'Wavy', 'Wawy'],
    ],
  },
);

// 14. Accented French, Spanish, German, Italian.
doc(
  'accents',
  [
    `<p class="l" id="fr" style="font-family: Arial; font-size: 12pt">Le règlement prévoit une échéance très précise en février.</p>
     <p class="l" id="es" style="font-family: Calibri; font-size: 12pt">El niño pidió información sobre la canción del año.</p>
     <p class="l" id="de" style="font-family: 'Times New Roman'; font-size: 12pt">Die Größe der Straße wurde für Übergänge gemessen.</p>
     <p class="l" id="it" style="font-family: Georgia; font-size: 12pt">La città è più bella perché offre attività già pronte.</p>`,
  ],
  {
    fr: [
      ['same', 'règlement', 'réglement'],
      ['accent-new', 'précise', 'précisê'],
      ['iw', 'prévoit', 'prévowt'],
      ['insert', 'échéance', 'échéances'],
      ['word', 'février', 'août'],
    ],
    es: [
      ['same', 'canción', 'cancián'],
      ['accent-new', 'niño', 'ñiño'],
      ['iw', 'pidió', 'pwdió'],
    ],
    de: [
      ['same', 'Größe', 'Grüße'],
      ['accent-new', 'Straße', 'Sträße'],
      ['insert', 'gemessen', 'gemessenen'],
    ],
    it: [
      ['same', 'città', 'cittò'],
      ['accent-new', 'perché', 'perchè'],
      ['iw', 'attività', 'attwvità'],
    ],
  },
  '',
  'mixed',
);

// 15. Arabic paragraph and a mixed Arabic + Latin line with digits.
doc(
  'arabic',
  [
    `<div dir="rtl" style="font-family: Arial; font-size: 14pt; width: 460pt">
       <p id="ar" style="margin: 0 0 12pt">يرجى دفع الفاتورة قبل نهاية الشهر الحالي.</p>
       <p class="l" id="mix" style="margin: 0">رقم الطلب 4815 من شركة Nova Systems بتاريخ 2026</p>
     </div>
     <div dir="rtl" style="font-family: 'Segoe UI'; font-size: 13pt; width: 460pt; margin-top: 16pt">
       <p class="l" id="ar2" style="margin: 0">المبلغ الإجمالي 950 دينار</p>
     </div>`,
  ],
  {
    ar: [['ar-letter', 'الحالي', 'القادم']],
    mix: [
      ['digit', '4815', '4816'],
      ['latin-word', 'Nova', 'Nove'],
      ['digit', '2026', '2027'],
    ],
    ar2: [['digit', '950', '980']],
  },
  '',
  'ar',
);

// 16. Underline, strike-through and small caps (Chromium writes underlines as paths, small caps as smaller capitals).
doc(
  'decorations',
  [
    `<p class="l" id="u" style="font-family: Arial; font-size: 12pt; text-decoration: underline">Underlined clause number 47 applies here</p>
     <p class="l" id="sc" style="font-family: Georgia; font-size: 12pt; font-variant: small-caps">Small Caps Heading for Section Four</p>
     <p class="l" id="st" style="font-family: Calibri; font-size: 12pt; text-decoration: line-through">Cancelled order line 8812</p>`,
  ],
  { u: ['same', 'iw', 'digit', 'insert'], sc: ['same', 'iw', 'insert'], st: ['same', 'digit'] },
);

const WORDS = { en: 'revised', mixed: 'revised', ar: 'محدث' };

/**
 * In the page: the planned edits of one line. Each find string occurs once in the whole document text, so the
 * editor (first occurrence in its paragraph) and the reference (first occurrence in the element) change the same
 * place. A same-width letter is measured in the line's own font at 200 px (kerning and ligatures as in the line).
 */
function plan({ id, kinds, word }) {
  const el = document.getElementById(id);
  const text = el.textContent;
  const body = document.body.innerText;
  const once = (s) => body.split(s).length === 2 && text.includes(s);
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{N},.]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu) ?? []).filter(once);
  const style = getComputedStyle(el);
  const probe = document.createElement('span');
  Object.assign(probe.style, {
    fontFamily: style.fontFamily,
    fontWeight: style.fontWeight,
    fontStyle: style.fontStyle,
    fontVariant: style.fontVariant,
    fontSize: '200px',
    whiteSpace: 'pre',
    position: 'absolute',
    left: '0',
    top: '0',
  });
  document.body.append(probe);
  const width = (s) => ((probe.textContent = s), probe.getBoundingClientRect().width);
  const used = new Set(body);
  const out = [];
  const taken = new Set();
  for (const kind of kinds) {
    if (Array.isArray(kind)) {
      out.push({ kind: kind[0], find: kind[1], replace: kind[2] });
      continue;
    }
    let edit = null;
    // Words not edited yet by this line's earlier edits come first: the edits spread over the line.
    const fresh = (list) => [...list.filter((w) => !taken.has(w)), ...list.filter((w) => taken.has(w))];
    const letters = fresh(words.filter((w) => /^\p{L}+$/u.test(w)));
    if (kind === 'same')
      for (const w of letters.filter((x) => x.length >= 3)) {
        const base = width(w);
        for (let p = 1; p < w.length && !edit; p++) {
          const pool = (
            w[p] === w[p].toUpperCase() ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'abcdefghijklmnopqrstuvwxyz'
          )
            .split('')
            .filter((c) => c !== w[p])
            // Letters the document already uses first (their glyphs are in the subset): this edit tests width.
            .sort((a, b) => +used.has(b) - +used.has(a));
          for (const c of pool) {
            const cand = w.slice(0, p) + c + w.slice(p + 1);
            if (Math.abs(width(cand) - base) < 0.02 && once(w)) {
              edit = { find: w, replace: cand };
              break;
            }
          }
        }
        if (edit) break;
      }
    if (kind === 'iw') {
      const w = letters.find((x) => x.includes('i')) ?? letters.find((x) => x.includes('l'));
      if (w) edit = { find: w, replace: w.includes('i') ? w.replace('i', 'w') : w.replace('l', 'm') };
    }
    if (kind === 'digit') {
      const w = words.find((x) => /\d/.test(x));
      if (w) {
        const at = w.search(/\d/);
        edit = { find: w, replace: w.slice(0, at) + ((+w[at] + 3) % 10) + w.slice(at + 1) };
      }
    }
    if (kind === 'word') {
      const w = [...letters].sort((a, b) => b.length - a.length).find((x) => x.length >= 5);
      if (w) {
        const r = w[0] === w[0].toUpperCase() ? word[0].toUpperCase() + word.slice(1) : word;
        edit = { find: w, replace: r };
      }
    }
    if (kind === 'delete') {
      const w = letters.find((x) => x.length >= 5);
      if (w) edit = { find: w, replace: w.slice(0, 2) + w.slice(3) };
    }
    if (kind === 'insert') {
      const w = [...letters].reverse().find((x) => x.length >= 4 && !x.endsWith('s'));
      if (w) edit = { find: w, replace: `${w}s` };
    }
    if (edit) taken.add(edit.find);
    out.push(edit ? { kind, ...edit } : { kind, find: null, replace: null, note: 'no fitting word' });
  }
  probe.remove();
  return { text, edits: out };
}

// A partial run (--only) keeps the other documents.
if (!only) await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
const version = browser.version();
const page = await browser.newPage();

// A real raster image for "beside an image": a gradient screenshot, embedded as a PNG.
await page.setContent(
  '<div id="g" style="width:180px;height:120px;background:linear-gradient(135deg,#2a6f97,#f4a261 60%,#e76f51)"></div>',
);
const IMAGE = `data:image/png;base64,${(await page.locator('#g').screenshot()).toString('base64')}`;

const html = (d) =>
  `<!doctype html><html lang="${d.lang === 'ar' ? 'ar' : 'en'}"><head><meta charset="utf-8"><style>${BASE_CSS}${d.css}</style></head><body>${d.pages
    .map((p) => `<div class="page">${p.replaceAll('IMAGE', IMAGE)}</div>`)
    .join('')}</body></html>`;
const pdf = async () => page.pdf({ preferCSSPageSize: true, printBackground: true });
const pageOf = (id) =>
  page.evaluate(
    (x) => [...document.querySelectorAll('.page')].findIndex((p) => p.querySelector(`#${x}`)),
    id,
  );

let edits = 0;
for (const d of DOCS) {
  if (only && !only.some((n) => d.name.includes(n))) continue;
  await page.setContent(html(d));
  await page.evaluate(() => document.fonts.ready);
  await writeFile(path.join(OUT, `${d.name}.pdf`), await pdf());
  const targets = [];
  for (const [id, kinds] of Object.entries(d.targets)) {
    const planned = await page.evaluate(plan, { id, kinds, word: WORDS[d.lang] });
    const font = await page.evaluate((x) => {
      const s = getComputedStyle(document.getElementById(x));
      return { family: s.fontFamily, size: s.fontSize, weight: s.fontWeight, style: s.fontStyle };
    }, id);
    targets.push({ id, page: await pageOf(id), font, ...planned });
  }
  // The native references: the same document with one element's text edited, printed again.
  for (const t of targets)
    for (const [n, e] of t.edits.entries()) {
      if (!e.find) continue;
      e.reference = `${d.name}--${t.id}-${n}-${e.kind}.pdf`;
      await page.setContent(html(d));
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(
        ({ id, find, replace }) => {
          const el = document.getElementById(id);
          el.textContent = el.textContent.replace(find, replace);
        },
        { id: t.id, ...e },
      );
      await writeFile(path.join(OUT, e.reference), await pdf());
      edits++;
    }
  await writeFile(
    path.join(OUT, `${d.name}.json`),
    JSON.stringify(
      {
        name: d.name,
        file: `${d.name}.pdf`,
        producer: `Chromium ${version} (Playwright page.pdf, Skia PDF)`,
        pages: d.pages.length,
        targets,
      },
      null,
      1,
    ),
  );
  console.log(
    `${d.name}: ${targets.length} lines, ${targets.reduce((n, t) => n + t.edits.filter((e) => e.find).length, 0)} edits`,
  );
}
await browser.close();
console.log(`Chromium ${version}: ${edits} edits`);
