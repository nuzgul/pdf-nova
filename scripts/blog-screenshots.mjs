// Screenshots for the blog guides (public/blog/<slug>/{start,workspace}[-fr].webp, 1280×800).
// Run against a local server of this checkout (`npm run build && npx next start -p 3101`); the server tools
// (what-is-pdf-a, summarize-pdf-with-ai) need the live site as base. Files are only loaded, never processed:
//   PLAYWRIGHT_CHROMIUM_EXECUTABLE="C:\Program Files\Google\Chrome\Application\chrome.exe" \
//     node scripts/blog-screenshots.mjs [http://localhost:3101] [slug …]
// "start" = the tool as it opens; "workspace" = the tool with a sample document (made here, no real data).
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import sharp from 'sharp';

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
};
const FRENCH = new Set([
  'edit-pdf-text-online',
  'compress-pdf-without-losing-quality',
  'merge-pdf-files-in-order',
  'ocr-scanned-pdf-searchable',
  'convert-pdf-to-word-keep-layout',
  'sign-pdf-without-printing',
  'fill-pdf-form-online',
  'photos-to-pdf',
  'split-pdf-extract-pages',
  'what-is-pdf-a',
  'are-online-pdf-tools-safe',
  'summarize-pdf-with-ai',
]);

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
};

const base = process.argv[2] ?? 'http://localhost:3101';
const only = new Set(process.argv.slice(3));
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
});
// A fresh profile per shot: the editors reopen the last document (24-hour recovery) otherwise.
async function newPage() {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    colorScheme: 'light',
    locale: 'en-US',
  });
  await context.addCookies([{ name: 'pdfnova-lang', value: 'en', url: base }]);
  // No visit statistics from these runs (they may point at the live site for the server tools).
  await context.route('**/api/analytics**', (route) => route.abort());
  return context.newPage();
}

async function shoot(path, out, files) {
  const page = await newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  if (files) {
    // Input 0 is the header's "Open a file" dialog; take the tool's first input that accepts the sample's type
    // (the signature tool also has an image input).
    const kind = files[0].mimeType === 'application/pdf' ? 'pdf' : 'image';
    const accepts = await page.locator('input[type=file]').evaluateAll((els) => els.map((e) => e.accept));
    const index = accepts.findIndex((a, i) => i > 0 && a.includes(kind));
    await page.locator('input[type=file]').nth(index).setInputFiles(files);
    await page.waitForTimeout(4000);
  }
  await page.screenshot({ path: out + '.png' });
  await sharp(out + '.png')
    .webp({ quality: 82 })
    .toFile(out + '.webp');
  (await import('node:fs')).rmSync(out + '.png');
  await page.context().close();
  console.log(out + '.webp');
}

for (const [slug, s] of Object.entries(SHOTS)) {
  if (only.size && !only.has(slug)) continue;
  const dir = `public/blog/${slug}`;
  mkdirSync(dir, { recursive: true });
  const files = await SAMPLES[s.sample]();
  for (const lang of FRENCH.has(slug) ? ['', '/fr'] : ['']) {
    const suffix = lang ? '-fr' : '';
    await shoot(lang + s.path, `${dir}/start${suffix}`);
    await shoot(lang + (s.workspacePath ?? s.path), `${dir}/workspace${suffix}`, files);
  }
}
await browser.close();
