import { describe, expect, it } from 'vitest';
import samplesEn from '@/features/create/samples/en';
import { applySample } from '@/features/create/templates';
import { itemsToLines } from '@/lib/pdf/text';
import { createDocument, type CreateDocumentOptions } from '@/lib/pdf/create';
import { TEMPLATE_DESIGNS } from '@/lib/pdf/create-designs';
import { nodeFaces } from '../../../scripts/templates/faces';
import { scoreResume, type AtsInput } from './ats-score';

/**
 * A resume made with any of our designs must read well in an ATS: the owner's quick-fixed resume scored LOWER than
 * the original (70 → 58) because tracked headings came out as "S U M M A R Y" and drawn bullet shapes left no
 * bullet in the text. This reads each design's PDF back the way the ATS check (and ATS parsers) do.
 */
const base: CreateDocumentOptions = {
  template: 'resume',
  title: '',
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: '#000000',
  invoice: { number: '1', currency: 'USD', items: [] },
};

async function readBack(bytes: Uint8Array): Promise<AtsInput> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
  const lines: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const items = (await page.getTextContent()).items.filter((i) => 'str' in i) as never[];
    lines.push(...itemsToLines(items, page.getViewport({ scale: 1 }).transform).map((l) => l.text));
  }
  await doc.loadingTask.destroy();
  return { text: lines.join('\n'), pages: doc.numPages, hasTextLayer: true };
}

describe('our resume designs read well in an ATS', () => {
  for (const d of TEMPLATE_DESIGNS.filter((x) => x.kind === 'resume')) {
    it(
      d.id,
      async () => {
        const bytes = await createDocument({ ...applySample(base, d, samplesEn[d.id]), faces: nodeFaces(d) });
        const input = await readBack(bytes);
        // No heading spelled out letter by letter.
        if (process.env.DUMP === d.id)
          console.log(
            'DUMP<<' + input.text + '>>DUMP',
            JSON.stringify(scoreResume(input).checks.find((c) => c.id === 'sections')),
          );
        expect(input.text, d.id).not.toMatch(/(^|\n)(\S ){4,}\S/);
        const checks = Object.fromEntries(scoreResume(input).checks.map((c) => [c.id, c]));
        expect(checks.sections.key, d.id).not.toBe('sections.missing');
        expect(checks.bullets.key, d.id).not.toBe('bullets.none');
      },
      60000,
    );
  }
});
