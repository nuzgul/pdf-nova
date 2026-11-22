import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import type { Block } from './pdf-structure';
import { textParagraph } from './pdf-to-docx';

const block = (text: string, over: Partial<Block> = {}): Block => ({
  kind: 'paragraph',
  align: 'left',
  top: 0,
  x0: 72,
  rtl: false,
  runs: [{ text, bold: false, italic: false, size: 11, font: 'Arial' }],
  spaceBefore: 0,
  ...over,
});

/** word/document.xml of a document made of these blocks. */
async function documentXml(blocks: Block[]): Promise<string> {
  const docx = await import('docx');
  const children = blocks.map((b) => textParagraph(docx, b, false)).filter((p) => p !== null);
  const doc = new docx.Document({ sections: [{ children }] });
  const zip = unzipSync(new Uint8Array(await docx.Packer.toBuffer(doc)));
  return strFromU8(zip['word/document.xml']);
}

describe('PDF → Word paragraphs', () => {
  it('drops characters XML cannot hold (a broken ToUnicode map), keeping escaped text and emoji', async () => {
    const xml = await documentXml([block('a\u0000b\u0008c\u000bd\u001fe￾￿\ud800f & <g> 😀')]);
    expect(xml).toContain('abcdef &amp; &lt;g&gt; 😀');
    expect(xml).not.toMatch(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/);
    expect(xml).not.toMatch(/[\ud800-\udfff]/u);
  });

  it('skips a paragraph left empty once those characters are gone', async () => {
    const docx = await import('docx');
    expect(textParagraph(docx, block('\u0001\u0002'), false)).toBeNull();
  });

  it('writes right-to-left blocks as bidirectional paragraphs that start at the right margin', async () => {
    const xml = await documentXml([block('مرحبا بالعالم', { rtl: true, align: 'right' }), block('Hello')]);
    const [arabic, latin] = xml.split('</w:p>');
    expect(arabic).toContain('<w:bidi/>');
    expect(arabic).not.toContain('<w:jc ');
    expect(latin).not.toContain('<w:bidi');
    expect(latin).toContain('<w:jc w:val="left"/>');
  });
});
