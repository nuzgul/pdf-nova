import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { slideSizeFor, writePptx, type DeckSpec } from './pptx';
import { resolveSoffice } from '@/services/conversion/soffice';

/** LibreOffice for the integration check (LIBREOFFICE_PATH: a path or `auto`). */
const soffice = resolveSoffice(process.env.LIBREOFFICE_PATH);

// 1×1 PNG.
const PNG = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='),
  (c) => c.charCodeAt(0),
);

const deck = (): DeckSpec => ({
  width: 720,
  height: 405,
  slides: [
    {
      background: { image: PNG, type: 'png' },
      texts: [
        {
          x: 60,
          y: 40,
          width: 400,
          height: 40,
          lines: [[{ text: 'Quarterly review', size: 32, bold: true, font: 'Arial', color: 'C9201D' }]],
        },
        {
          x: 60,
          y: 120,
          width: 400,
          height: 60,
          lineSpacing: 24,
          lines: [
            [
              { text: 'Revenue ', size: 18, font: 'Arial' },
              { text: 'up 12%', size: 18, italic: true, font: 'Arial', color: '1a7f37' },
            ],
            [{ text: 'Costs & "risks" <flat>', size: 18, font: 'Arial' }],
          ],
        },
        {
          x: 600,
          y: 200,
          width: 120,
          height: 20,
          rotation: -90,
          lines: [[{ text: 'Side note', size: 12, font: 'Times New Roman' }]],
        },
      ],
    },
    { background: { color: 'F4F1EC' }, texts: [] },
  ],
});

describe('PPTX writer', () => {
  it('fits pages into PowerPoint slide limits', () => {
    expect(slideSizeFor(595, 842)).toEqual({ width: 595, height: 842, scale: 1 });
    const poster = slideSizeFor(2384, 6741); // A0 is taller than 56 inches
    expect(poster.height).toBeCloseTo(4032);
    expect(poster.scale).toBeCloseTo(4032 / 6741);
    expect(slideSizeFor(200, 36).height).toBeCloseTo(72); // tiny labels are scaled up
  });

  it('writes a complete package with positioned, styled and escaped text', () => {
    const files = unzipSync(writePptx(deck()));
    expect(Object.keys(files)[0]).toBe('[Content_Types].xml');
    expect(Object.keys(files).sort()).toEqual([
      '[Content_Types].xml',
      '_rels/.rels',
      'ppt/_rels/presentation.xml.rels',
      'ppt/media/image1.png',
      'ppt/presProps.xml',
      'ppt/presentation.xml',
      'ppt/slideLayouts/_rels/slideLayout1.xml.rels',
      'ppt/slideLayouts/slideLayout1.xml',
      'ppt/slideMasters/_rels/slideMaster1.xml.rels',
      'ppt/slideMasters/slideMaster1.xml',
      'ppt/slides/_rels/slide1.xml.rels',
      'ppt/slides/_rels/slide2.xml.rels',
      'ppt/slides/slide1.xml',
      'ppt/slides/slide2.xml',
      'ppt/tableStyles.xml',
      'ppt/theme/theme1.xml',
      'ppt/viewProps.xml',
    ]);
    const presentation = strFromU8(files['ppt/presentation.xml']);
    expect(presentation).toContain('<p:sldSz cx="9144000" cy="5143500"/>');
    expect(presentation).toContain('<p:sldId id="256" r:id="rId6"/><p:sldId id="257" r:id="rId7"/>');

    const slide = strFromU8(files['ppt/slides/slide1.xml']);
    expect(slide).toContain('<a:blip r:embed="rId2"/>');
    expect(slide).toContain('<a:off x="762000" y="508000"/><a:ext cx="5080000" cy="508000"/>');
    expect(slide).toContain(
      '<a:rPr lang="en-US" sz="3200" b="1" i="0" dirty="0"><a:solidFill><a:srgbClr val="C9201D"/></a:solidFill><a:latin typeface="Arial"/>',
    );
    expect(slide).toContain('<a:srgbClr val="1A7F37"/>');
    expect(slide).toContain('<a:spcPts val="2400"/>');
    expect(slide).toContain('Costs &amp; &quot;risks&quot; &lt;flat&gt;');
    expect(slide).toContain('<a:xfrm rot="16200000">');
    expect(strFromU8(files['ppt/slides/_rels/slide1.xml.rels'])).toContain('Target="../media/image1.png"');
    expect(strFromU8(files['ppt/slides/slide2.xml'])).toContain('<a:srgbClr val="F4F1EC"/>');
    expect(strFromU8(files['ppt/slides/_rels/slide2.xml.rels'])).not.toContain('image');
  });

  it('refuses slide sizes PowerPoint cannot open', () => {
    expect(() => writePptx({ ...deck(), width: 5000 })).toThrow(/outside/);
    expect(() => writePptx({ width: 720, height: 405, slides: [] })).toThrow(/at least one slide/);
  });

  // LibreOffice opens the deck and prints it; the text must be where it was placed.
  it.skipIf(!soffice)(
    'opens in LibreOffice with the text where it was placed',
    async () => {
      const dir = mkdtempSync(path.join(tmpdir(), 'pptx-check-'));
      try {
        writeFileSync(path.join(dir, 'deck.pptx'), writePptx(deck()));
        execFileSync(
          soffice!,
          [
            '--headless',
            `-env:UserInstallation=file://${dir}/profile`,
            '--convert-to',
            'pdf',
            '--outdir',
            dir,
            path.join(dir, 'deck.pptx'),
          ],
          { stdio: 'ignore', timeout: 60_000 },
        );
        const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
        const task = getDocument({ data: new Uint8Array(readFileSync(path.join(dir, 'deck.pdf'))) });
        const pdf = await task.promise;
        expect(pdf.numPages).toBe(2);
        const page = await pdf.getPage(1);
        const viewport = page.getViewport({ scale: 1 });
        expect([Math.round(viewport.width), Math.round(viewport.height)]).toEqual([720, 405]);
        const items = (await page.getTextContent()).items.filter((it) => 'str' in it && it.str.trim());
        const text = items.map((it) => ('str' in it ? it.str : '')).join(' ');
        for (const s of ['Quarterly review', 'Revenue', 'up 12%', 'Costs & "risks" <flat>', 'Side note'])
          expect(text).toContain(s);
        const title = items.find((it) => 'str' in it && it.str.startsWith('Quarterly'));
        // x as placed; baseline one ascent below the top of the box.
        expect(title && 'transform' in title ? title.transform[4] : NaN).toBeCloseTo(60, 0);
        const baseline = title && 'transform' in title ? 405 - title.transform[5] : NaN;
        expect(baseline).toBeGreaterThan(40 + 32 * 0.75);
        expect(baseline).toBeLessThan(40 + 32 * 1.05);
        await task.destroy();
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    90_000,
  );
});
