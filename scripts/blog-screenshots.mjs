// Screenshots for the blog guides (public/blog/<slug>/{start,workspace}[-<locale>].webp, 1280×800, English without
// suffix) in every site language, plus the 640 px card copy of each (`-sm.webp`). Existing files are kept, so a
// re-run only adds what is missing (delete a file to retake it). Run against a local server of this checkout
// (`npm run build && npx next start -p 3101`) or the live site (server tools such as what-is-pdf-a and
// summarize-pdf-with-ai need it). Files are only loaded, never processed; visit statistics are blocked:
//   PLAYWRIGHT_CHROMIUM_EXECUTABLE="C:\Program Files\Google\Chrome\Application\chrome.exe" \
//     node scripts/blog-screenshots.mjs [http://localhost:3101] [slug …]
// "start" = the tool as it opens; "workspace" = the tool with a sample document (made here, no real data).
// Guides with `shots` load a document from blog-edit-samples.mjs (in the guide's language) and act on it first:
// `hover` a line with Edit Text, `edit` it (retype `edit[0]` as `edit[1]`), draw a `whiteout` over it, or click
// and drag a `picture` with Select & Move.
// LANGS=en,fr limits a run to some languages.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { strToU8, zipSync } from 'fflate';
import { chromium } from '@playwright/test';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';
import { EDIT_SAMPLES } from './blog-edit-samples.mjs';

const SHOTS = {
  'edit-pdf-text-online': { path: '/edit-pdf', sample: 'report' },
  'compress-pdf-without-losing-quality': { path: '/compress-pdf', sample: 'report' },
  'merge-pdf-files-in-order': { path: '/merge-pdf', sample: 'merge' },
  'split-pdf-extract-pages': { path: '/split-pdf', sample: 'report' },
  'ocr-scanned-pdf-searchable': { path: '/ocr-pdf', sample: 'scan' },
  'convert-pdf-to-word-keep-layout': { path: '/pdf-to-word', sample: 'report' },
  'sign-pdf-without-printing': { path: '/sign-pdf', sample: 'letter' },
  'fill-pdf-form-online': { path: '/fill-pdf-form', sample: 'form' },
  'what-is-pdf-a': { path: '/pdf-to-pdfa', sample: 'report' },
  'photos-to-pdf': { path: '/image-to-pdf', sample: 'photos' },
  'are-online-pdf-tools-safe': { path: '/tools', workspacePath: '/compress-pdf', sample: 'report' },
  'summarize-pdf-with-ai': { path: '/summarize-pdf', sample: 'report' },
  'protect-pdf-with-password': { path: '/protect-pdf', sample: 'letter' },
  'redact-pdf-permanently': { path: '/redact-pdf', sample: 'letter' },
  'add-watermark-to-pdf': { path: '/watermark-pdf', sample: 'report' },
  'add-page-numbers-to-pdf': { path: '/add-page-numbers', sample: 'report' },
  'pdf-to-jpg-images': { path: '/pdf-to-jpg', sample: 'report' },
  'pdf-to-excel-tables': { path: '/pdf-to-excel', sample: 'report' },
  'compare-two-pdfs': { path: '/compare-pdf', sample: 'letter' },
  'remove-pdf-metadata': { path: '/remove-pdf-metadata', sample: 'report' },
  'delete-pages-from-pdf': { path: '/delete-pdf-pages', sample: 'report' },
  'rearrange-pdf-pages': { path: '/organize-pdf', sample: 'report' },
  'rotate-pdf-pages': { path: '/rotate-pdf', sample: 'report' },
  'remove-blank-pages-from-scanned-pdf': { path: '/remove-blank-pages', sample: 'blanks' },
  'reduce-pdf-size-for-email': { path: '/compress-pdf', sample: 'scan' },
  'unlock-pdf-remove-password': { path: '/unlock-pdf', sample: 'letter' },
  'repair-damaged-pdf': { path: '/repair-pdf', sample: 'report' },
  'crop-pdf-margins': { path: '/crop-pdf', sample: 'report' },
  'why-cant-i-select-text-in-pdf': { path: '/searchable-pdf', sample: 'scan' },
  'scan-documents-to-pdf-with-phone': { path: '/scan-to-pdf', sample: 'photo' },
  'extract-images-from-pdf': { path: '/extract-pdf-images', sample: 'pictures' },
  'convert-pdf-to-powerpoint': { path: '/pdf-to-powerpoint', sample: 'report' },
  'convert-word-to-pdf': { path: '/word-to-pdf', sample: 'docx' },
  'create-fillable-pdf-form': { path: '/pdf-form-builder', sample: 'letter' },
  'annotate-highlight-pdf': { path: '/annotate-pdf', sample: 'report' },
  'fix-typo-in-pdf-without-word': {
    path: '/edit-pdf',
    sample: 'contract',
    shots: [
      ['workspace', 'hover'],
      ['edited', 'edit'],
    ],
  },
  'change-date-amount-in-pdf-invoice': {
    path: '/edit-pdf',
    sample: 'invoice',
    shots: [
      ['workspace', 'hover'],
      ['edited', 'edit'],
    ],
  },
  'edit-pdf-cv-resume': {
    path: '/edit-pdf',
    sample: 'cv',
    shots: [
      ['workspace', 'hover'],
      ['edited', 'edit'],
    ],
  },
  'keep-original-font-when-editing-pdf': {
    path: '/edit-pdf',
    sample: 'menu',
    shots: [
      ['edited', 'edit'],
      ['missing', 'edit', 'menuMissing'],
    ],
  },
  'move-replace-remove-picture-in-pdf': {
    path: '/pdf-editor',
    sample: 'picture',
    shots: [['start'], ['workspace', 'picture']],
  },
  'edit-pdf-vs-whiteout': {
    path: '/edit-pdf',
    sample: 'quote',
    shots: [
      ['whiteout', 'whiteout'],
      ['edited', 'edit'],
    ],
  },
};
const LOCALES = process.env.LANGS?.split(',') ?? ['en', 'fr', 'es', 'de', 'it', 'ar'];

