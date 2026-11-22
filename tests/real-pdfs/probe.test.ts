// TEMPORARY probe (deleted before the end of the round).
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { it } from 'vitest';
import { lineAnchor } from '@/features/editor/lift';
import { textRunsFromPage } from '@/features/editor/text-runs';
import { scanPage } from '@/lib/pdf/scan-page';

const DIR = path.resolve('tests/fixtures/real-pdfs');
it.runIf(!!process.env.PROBE)('probe', async () => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const out: unknown[] = [];
  for (const spec of process.env.PROBE!.split(';')) {
    const [file, find, pageS] = spec.split('|');
    const pageIndex = Number(pageS ?? 0);
    const bytes = new Uint8Array(readFileSync(path.join(DIR, file)));
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(bytes),
      standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
    }).promise;
    const page = await doc.getPage(pageIndex + 1);
    const scan = scanPage(await PDFDocument.load(bytes), pageIndex);
    const runs = await textRunsFromPage(page, scan, async () => pdfjs.OPS);
    const width = page.getViewport({ scale: 1 }).width;
    for (const r of runs.filter((r) => !find || r.text.includes(find)))
      out.push({
        text: r.text,
        x: r.x,
        w: r.w,
        rot: r.rotation,
        align: r.align,
        dir: r.dir,
        lines: r.lines,
        anchor: lineAnchor(r, runs, width),
        glyphLines: !!r.glyphLines,
        gl: process.env.PROBE_GL ? r.glyphLines : undefined,
        removal: r.removal?.method,
      });
    if (process.env.PROBE_SHOWS)
      out.push(
        scan.shows
          .filter((s) => s.chars?.length)
          .map((s) => ({ chars: s.chars!.join(''), pts: s.points.slice(0, 4), font: s.font })),
      );
    await doc.loadingTask.destroy();
  }
  writeFileSync(
    process.env.PROBE_OUT ?? 'C:/Users/NazGouL/AppData/Local/Temp/claude/088f50d56aadd9ed/5c5ceb34-0a26-4f7b-996a-cb8824ea1190/scratchpad/probe.json',
    JSON.stringify(out, null, 1),
  );
}, 120_000);
