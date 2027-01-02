import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { cellValue } from './pdf-tables';
import { columnName, sheetNames, writeXlsx } from './xlsx';
import { resolveSoffice } from '@/services/conversion/soffice';

/** LibreOffice for the integration check (LIBREOFFICE_PATH: a path or `auto`). */
const soffice = resolveSoffice(process.env.LIBREOFFICE_PATH);

const sample = () =>
  writeXlsx([
    {
      name: 'Page 1',
      boldRows: [0],
      rows: [
        ['Quarterly expenses'],
        ['Category', 'Q1', 'Q2'],
        ['Rent & "fees" <net>', cellValue('12,000'), cellValue('12,500')],
        ['Growth', cellValue('4.5%'), cellValue('-1.25')],
      ],
    },
    { name: 'Page 2', rows: [['Notes'], ['Prepared by finance.']] },
  ]);

describe('XLSX writer', () => {
  it('names columns and sheets like Excel does', () => {
    expect([0, 25, 26, 51, 701, 702].map(columnName)).toEqual(['A', 'Z', 'AA', 'AZ', 'ZZ', 'AAA']);
    expect(sheetNames(['Page 1', 'Page 1', 'a/b:c?', 'x'.repeat(40)])).toEqual([
      'Page 1',
      'Page 1 2',
      'a b c',
      'x'.repeat(31),
    ]);
  });

  it('writes a valid package with typed cells and escaped text', () => {
    const files = unzipSync(sample());
    expect(Object.keys(files).sort()).toEqual([
      '[Content_Types].xml',
      '_rels/.rels',
      'xl/_rels/workbook.xml.rels',
      'xl/styles.xml',
      'xl/workbook.xml',
      'xl/worksheets/sheet1.xml',
      'xl/worksheets/sheet2.xml',
    ]);
    const sheet = strFromU8(files['xl/worksheets/sheet1.xml']);
    expect(sheet).toContain(
      '<c r="A1" t="inlineStr" s="1"><is><t xml:space="preserve">Quarterly expenses</t>',
    );
    expect(sheet).toContain('Rent &amp; &quot;fees&quot; &lt;net&gt;');
    expect(sheet).toContain('<c r="B3" s="4"><v>12000</v></c>');
    expect(sheet).toContain('<c r="B4" s="2"><v>0.045</v></c>');
    expect(sheet).toContain('<c r="C4" s="3"><v>-1.25</v></c>');
    expect(strFromU8(files['xl/workbook.xml'])).toContain('<sheet name="Page 2" sheetId="2" r:id="rId2"/>');
  });

  // LibreOffice opens the workbook and exports the first sheet as CSV.
  it.skipIf(!soffice)(
    'opens in LibreOffice with the right values',
    () => {
      const dir = mkdtempSync(path.join(tmpdir(), 'xlsx-check-'));
      try {
        writeFileSync(path.join(dir, 'book.xlsx'), sample());
        execFileSync(
          soffice!,
          [
            '--headless',
            `-env:UserInstallation=file://${dir}/profile`,
            '--convert-to',
            'csv',
            '--outdir',
            dir,
            path.join(dir, 'book.xlsx'),
          ],
          { stdio: 'ignore', timeout: 60_000 },
        );
        const csv = readFileSync(path.join(dir, 'book.csv'), 'utf8').trim().split(/\r?\n/);
        expect(csv[0]).toBe('Quarterly expenses,,');
        expect(csv[1]).toBe('Category,Q1,Q2');
        // Real numbers (CSV export drops thousands separators; the display format lives in styles.xml).
        expect(csv[2]).toBe('"Rent & ""fees"" <net>",12000,12500');
        expect(csv[3]).toMatch(/^Growth,4\.50?%,-1\.25$/); // 0.045 stored, shown as a percentage
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
    90_000,
  );
});
