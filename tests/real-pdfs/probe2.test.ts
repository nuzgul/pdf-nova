// TEMPORARY probe (deleted before the end of the round): one edit through the pipeline, with debug.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFDocument } from 'pdf-lib';
import { it } from 'vitest';
import { FONT_REGISTRY, libraryFontUrl } from '@/features/editor/font-library';
import { resolveFont, type FontChoice } from '@/features/editor/font-resolver';
import { liftRun, normalizeObject, sourceChoices } from '@/features/editor/lift';
import { textRunsFromPage } from '@/features/editor/text-runs';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { localLayout } from '@/lib/pdf/local-edit';
import { scanPage } from '@/lib/pdf/scan-page';

const DIR = path.resolve('tests/fixtures/real-pdfs');
const OUT =
  'C:/Users/NazGouL/AppData/Local/Temp/claude/088f50d56aadd9ed/5c5ceb34-0a26-4f7b-996a-cb8824ea1190/scratchpad/';
function face(choice: FontChoice): EmbeddedFont | undefined {
  if (choice.source !== 'library') return undefined;
  const f = FONT_REGISTRY.find((entry) => entry.name === choice.family)!;
  const file = `public/fonts/library/${libraryFontUrl(f, choice.weight, choice.italic).split('/fonts/library/')[1]}`;
  return {
    id: `${f.name}-${choice.weight}-${choice.italic}`,
    name: f.name,
    bytes: new Uint8Array(readFileSync(file)),
    subset: true,
    bold: choice.weight >= 600,
    italic: choice.italic,
    library: true,
    weight: choice.weight,
  };
}
it.runIf(!!process.env.PROBE)('probe2', async () => {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const log: unknown[] = [];
  (globalThis as { __subdbg?: (m: string) => void }).__subdbg = (m) => log.push(m);
  const [file, find, replace, pageS] = process.env.PROBE!.split('|');
  const pageIndex = Number(pageS ?? 0);
  let bytes: Uint8Array = file.startsWith('case:')
    ? (await (await import('../fixtures/precision/corpus')).buildCase(
        (await import('../fixtures/precision/corpus')).CASES.find((c) => c.name.startsWith(file.slice(5)))!,
      )).bytes
    : new Uint8Array(readFileSync(path.join(DIR, file)));
  for (const [a, b] of [
    [find, replace],
    ...(process.env.BACK ? [[replace, find]] : []),
  ]) {
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(bytes),
      standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
    }).promise;
    const page = await doc.getPage(pageIndex + 1);
    const runs = await textRunsFromPage(page, scanPage(await PDFDocument.load(bytes), pageIndex), async () => pdfjs.OPS);
    const width = page.getViewport({ scale: 1 }).width;
    await doc.loadingTask.destroy();
    const run = runs.filter((r) => r.text.includes(a)).sort((x, y) => x.y - y.y)[0];
    const choice = resolveFont({ sourceFont: run.sourceFont, weight: run.weight ?? 400, italic: run.italic, font: run.font, text: run.text });
    const lifted = liftRun(run, {
      ids: { cover: 'c', text: 't' },
      page: pageIndex,
      background: '#ffffff',
      choice,
      face: face(choice),
      pageRuns: runs,
      pageWidth: width,
      sourceFaces: sourceChoices(run).map((ch) => (ch ? face(ch) : undefined)),
    });
    const edited = normalizeObject({ ...lifted.text, text: lifted.text.text.replace(a, b) }) as TextObject;
    const local = localLayout(edited, (ch) => 0.5 * edited.size);
    const result = await exportEdits(bytes, [lifted.cover, edited]);
    log.push({
      edit: `${a}->${b}`,
      text: run.text,
      lines: run.lines,
      rot: run.rotation,
      align: [run.align, edited.align, lifted.text.align],
      box: [lifted.text.x, lifted.text.y, lifted.text.w, lifted.text.h],
      cover: [lifted.cover.x, lifted.cover.y, lifted.cover.w, lifted.cover.h],
      src: process.env.SRC ? edited.source : undefined,
      edits: local?.edits,
      newLine: process.env.SRC ? local?.lines : undefined,
      level: result.levels[edited.id],
      inPlace: result.inPlace,
      kept: result.kept,
    });
    bytes = result.pdf;
  }
  if (process.env.FINAL) {
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(bytes),
      standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
    }).promise;
    const page = await doc.getPage(pageIndex + 1);
    const runs = await textRunsFromPage(page, scanPage(await PDFDocument.load(bytes), pageIndex), async () => pdfjs.OPS);
    await doc.loadingTask.destroy();
    const run = runs.filter((r) => r.text.includes(find)).sort((x, y) => x.y - y.y)[0];
    log.push({ final: run.text, gl: run.glyphLines?.lines.map((l) => l.xs) });
  }
  writeFileSync(`${OUT}probe2.json`, JSON.stringify(log, null, 1));
  writeFileSync(`${OUT}probe2.pdf`, bytes);
}, 120_000);
