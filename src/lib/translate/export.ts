'use client';

import type { Language } from '@/services/ai/translate-types';
import { xmlSafe } from '@/lib/convert/xml';
import { parseMarkup } from './markup';

export interface TranslatedPage {
  page: number;
  markup: string;
}

const BULLET = '•';

/** Plain text: a "— Page N —" line before each page, list items with bullets. */
export function translationText(pages: TranslatedPage[]): string {
  return pages
    .map(
      ({ page, markup }) =>
        `— Page ${page} —\n\n` +
        parseMarkup(markup)
          .map((b) => (b.kind === 'bullet' ? `${BULLET} ${b.text}` : b.text))
          .join('\n\n'),
    )
    .join('\n\n\n');
}

/** A Word document with real headings and list items, one section per original page. */
export async function translationDocx(
  pages: TranslatedPage[],
  { title, language }: { title: string; language: Language },
): Promise<Blob> {
  const { AlignmentType, Document, HeadingLevel, LevelFormat, Packer, Paragraph, TextRun } =
    await import('docx');
  const rtl = Boolean(language.rtl);
  const run = (text: string, extra: { size?: number; color?: string } = {}) =>
    new TextRun({ text: xmlSafe(text), rightToLeft: rtl || undefined, ...extra });
  const children = pages.flatMap(({ page, markup }) => [
    new Paragraph({
      bidirectional: rtl || undefined,
      spacing: { before: page === pages[0].page ? 0 : 360, after: 120 },
      children: [run(`Page ${page}`, { size: 18, color: '6B6B6B' })],
    }),
    ...parseMarkup(markup).map(
      (b) =>
        new Paragraph({
          bidirectional: rtl || undefined,
          alignment: rtl ? AlignmentType.RIGHT : undefined,
          heading:
            b.kind === 'heading1'
              ? HeadingLevel.HEADING_1
              : b.kind === 'heading2'
                ? HeadingLevel.HEADING_2
                : undefined,
          numbering: b.kind === 'bullet' ? { reference: 'translation-bullets', level: 0 } : undefined,
          spacing: { after: 120 },
          children: [run(b.text)],
        }),
    ),
  ]);
  const doc = new Document({
    creator: 'PDF NOVA',
    title: xmlSafe(title),
    numbering: {
      config: [
        {
          reference: 'translation-bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: BULLET,
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: 360, hanging: 260 } } },
            },
          ],
        },
      ],
    },
    sections: [{ children }],
  });
  return Packer.toBlob(doc);
}