/** The editor's tool button label in a language (src/i18n/messages/<locale>/workspaces/editor.ts). */
const toolLabel = (lang, key) =>
  new RegExp(key + ": \\{[\\s\\S]*?label: '([^']+)'").exec(
    readFileSync(`src/i18n/messages/${lang}/workspaces/editor.ts`, 'utf8'),
  )[1];
const pickTool = (page, lang, key) =>
  page
    .getByRole('button', { name: toolLabel(lang, key), exact: true })
    .first()
    .click();
/** A point of the sample page (points from the top left) on screen. */
async function onScreen(page, { x, y, w = 0, h = 0 }) {
  const b = await page.locator('svg[role="application"]').first().boundingBox();
  const z = b.width / 595;
  return { x: b.x + x * z, y: b.y + y * z, w: w * z, h: h * z };
}
/** Like onScreen, scrolling the editor first when the point is low on the screen (taller headers in some languages). */
async function inView(page, spot) {
  const p = await onScreen(page, spot);
  if (p.y < 620) return p;
  await page.mouse.move(640, 450);
  await page.mouse.wheel(0, p.y - 450);
  await page.waitForTimeout(700);
  return onScreen(page, spot);
}
const ACTIONS = {
  async hover(page, lang, doc) {
    await pickTool(page, lang, 'editText');
    const p = await inView(page, doc.spot(doc.edit[0]));
    await page.mouse.move(p.x, p.y);
    await page.waitForTimeout(800);
  },
  async edit(page, lang, doc) {
    const [from, to] = doc.edit;
    await pickTool(page, lang, 'editText');
    const p = await inView(page, doc.spot(from));
    await page.mouse.click(p.x, p.y);
    await page.waitForTimeout(1500);
    await page.evaluate((text) => {
      const box = document.activeElement;
      const i = box instanceof HTMLTextAreaElement ? box.value.indexOf(text) : -1;
      if (i < 0) throw new Error(`no text box holding "${text}"`);
      box.setSelectionRange(i, i + text.length);
    }, from);
    await page.keyboard.type(to, { delay: 40 });
    await page.waitForTimeout(2000);
    // No hover outline from the pointer, and no notice over the edited line (the page may have scrolled).
    await page.mouse.move(5, 500);
    if ((await onScreen(page, doc.spot(from))).y > 650) {
      const dismiss = /dismiss: '([^']+)'/.exec(
        readFileSync(`src/i18n/messages/${lang}/workspaces/editor.ts`, 'utf8'),
      )[1];
      await page.getByRole('button', { name: dismiss, exact: true }).first().click();
    }
    await page.waitForTimeout(500);
  },
  /** Select & Move is the PDF Editor's first tool: click the picture, then drag it a little. */
  async picture(page, lang, doc) {
    const p = await inView(page, doc.spot());
    await page.mouse.click(p.x, p.y);
    await page.waitForTimeout(1500);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.mouse.move(p.x + 30, p.y + 20, { steps: 8 });
    await page.mouse.up();
    // Close the "taken off the page" notice: it would cover the bottom of the page.
    const dismiss = /dismiss: '([^']+)'/.exec(
      readFileSync(`src/i18n/messages/${lang}/workspaces/editor.ts`, 'utf8'),
    )[1];
    await page.getByRole('button', { name: dismiss, exact: true }).first().click();
    await page.mouse.move(5, 500);
    await page.waitForTimeout(1000);
  },
  async whiteout(page, lang, doc) {
    await pickTool(page, lang, 'whiteout');
    const p = await inView(page, doc.spot(doc.edit[0]));
    await page.mouse.move(p.x - p.w / 2 - 4, p.y - p.h * 0.9);
    await page.mouse.down();
    await page.mouse.move(p.x + p.w / 2 + 4, p.y + p.h * 0.7, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(1200);
  },
};

