// Recording helpers: CDP screencast of the live site + mouse/marker log for the compositor.
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const now = () => Date.now() / 1000;

async function launch(viewport = { width: 1600, height: 900 }) {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    viewport,
    locale: 'en-US',
    colorScheme: process.env.THEME === 'dark' ? 'dark' : 'light',
    acceptDownloads: true,
  });
  await ctx.addInitScript(() => {
    try { localStorage.setItem('pdfnova:analytics-excluded', '1'); } catch {}
  });
  const page = await ctx.newPage();
  return { browser, ctx, page };
}

function recorder(ctx, page, dir, size = { width: 1600, height: 900 }) {
  fs.mkdirSync(dir, { recursive: true });
  const frames = [], mouse = [], marks = [];
  const cur = { x: 800, y: 450, down: false };
  let cdp, n = 0;
  const writes = [];
  const logMouse = () => mouse.push({ t: now(), x: cur.x, y: cur.y, down: cur.down });
  return {
    async start() {
      cdp = await ctx.newCDPSession(page);
      cdp.on('Page.screencastFrame', (f) => {
        const i = n++;
        const file = path.join(dir, `f${String(i).padStart(5, '0')}.png`);
        writes.push(fs.promises.writeFile(file, Buffer.from(f.data, 'base64')));
        frames.push({ i, t: f.metadata.timestamp, file: path.basename(file) });
        cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
      });
      await cdp.send('Page.startScreencast', { format: 'png', maxWidth: size.width, maxHeight: size.height, everyNthFrame: 1 });
      marks.push({ t: now(), name: 'start' });
      logMouse();
    },
    mark(name) { marks.push({ t: now(), name }); },
    pos() { return { ...cur }; },
    async moveTo(x, y, ms = 700) {
      const sx = cur.x, sy = cur.y, t0 = Date.now();
      let el = 0;
      while (el < ms) {
        const k = easeInOut(Math.min(1, el / ms));
        cur.x = sx + (x - sx) * k; cur.y = sy + (y - sy) * k;
        await page.mouse.move(cur.x, cur.y);
        logMouse();
        await sleep(16);
        el = Date.now() - t0;
      }
      cur.x = x; cur.y = y; await page.mouse.move(x, y); logMouse();
    },
    async down() { cur.down = true; await page.mouse.down(); logMouse(); },
    async up() { cur.down = false; await page.mouse.up(); logMouse(); },
    async click(x, y, ms = 700) {
      if (x !== undefined) await this.moveTo(x, y, ms);
      await sleep(120); await this.down(); await sleep(90); await this.up();
    },
    async clickEl(loc, ms = 700, dx = 0, dy = 0) {
      const b = await loc.boundingBox();
      await this.click(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy, ms);
    },
    async drag(x1, y1, x2, y2, ms = 1200) {
      await this.moveTo(x1, y1, 500); await sleep(120); await this.down(); await sleep(100);
      await this.moveTo(x2, y2, ms); await sleep(120); await this.up();
    },
    async type(text, delay = 70) { await page.keyboard.type(text, { delay }); },
    async stop() {
      marks.push({ t: now(), name: 'end' });
      await cdp.send('Page.stopScreencast').catch(() => {});
      await Promise.all(writes);
      fs.writeFileSync(path.join(dir, 'log.json'), JSON.stringify({ frames, mouse, marks }));
      console.log('frames', frames.length, 'duration', (frames.at(-1).t - frames[0].t).toFixed(2), 's');
      for (const m of marks) console.log('  mark', m.name, (m.t - marks[0].t).toFixed(2));
    },
  };
}

module.exports = { launch, recorder, sleep };
