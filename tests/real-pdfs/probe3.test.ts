// TEMPORARY probe (deleted before the end of the round): PDFium text of a page.
import { readFileSync, writeFileSync } from 'node:fs';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import { it } from 'vitest';

it.runIf(!!process.env.PROBE3)('probe3', async () => {
  const lib = await PDFiumLibrary.init();
  const out: string[] = [];
  for (const f of process.env.PROBE3!.split('|')) {
    const doc = await lib.loadDocument(new Uint8Array(readFileSync(f)));
    out.push(`${f}: ${JSON.stringify(doc.getPage(0).getText())}`);
    doc.destroy();
  }
  lib.destroy();
  writeFileSync(
    'C:/Users/NazGouL/AppData/Local/Temp/claude/088f50d56aadd9ed/5c5ceb34-0a26-4f7b-996a-cb8824ea1190/scratchpad/probe3.txt',
    out.join('\n'),
  );
});
