import { PDFDocument } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import en from '@/i18n/messages/en/workspaces/repair';
import { diagnose, repairPdf } from '@/lib/pdf/repair';
import { reportKey, reportText } from './report-text';

const enc = (s: string) => new Uint8Array(Buffer.from(s, 'latin1'));
const str = (b: Uint8Array) => Buffer.from(b).toString('latin1');

describe('repair report text', () => {
  it('knows every sentence the repair engine writes, and keeps the English unchanged', async () => {
    const doc = await PDFDocument.create();
    for (let i = 0; i < 3; i++) doc.addPage([400, 300]);
    const pdf = await doc.save({ useObjectStreams: false });
    const text = str(pdf);
    const damaged = [
      enc('not a pdf at all'),
      pdf.subarray(0, pdf.length - 60),
      new Uint8Array([...enc('JUNK\r\n'), ...pdf]),
      enc(text.replace('%PDF-1.7\n', '%PDF-1.7\n%%%% inserted junk %%%%\n')),
      enc(text.replace('/Type /Catalog', '/Type /Xxxxxxx').replace('/Type /Pages', '/Type /Xxxxx')),
    ];
    const lines = new Set<string>();
    for (const bytes of damaged) {
      diagnose(bytes).problems.forEach((p) => lines.add(p));
      const report = await repairPdf(bytes).then(
        (r) => r.report,
        () => null,
      );
      report?.problems.forEach((p) => lines.add(p));
      report?.actions.forEach((a) => lines.add(a));
    }
    expect(lines.size).toBeGreaterThan(8);
    for (const line of lines) {
      expect(reportKey(line), line).toBeDefined();
      expect(reportText(line, en.report, 'en')).toBe(line);
    }
  });

  it('reads the number and picks the plural form', () => {
    expect(reportKey('Removed 1,234 bytes of damaged data at the end.')).toEqual({
      key: 'removedEndData',
      count: 1234,
    });
    const report = { ...en.report, foundPages: { one: 'UN', other: '{count} AUTRES' } };
    expect(reportText('Found 1 page and put them back in file order (check the order).', report, 'fr')).toBe(
      'UN',
    );
    expect(reportText('Found 3 pages and put them back in file order (check the order).', report, 'fr')).toBe(
      '3 AUTRES',
    );
    expect(reportText('Something else', en.report, 'fr')).toBe('Something else');
  });
});
