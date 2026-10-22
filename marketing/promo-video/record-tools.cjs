// Short recordings of other real tools: Merge, PDF to Word, Compress, the tools directory and the homepage.
const { launch, recorder, sleep } = require('./rec.cjs');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const path = require('node:path');

async function smallPdf(title, pages) {
  const pdf = await PDFDocument.create();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < pages; i++) {
    const p = pdf.addPage([595, 842]);
    p.drawText(title, { x: 60, y: 740, size: 22, font: bold, color: rgb(0.106, 0.11, 0.102) });
    p.drawText(`Northwind Studio  ·  Page ${i + 1} of ${pages}`, { x: 60, y: 48, size: 8.5, font: reg, color: rgb(0.4, 0.4, 0.4) });
    for (let l = 0; l < 14; l++)
      p.drawText('Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.', {
        x: 60, y: 690 - l * 18, size: 10.5, font: reg, color: rgb(0.2, 0.2, 0.2),
      });
  }
  return Buffer.from(await pdf.save());
}

async function photoPdf() {
  const { createCanvas } = require('@napi-rs/canvas');
  const pdf = await PDFDocument.create();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const reg = await pdf.embedFont(StandardFonts.Helvetica);
  const titles = ['Site photos — north elevation', 'Site photos — interior', 'Site photos — materials'];
  for (let i = 0; i < 3; i++) {
    const c = createCanvas(2400, 1600), g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 2400, 1600);
    grd.addColorStop(0, ['#f3e7d3', '#d9e4ec', '#e8dcd2'][i]); grd.addColorStop(1, ['#8a6d5a', '#4a6a7a', '#6b5e52'][i]);
    g.fillStyle = grd; g.fillRect(0, 0, 2400, 1600);
    // fine texture so the JPEG is genuinely large
    for (let k = 0; k < 60000; k++) {
      g.fillStyle = `rgba(${(k * 37) % 255},${(k * 91) % 255},${(k * 53) % 255},0.12)`;
      g.fillRect((k * 7919) % 2400, (k * 104729) % 1600, 3 + (k % 9), 3 + (k % 7));
    }
    for (let k = 0; k < 24; k++) { g.fillStyle = `rgba(255,255,255,${0.08 + (k % 5) * 0.04})`; g.fillRect(k * 100, 900 - (k % 6) * 120, 60, 700); }
    const jpg = await pdf.embedJpg(c.toBuffer('image/jpeg', 100));
    const p = pdf.addPage([595, 842]);
    p.drawText(titles[i], { x: 60, y: 760, size: 18, font: bold, color: rgb(0.106, 0.11, 0.102) });
    p.drawImage(jpg, { x: 60, y: 380, width: 475, height: 316 });
    p.drawText('Captured on site, July 2026. Reference images for the design review.', { x: 60, y: 350, size: 10.5, font: reg, color: rgb(0.3, 0.3, 0.3) });
    p.drawText(`Northwind Studio  ·  Page ${i + 1} of 3`, { x: 60, y: 48, size: 8.5, font: reg, color: rgb(0.4, 0.4, 0.4) });
  }
  return Buffer.from(await pdf.save());
}

