// Records the Edit PDF sequence on the live site: edit a word, move the line, highlight, add text, sign, save.
const { launch, recorder, sleep } = require('./rec.cjs');
const path = require('node:path');
(async () => {
  const dir = process.argv[2];
  const { browser, page, ctx } = await launch();
  // The editor scrolls internally; focus changes must never shift the whole page.
  await ctx.addInitScript(() => {
    addEventListener('scroll', () => {
      if (scrollY) scrollTo(0, 0);
    });
  });
  await page.goto('https://pdf-nova.com/edit-pdf', { waitUntil: 'networkidle' });
  const tool = page.getByRole('region', { name: 'Edit PDF Text tool' });
  await tool.locator('input[type="file"]').first().setInputFiles(path.resolve(__dirname, 'demo-proposal.pdf'));
  const surface = tool.getByRole('application', { name: 'Page 1 editing surface' });
  await surface.waitFor({ state: 'visible', timeout: 30000 });
  await sleep(2500);
  const rec = recorder(ctx, page, dir);
  const sb0 = await surface.boundingBox();
  const z = sb0.width / 595;
  // PDF points -> viewport pixels, read from the live surface box (the editor scrolls internally).
  const pt = async (x, y) => {
    const b = await surface.boundingBox();
    return [b.x + x * z, b.y + (842 - y) * z];
  };
  await page.mouse.move(900, 700);
  await rec.start();
  await sleep(800);

  // ---- 1. Edit text: Status: Draft -> Status: Approved
  rec.mark('edit_start');
  const [x, y] = await pt(118, 672);
  await rec.click(x, y, 900); // lifts the line, inline textarea appears
  await sleep(700);
  await rec.moveTo(x + 2, y, 200);
  await sleep(100);
  await page.mouse.dblclick(x + 2, y); // selects the word "Draft"
  await sleep(500);
  await rec.type('Approved', 85);
  await sleep(900);
  await page.keyboard.press('Escape');
  rec.mark('edit_done');
  await sleep(500);
  const dismiss = page.getByRole('button', { name: 'Dismiss' });
  if (await dismiss.isVisible().catch(() => false)) {
    await rec.clickEl(dismiss, 600);
    await sleep(300);
  }

  // ---- 2. Move: drag the "Proposal 2026-07" label (Edit Text tool moves existing text directly)
  rec.mark('move_start');
  await rec.clickEl(tool.getByRole('button', { name: 'Edit Text', exact: true }), 700);
  await sleep(350);
  const [mx, my] = await pt(490, 803);
  const [tx, ty] = await pt(455, 712);
  await rec.drag(mx, my, tx, ty, 1500);
  await sleep(700);
  if (await dismiss.isVisible().catch(() => false)) {
    await rec.clickEl(dismiss, 600);
    await sleep(300);
  }
  rec.mark('move_done');

  // ---- 3. Highlight the first bullet
  rec.mark('highlight_start');
  await rec.clickEl(tool.getByRole('button', { name: 'Highlight', exact: true }), 800);
  await sleep(400);
  const [hx1, hy1] = await pt(76, 546), [hx2, hy2] = await pt(336, 533);
  await rec.drag(hx1, hy1, hx2, hy2, 1300);
  await sleep(900);
  rec.mark('highlight_done');

  // ---- 4. Add text where the status label used to be
  rec.mark('addtext_start');
  await rec.clickEl(tool.getByRole('button', { name: 'Add Text', exact: true }), 800);
  await sleep(400);
  // to the right of the status line; start above the cover that hides the original line (a drag on it would move it)
  const [ax1, ay1] = await pt(190, 687), [ax2, ay2] = await pt(470, 663);
  await rec.drag(ax1, ay1, ax2, ay2, 700);
  await sleep(250);
  await rec.type('Prepared for leadership review', 32);
  await sleep(350);
  await page.keyboard.press('Escape');
  await sleep(200);
  // position the new text a touch lower (shows "positions the text")
  const [px, py] = await pt(330, 677);
  await rec.drag(px, py, px + 10 * z, py + 4 * z, 500);
  await sleep(450);
  rec.mark('addtext_done');

  // ---- 5. Signature: scroll down, type a signature (preparation), then place and resize it
  rec.mark('sign_prep');
  await rec.moveTo(720, 540, 600);
  for (let i = 0; i < 16; i++) {
    await page.mouse.wheel(0, 50);
    await sleep(40);
  }
  await sleep(600);
  const sigBtn = tool.getByRole('button', { name: 'Signature', exact: true });
  const sigBox = await sigBtn.boundingBox();
  await rec.click(sigBox.x + 28, sigBox.y + sigBox.height / 2, 900);
  const dialog = page.getByRole('dialog', { name: 'Add your signature' });
  await dialog.waitFor();
  await sleep(500);
  await rec.clickEl(dialog.getByRole('tab', { name: 'Type' }), 700);
  await sleep(500);
  const field = dialog.getByRole('textbox').first();
  await rec.clickEl(field, 600);
  await rec.type('Alex Morgan', 90);
  await sleep(400);
  rec.mark('sign_start');
  await sleep(250);
  await rec.clickEl(dialog.getByRole('button', { name: 'Use signature', exact: true }), 550);
  await sleep(400);
  rec.mark('sign_placed');
  const sig = surface.locator('g[data-object-id]').filter({ has: page.locator('image') }).first();
  const sbb = await sig.boundingBox();
  console.log('signature box', JSON.stringify(sbb));
  const [gx, gy] = await pt(458, 174);
  await rec.drag(sbb.x + sbb.width / 2, sbb.y + sbb.height / 2, gx, gy, 950);
  await sleep(250);
  const sbb2 = await sig.boundingBox();
  await rec.drag(sbb2.x + sbb2.width - 2, sbb2.y + sbb2.height - 2, sbb2.x + sbb2.width - 76, sbb2.y + sbb2.height - 26, 650);
  await sleep(500);
  rec.mark('sign_done');

  // ---- 6. Save & Download
  rec.mark('save_start');
  const dl = page.waitForEvent('download', { timeout: 30000 }).catch(() => null);
  await rec.clickEl(tool.getByRole('button', { name: 'Save & Download' }), 800);
  const d = await dl;
  console.log('download', d && d.suggestedFilename());
  await sleep(2200);
  rec.mark('saved');
  await rec.moveTo(1100, 600, 800);
  await sleep(1200);
  await rec.stop();
  await page.screenshot({ path: path.join(dir, 'final.png') });
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
