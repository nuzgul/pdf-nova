import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import { PdfOpError } from './ops';
import type { EmbeddedFont } from './editor-model';
import { validateUploadedFont } from './font-validation';

export interface CreateDocumentOptions {
  template: 'blank' | 'letter' | 'resume' | 'report' | 'invoice';
  title: string;
  subtitle: string;
  body: string;
  pageSize: 'A4' | 'Letter';
  accent: string;
  font?: EmbeddedFont;
  invoice: {
    number: string;
    currency: string;
    items: { description: string; quantity: number; price: number }[];
  };
}
export async function createDocument(options: CreateDocumentOptions) {
  if (options.body.length + options.title.length + options.subtitle.length > 200_000)
    throw new PdfOpError('INVALID_INPUT', 'Keep the document under 200,000 characters.');
  const doc = await PDFDocument.create();
  doc.setProducer('PDF NOVA');
  doc.setTitle(options.title);
  let font: PDFFont;
  if (options.font) {
    const { default: fontkit } = await import('@pdf-lib/fontkit');
    doc.registerFontkit(fontkit);
    if (!options.font.library) validateUploadedFont(options.font.bytes);
    font = await doc.embedFont(options.font.bytes, { subset: options.font.subset });
  } else font = await doc.embedFont(StandardFonts.Helvetica);
  const available = new Set(font.getCharacterSet());
  const color = /^#[0-9a-f]{6}$/i.test(options.accent) ? options.accent : '#c9201d';
  const accent = rgb(
    parseInt(color.slice(1, 3), 16) / 255,
    parseInt(color.slice(3, 5), 16) / 255,
    parseInt(color.slice(5, 7), 16) / 255,
  );
  const size: [number, number] = options.pageSize === 'Letter' ? [612, 792] : [595.28, 841.89];
  let page = doc.addPage(size),
    y = size[1] - 56;
  const width = size[0] - 112;
  function nextPage() {
    if (doc.getPageCount() >= 300)
      throw new PdfOpError('INVALID_INPUT', 'This template is limited to 300 pages.');
    page = doc.addPage(size);
    y = size[1] - 56;
  }
  function line(text: string, pt = 11, heading = false) {
    if (y < 56 + pt) nextPage();
    page.drawText(text, {
      x: 56,
      y: y - pt,
      size: pt,
      font,
      color: heading ? accent : rgb(0.08, 0.11, 0.18),
    });
    y -= pt * 1.5;
  }
  function paragraph(text: string, pt = 11, heading = false) {
    text = text.replace(/\t/g, '    ').replace(/\r/g, '');
    for (const char of text)
      if (char !== '\n' && !available.has(char.codePointAt(0)!))
        throw new PdfOpError(
          'UNSUPPORTED',
          'The selected font cannot display every character. Choose a compatible font in Font Library.',
        );
    for (const raw of text.split('\n')) {
      let current = '';
      // Character-aware wrapping also handles long URLs without painting outside the page.
      for (const token of raw.split(/(\s+)/)) {
        if (font.widthOfTextAtSize(current + token, pt) <= width) {
          current += token;
          continue;
        }
        if (current.trim()) {
          line(current.trimEnd(), pt, heading);
          current = '';
        }
        for (const char of token.trimStart()) {
          if (font.widthOfTextAtSize(current + char, pt) > width) {
            line(current, pt, heading);
            current = '';
          }
          current += char;
        }
      }
      line(current.trimEnd(), pt, heading);
    }
    y -= 8;
  }
  if (options.template !== 'blank') {
    paragraph(options.title, 24, true);
    if (options.subtitle) paragraph(options.subtitle, 11);
    if (options.template === 'invoice') {
      paragraph(`Invoice ${options.invoice.number}`, 14, true);
      paragraph(options.body);
      if (!/^[A-Z]{3}$/.test(options.invoice.currency) || options.invoice.items.length > 200)
        throw new PdfOpError(
          'INVALID_INPUT',
          'Use a three-letter currency code and no more than 200 invoice items.',
        );
      let total = 0;
      for (const item of options.invoice.items) {
        if (![item.quantity, item.price].every((n) => Number.isFinite(n) && n >= 0 && n <= 1e9))
          throw new PdfOpError(
            'INVALID_INPUT',
            'Invoice quantities and prices must be valid non-negative numbers.',
          );
        const amount = Math.round(item.quantity * item.price * 100) / 100;
        total += amount;
        paragraph(
          `${item.description}\n${item.quantity} x ${item.price.toFixed(2)} = ${amount.toFixed(2)} ${options.invoice.currency}`,
        );
      }
      paragraph(`Total: ${total.toFixed(2)} ${options.invoice.currency}`, 16, true);
    } else {
      for (const block of options.body.split('\n'))
        paragraph(
          block.startsWith('# ') ? block.slice(2) : block,
          block.startsWith('# ') ? 15 : 11,
          block.startsWith('# '),
        );
    }
    const pages = doc.getPages();
    pages.forEach((p, i) =>
      p.drawText(`${i + 1} / ${pages.length}`, { x: 56, y: 28, size: 9, font, color: rgb(0.4, 0.4, 0.45) }),
    );
  }
  return doc.save();
}