(async () => {
  const base = process.argv[2];
  const which = (process.argv[3] || 'merge,convert,compress,tools,home').split(',');
  const proposal = path.resolve(__dirname, 'demo-proposal.pdf');
  const { browser, page, ctx } = await launch();
  await ctx.addInitScript(() => {
    addEventListener('scroll', () => {
      if (scrollY && document.documentElement.dataset.lock) scrollTo(0, 0);
    });
  });
  const lock = () => page.evaluate(() => { document.documentElement.dataset.lock = '1'; });

  if (which.includes('merge')) {
    await page.goto('https://pdf-nova.com/merge-pdf', { waitUntil: 'networkidle' });
    await lock();
    const tool = page.getByRole('region', { name: 'Merge PDF tool' });
    await sleep(600);
    const rec = recorder(ctx, page, path.join(base, 'merge'));
    await page.mouse.move(700, 600);
    await rec.start();
    await sleep(600);
    rec.mark('files');
    await tool.locator('input[type="file"]').first().setInputFiles([
      { name: 'demo-proposal.pdf', mimeType: 'application/pdf', buffer: require('node:fs').readFileSync(proposal) },
      { name: 'quarterly-report.pdf', mimeType: 'application/pdf', buffer: await smallPdf('Quarterly Report', 3) },
      { name: 'appendix.pdf', mimeType: 'application/pdf', buffer: await smallPdf('Appendix', 2) },
    ]);
    await tool.getByText('appendix.pdf', { exact: true }).waitFor({ timeout: 20000 });
    await sleep(1400);
    rec.mark('merge_click');
    const dl = page.waitForEvent('download', { timeout: 30000 }).catch(() => null);
    await rec.clickEl(page.getByRole('button', { name: /Merge & Download PDF/ }), 1000);
    await dl;
    await sleep(1800);
    rec.mark('merged');
    await rec.stop();
  }

  if (which.includes('convert')) {
    await page.goto('https://pdf-nova.com/pdf-to-word', { waitUntil: 'networkidle' });
    await lock();
    const tool = page.getByRole('region', { name: 'PDF to Word tool' });
    await sleep(600);
    const rec = recorder(ctx, page, path.join(base, 'convert'));
    await page.mouse.move(700, 600);
    await rec.start();
    await sleep(600);
    rec.mark('files');
    await tool.locator('input[type="file"]').first().setInputFiles(proposal);
    await sleep(1800);
    rec.mark('convert_click');
    const dl = page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    const btn = page.getByRole('button', { name: /Convert (& Download|\d+ pages? to Word)/ }).first();
    if (await btn.isVisible().catch(() => false)) await rec.clickEl(btn, 1000);
    else console.log('convert: button not found');
    await tool
      .getByText('Your file is ready')
      .waitFor({ timeout: 60000 })
      .catch((e) => console.log('convert: no ready', e.message.slice(0, 60)));
    await dl;
    await sleep(1800);
    rec.mark('converted');
    await rec.stop();
  }

  if (which.includes('compress')) {
    await page.goto('https://pdf-nova.com/compress-pdf', { waitUntil: 'networkidle' });
    await lock();
    const tool = page.getByRole('region', { name: 'Compress PDF tool' });
    await sleep(600);
    const rec = recorder(ctx, page, path.join(base, 'compress'));
    await page.mouse.move(700, 600);
    await rec.start();
    await sleep(600);
    rec.mark('files');
    const photos = await photoPdf();
    console.log('photo pdf bytes', photos.length);
    await tool.locator('input[type="file"]').first().setInputFiles({ name: 'site-photos.pdf', mimeType: 'application/pdf', buffer: photos });
    await sleep(2200);
    rec.mark('compress_click');
    const dl = page.waitForEvent('download', { timeout: 60000 }).catch(() => null);
    await rec.clickEl(tool.getByRole('button', { name: 'Compress PDF', exact: true }), 1000);
    await tool
      .getByText('Your file is ready')
      .waitFor({ timeout: 60000 })
      .catch((e) => console.log('compress: no ready', e.message.slice(0, 60)));
    await dl;
    await sleep(1800);
    rec.mark('compressed');
    await rec.stop();
  }

  if (which.includes('tools')) {
    await page.goto('https://pdf-nova.com/tools', { waitUntil: 'networkidle' });
    await sleep(800);
    const rec = recorder(ctx, page, path.join(base, 'tools'));
    await page.mouse.move(900, 700);
    await rec.start();
    await sleep(800);
    rec.mark('scroll');
    for (let i = 0; i < 70; i++) {
      await page.mouse.wheel(0, 12);
      await sleep(33);
    }
    await sleep(1200);
    rec.mark('scrolled');
    await rec.stop();
  }

  if (which.includes('home')) {
    await page.goto('https://pdf-nova.com/', { waitUntil: 'networkidle' });
    await sleep(1000);
    const rec = recorder(ctx, page, path.join(base, 'home'));
    await page.mouse.move(1200, 820);
    await rec.start();
    await sleep(1500);
    rec.mark('scroll');
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, 10);
      await sleep(33);
    }
    await sleep(1200);
    rec.mark('scrolled');
    await rec.stop();
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
