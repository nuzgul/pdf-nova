import { strToU8, zipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { docxToInput } from './extract';

const docx = (body: string, extra: Record<string, Uint8Array> = {}) =>
  zipSync({ 'word/document.xml': strToU8(`<w:document><w:body>${body}</w:body></w:document>`), ...extra });
const p = (text: string, list = false) =>
  `<w:p>${list ? '<w:pPr><w:numPr><w:ilvl w:val="0"/></w:numPr></w:pPr>' : ''}<w:r><w:t xml:space="preserve">${text}</w:t></w:r></w:p>`;

describe('docxToInput', () => {
  it('reads paragraphs, marks list items as bullets and decodes entities', () => {
    const words = Array.from({ length: 25 }, (_, i) => `word${i}`).join(' ');
    const r = docxToInput(
      docx(p('Jane Doe') + p('Experience') + p('Cut costs by 10% &amp; saved time', true) + p(words)),
    );
    expect(r.text.split('\n').slice(0, 3)).toEqual([
      'Jane Doe',
      'Experience',
      '• Cut costs by 10% & saved time',
    ]);
    expect(r).toMatchObject({ hasTextLayer: true, pages: 1, tables: 0 });
  });

  it('counts tables and uses the page count the file states', () => {
    const r = docxToInput(
      docx(`<w:tbl>${p('A')}</w:tbl>`, {
        'docProps/app.xml': strToU8('<Properties><Pages>3</Pages></Properties>'),
      }),
    );
    expect(r).toMatchObject({ tables: 1, pages: 3, hasTextLayer: false });
  });

  it('rejects files that are not Word documents', () => {
    expect(() => docxToInput(strToU8('not a zip'))).toThrow('invalid');
    expect(() => docxToInput(zipSync({ 'other.txt': strToU8('x') }))).toThrow('invalid');
  });
});