const LOREM = [
  'Revenue grew steadily across all regions this quarter, driven by renewals and two new enterprise customers.',
  'Operating costs stayed within budget. Hosting costs fell after the move to the new infrastructure in May.',
  'The support team answered 1,240 requests with a median first response time of three hours.',
  'Next quarter we will focus on onboarding, documentation and the mobile experience.',
];

async function textPdf(title, pages = 3) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let p = 1; p <= pages; p++) {
    const page = doc.addPage([595, 842]);
    page.drawRectangle({ x: 0, y: 782, width: 595, height: 60, color: rgb(0.11, 0.2, 0.36) });
    page.drawText(title, { x: 50, y: 805, size: 20, font: bold, color: rgb(1, 1, 1) });
    page.drawText(`Section ${p}`, { x: 50, y: 730, size: 16, font: bold });
    let y = 700;
    for (let i = 0; i < 9; i++) {
      for (const line of LOREM[(i + p) % LOREM.length].match(/.{1,80}(\s|$)/g)) {
        page.drawText(line.trim(), { x: 50, y, size: 11, font });
        y -= 16;
      }
      y -= 10;
    }
    page.drawText(`Page ${p} of ${pages}`, { x: 270, y: 30, size: 9, font, color: rgb(0.4, 0.4, 0.4) });
  }
  return {
    name: `${title.toLowerCase().replace(/\W+/g, '-')}.pdf`,
    mimeType: 'application/pdf',
    buffer: Buffer.from(await doc.save()),
  };
}

