/**
 * Before/after contact sheets for people to look at (photo with the detected outline | auto | clean | bw).
 * Not part of the normal run: SCAN_EXAMPLES=1 npx vitest run src/lib/scan/examples.test.ts
 * Writes docs/scan-engine/examples/synth-<scene>.jpg (≤ 200 KB each).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { detectDocument } from './detect';
import { renderPage } from './pipeline';
import { SCENES, makeScene } from './testing/synth';
import { DEFAULT_ADJUSTMENTS, type Pixels } from './types';

const OUT = path.resolve('docs/scan-engine/examples');
const H = 620;

const toJpeg = (p: Pixels) =>
  sharp(Buffer.from(p.data.buffer, p.data.byteOffset, p.data.byteLength), {
    raw: { width: p.width, height: p.height, channels: 4 },
  })
    .removeAlpha()
    .png()
    .toBuffer();

describe.runIf(process.env.SCAN_EXAMPLES === '1')('example contact sheets', () => {
  it.each([
    'wood-frontal',
    'perspective',
    'yellow-lowlight',
    'cloth-hand-shadow',
    'light-desk',
    'receipt',
    'certificate',
    'white-on-white',
  ])(
    '%s',
    async (name) => {
      mkdirSync(OUT, { recursive: true });
      const scene = makeScene(SCENES.find((s) => s.name === name)!);
      const { photo } = scene;
      const d = detectDocument(photo);
      const pts = d.quad.map((p) => `${p.x * photo.width},${p.y * photo.height}`).join(' ');
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${photo.width}" height="${photo.height}"><polygon points="${pts}" fill="none" stroke="${d.found ? '#00e676' : '#ff5252'}" stroke-width="6"/></svg>`;
      const outlined = await sharp(await toJpeg(photo))
        .composite([{ input: Buffer.from(svg) }])
        .png()
        .toBuffer();
      const pages = await Promise.all(
        (['auto', 'clean', 'bw'] as const).map((filter) =>
          toJpeg(renderPage(photo, { quad: d.quad, rotation: 0, filter, adjust: DEFAULT_ADJUSTMENTS }, 1600)),
        ),
      );
      const tiles = await Promise.all(
        [outlined, ...pages].map((b) => sharp(b).resize({ height: H }).toBuffer({ resolveWithObject: true })),
      );
      let left = 0;
      const composite = tiles.map((t) => {
        const c = { input: t.data, left, top: 0 };
        left += t.info.width + 8;
        return c;
      });
      const file = path.join(OUT, `synth-${name}.jpg`);
      let quality = 80;
      let buf: Buffer;
      do {
        buf = await sharp({ create: { width: left - 8, height: H, channels: 3, background: '#222' } })
          .composite(composite)
          .jpeg({ quality })
          .toBuffer();
        quality -= 8;
      } while (buf.length > 200_000 && quality > 30);
      writeFileSync(file, buf);
      expect(buf.length).toBeLessThanOrEqual(200_000);
    },
    60_000,
  );
});
