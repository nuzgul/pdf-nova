// Temporary: diagnosis of single real-producer cases (deleted after use).
import { readFileSync, writeFileSync } from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { it } from 'vitest';
import { FONT_REGISTRY, libraryFontUrl } from '@/features/editor/font-library';
import { resolveFont, type FontChoice } from '@/features/editor/font-resolver';
import { lineAnchor, liftRun, normalizeObject, sourceChoices } from '@/features/editor/lift';
import { textRunsFromPage } from '@/features/editor/text-runs';
import { exportEdits } from '@/lib/pdf/edit';
import type { EmbeddedFont, TextObject } from '@/lib/pdf/editor-model';
import { scanPage } from '@/lib/pdf/scan-page';

const opts = () => ({
  standardFontDataUrl: `${process.cwd().replaceAll('\\', '/')}/node_modules/pdfjs-dist/standard_fonts/`,
});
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
async function edit(bytes: Uint8Array, page: number, find: string, replace: string) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), ...opts() }).promise;
  const p = await doc.getPage(page + 1);
  const runs = await textRunsFromPage(p, scanPage(await PDFDocument.load(bytes), page), async () => pdfjs.OPS);
  const width = p.getViewport({ scale: 1 }).width;
  await doc.loadingTask.destroy();
  const run = runs.filter((r) => r.text.includes(find)).sort((a, b) => a.y - b.y)[0];
  if (!run) return { runs: runs.map((r) => r.text) };
  const choice = resolveFont({ sourceFont: run.sourceFont, weight: run.weight ?? 400, italic: run.italic, font: run.font, text: run.text });
  const lifted = liftRun(run, {
    ids: { cover: 'c', text: 't' },
    page,
    background: '#ffffff',
    choice,
    face: face(choice),
    pageRuns: runs,
    pageWidth: width,
    sourceFaces: sourceChoices(run).map((ch) => (ch ? face(ch) : undefined)),
  });
  const edited = normalizeObject({ ...lifted.text, text: lifted.text.text.replace(find, replace) }) as TextObject;
  const out = await exportEdits(bytes, [lifted.cover, edited]);
  const anchor = lineAnchor(run, runs, width);
  const edges = runs.map((r) => ({ t: r.text.slice(0, 30), x: r.x, r: r.x + r.w, mid: r.x + r.w / 2, align: r.align, lines: r.lines.length }));
  return { run, lifted: lifted.text, edited, out, anchor, edges, width };
}
const shows = async (bytes: Uint8Array, page: number, y0: number, y1: number) => {
  const scan = scanPage(await PDFDocument.load(bytes, { updateMetadata: false }), page);
  return scan.shows
    .filter((s) => s.visual.y >= y0 && s.visual.y <= y1)
    .map((s) => `${scan.fonts[s.font!]?.baseFont.raw} x=${s.visual.x.toFixed(3)} ${JSON.stringify(s.chars?.join(''))} codes=${s.codes?.join(',')} pts=${s.points.filter((_, i) => i % 2 === 0).map((v) => v.toFixed(3)).join(',')} ends=${s.ends?.map((v) => v.toFixed(3)).join(',')}`);
};

it.runIf(process.env.REAL_DEBUG)('debug', async () => {
  const [file, page, find, replace] = process.env.REAL_DEBUG!.split('|');
  const bytes = new Uint8Array(readFileSync(`tests/fixtures/real-pdfs/${file}`));
  const a = await edit(bytes, +page, find, replace);
  const out: Record<string, unknown> = {};
  if (!a.out) {
    writeFileSync('tests/fixtures/real-pdfs/debug.json', JSON.stringify(a, null, 1));
    return;
  }
  const y = a.run.baseline;
  out.run = { text: a.run.text, lines: a.run.lines, size: a.run.size, x: a.run.x, w: a.run.w, align: a.run.align, glyphLines: a.run.glyphLines?.lines.map((l) => ({ xs: l.xs, end: l.end })) };
  out.edited = { text: a.edited.text, fontStatus: a.edited.fontStatus, align: a.edited.align, letterSpacing: a.edited.letterSpacing, x: a.edited.x, w: a.edited.w };
  out.level = a.out.levels;
  out.anchor = a.anchor;
  out.edges = a.edges;
  out.width = a.width;
  out.inPlace = a.out.inPlace;
  out.kept = a.out.kept;
  out.before = await shows(bytes, +page, y - 3, y + 3);
  out.after = await shows(a.out.pdf, +page, y - 3, y + 3);
  const b = await edit(a.out.pdf, +page, replace, find);
  if (b.out) {
    out.backLevel = b.out.levels;
    out.backInPlace = b.out.inPlace;
    out.backRun = { text: b.run.text, lines: b.run.lines, sourceFont: b.run.sourceFont, otherFonts: b.run.otherFonts?.map((f) => f.label) };
    out.back = await shows(b.out.pdf, +page, y - 3, y + 3);
    writeFileSync('tests/fixtures/real-pdfs/debug-back.pdf', b.out.pdf);
  } else out.backRuns = b.runs;
  writeFileSync('tests/fixtures/real-pdfs/debug-out.pdf', a.out.pdf);
  writeFileSync('tests/fixtures/real-pdfs/debug.json', JSON.stringify(out, null, 1));
}, 300_000);