async function formPdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  page.drawText('Membership application', { x: 50, y: 780, size: 20, font });
  const form = doc.getForm();
  ['Full name', 'Email', 'Phone', 'City'].forEach((label, i) => {
    const y = 700 - i * 60;
    page.drawText(label, { x: 50, y: y + 25, size: 11, font });
    form
      .createTextField(label.toLowerCase().replace(' ', '_'))
      .addToPage(page, { x: 50, y, width: 300, height: 20 });
  });
  page.drawText('I agree to the club rules', { x: 75, y: 445, size: 11, font });
  form.createCheckBox('agree').addToPage(page, { x: 50, y: 442, width: 14, height: 14 });
  return { name: 'membership-form.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
}

const svgPage = (lines) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="1754"><rect width="100%" height="100%" fill="#f4f1ea"/>
  ${lines.map((l, i) => `<text x="110" y="${200 + i * 52}" font-family="Times New Roman" font-size="${i ? 30 : 46}" fill="#222" transform="rotate(0.6)">${l}</text>`).join('')}</svg>`);

async function scanPdf() {
  const png = await sharp(svgPage(['Rental agreement', ...LOREM.flatMap((l) => l.match(/.{1,60}(\s|$)/g))]))
    .blur(0.6)
    .png()
    .toBuffer();
  const doc = await PDFDocument.create();
  const img = await doc.embedPng(png);
  doc.addPage([595, 842]).drawImage(img, { x: 0, y: 0, width: 595, height: 842 });
  return {
    name: 'scanned-agreement.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(await doc.save()),
  };
}

async function photos() {
  const colors = ['#d9cbb0', '#c7d3dd', '#d6d0c4'];
  return Promise.all(
    ['Receipt — Café du Port', 'Receipt — Hardware store', 'Receipt — Train ticket'].map(async (t, i) => ({
      name: `receipt-${i + 1}.jpg`,
      mimeType: 'image/jpeg',
      buffer: await sharp(
        Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><rect width="100%" height="100%" fill="${colors[i]}"/>
        <rect x="150" y="100" width="600" height="1000" fill="#fff"/><text x="200" y="200" font-family="Courier New" font-size="34">${t}</text>
        ${[1, 2, 3, 4].map((n) => `<text x="200" y="${280 + n * 60}" font-family="Courier New" font-size="28">Item ${n} ........ ${(n * 3.5).toFixed(2)} EUR</text>`).join('')}</svg>`),
      )
        .jpeg({ quality: 85 })
        .toBuffer(),
    })),
  );
}

/** A report with every other page empty, like a duplex scan of single-sided paper. */
async function blanksPdf() {
  const src = await PDFDocument.load((await textPdf('Scanned report', 3)).buffer);
  const doc = await PDFDocument.create();
  for (const page of await doc.copyPages(src, [0, 1, 2])) {
    doc.addPage(page);
    doc.addPage([595, 842]);
  }
  return { name: 'scanned-report.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
}

/** A PDF with two embedded pictures. */
async function picturesPdf() {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  page.drawText('Product sheet', { x: 50, y: 780, size: 22, font });
  const [a, b] = await photos();
  page.drawImage(await doc.embedJpg(a.buffer), { x: 50, y: 330, width: 230, height: 307 });
  page.drawImage(await doc.embedJpg(b.buffer), { x: 315, y: 330, width: 230, height: 307 });
  return { name: 'product-sheet.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await doc.save()) };
}

/** The smallest valid .docx (one paragraph); only selected in the tool, never converted. */
function docx() {
  const xml = (body) => strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${body}`);
  const buffer = zipSync({
    '[Content_Types].xml': xml(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    '_rels/.rels': xml(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    'word/document.xml': xml(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Quarterly report</w:t></w:r></w:p></w:body></w:document>',
    ),
  });
  return [
    {
      name: 'quarterly-report.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      buffer: Buffer.from(buffer),
    },
  ];
}

const SAMPLES = {
  report: async () => [await textPdf('Quarterly report')],
  letter: async () => [await textPdf('Service agreement', 2)],
  merge: async () => [
    await textPdf('Cover letter', 1),
    await textPdf('Quarterly report'),
    await textPdf('Appendix', 2),
  ],
  scan: async () => [await scanPdf()],
  form: async () => [await formPdf()],
  photos,
  photo: async () => (await photos()).slice(0, 1),
  blanks: async () => [await blanksPdf()],
  pictures: async () => [await picturesPdf()],
  docx: async () => docx(),
};

const base = process.argv[2] ?? 'http://localhost:3101';
const only = new Set(process.argv.slice(3));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
// A fresh profile per shot: the editors reopen the last document (24-hour recovery) otherwise.
async function newPage(lang) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
    locale: lang,
  });
  await context.addCookies([{ name: 'pdfnova-lang', value: lang, url: base }]);
  // No visit statistics from these runs (they may point at the live site for the server tools).
  await context.route('**/api/analytics**', (route) => route.abort());
  return context.newPage();
}

async function shoot(lang, path, out, files, act) {
  if (existsSync(out + '.webp')) return;
  const page = await newPage(lang);
  // Without a timeout a missing input or a stuck page would wait forever.
  page.setDefaultTimeout(30_000);
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  if (files) {
    // An edit sample is made only when its shot is missing.
    const doc = typeof files === 'function' ? await files() : null;
    if (doc) files = [doc.file];
    // Input 0 is the header's "Open a file" dialog; take the tool's first input that accepts the sample's type
    // (the signature tool also has an image input).
    const kind = { 'application/pdf': 'pdf', 'image/jpeg': 'image' }[files[0].mimeType] ?? '.docx';
    const accepts = await page.locator('input[type=file]').evaluateAll((els) => els.map((e) => e.accept));
    const index = accepts.findIndex((a, i) => i > 0 && a.includes(kind));
    await page.locator('input[type=file]').nth(index).setInputFiles(files);
    await page.waitForTimeout(4000);
    if (act) await ACTIONS[act](page, lang, doc);
  }
  await page.screenshot({ path: out + '.png' });
  await sharp(out + '.png')
    .webp({ quality: 82 })
    .toFile(out + '.webp');
  rmSync(out + '.png');
  await page.context().close();
  console.log(out + '.webp');
}

for (const [slug, s] of Object.entries(SHOTS)) {
  if (only.size && !only.has(slug)) continue;
  const dir = `public/blog/${slug}`;
  mkdirSync(dir, { recursive: true });
  const files = s.shots ? null : await SAMPLES[s.sample]();
  for (const lang of LOCALES) {
    const prefix = lang === 'en' ? '' : `/${lang}`;
    const suffix = lang === 'en' ? '' : `-${lang}`;
    const shots = s.shots
      ? s.shots.map(([name, act, sample = s.sample]) => [
          name,
          s.path,
          act && (() => EDIT_SAMPLES[sample](lang)), // no action: the tool as it opens
          act,
        ])
      : [
          ['start', s.path],
          ['workspace', s.workspacePath ?? s.path, files],
        ];
    for (const [name, path, sample, act] of shots)
      await shoot(lang, prefix + path, `${dir}/${name}${suffix}`, sample, act).catch((error) => {
        process.exitCode = 1;
        console.error(`FAILED ${dir}/${name}${suffix}: ${error.message.split('\n')[0]}`);
      });
  }
}

// Card copies (640 px) of every screenshot, made once.
for (const slug of readdirSync('public/blog')) {
  for (const file of readdirSync(`public/blog/${slug}`)) {
    if (!file.endsWith('.webp') || file.endsWith('-sm.webp')) continue;
    const small = `public/blog/${slug}/${file.replace(/\.webp$/, '-sm.webp')}`;
    if (existsSync(small)) continue;
    await sharp(`public/blog/${slug}/${file}`).resize({ width: 640 }).webp({ quality: 78 }).toFile(small);
    console.log(small);
  }
}
await browser.close();
