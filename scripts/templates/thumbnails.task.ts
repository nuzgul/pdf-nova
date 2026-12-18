/**
 * `npm run templates:thumbnails` — renders the first page of each Create PDF template (English sample content) and
 * writes the gallery pictures public/templates/<id>.webp (300 px wide). Rerun after changing a design or sample.
 * With TEMPLATE_REVIEW_DIR set, also writes every page as a large PNG there (for checking the layout by eye).
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PDFiumLibrary } from '@hyzyla/pdfium';
import sharp from 'sharp';
import { test } from 'vitest';
import samples from '@/features/create/samples/en';
import { applySample } from '@/features/create/templates';
import { createDocument, type CreateDocumentOptions } from '@/lib/pdf/create';
import { TEMPLATE_DESIGNS } from '@/lib/pdf/create-designs';
import { nodeFaces } from './faces';

const base: CreateDocumentOptions = {
  template: 'letter',
  title: '',
  subtitle: '',
  body: '',
  pageSize: 'A4',
  accent: '#000000',
  invoice: { number: '', currency: 'USD', items: [] },
};

test('template thumbnails', async () => {
  const out = path.resolve('public/templates');
  const review = process.env.TEMPLATE_REVIEW_DIR;
  const only = process.env.TEMPLATE_ONLY?.split(',');
  mkdirSync(out, { recursive: true });
  if (review) mkdirSync(review, { recursive: true });
  const library = await PDFiumLibrary.init();
  try {
    for (const design of TEMPLATE_DESIGNS) {
      if (only && !only.some((id) => design.id.startsWith(id))) continue;
      const bytes = await createDocument({
        ...applySample(base, design, samples[design.id]),
        faces: nodeFaces(design),
      });
      const doc = await library.loadDocument(bytes);
      try {
        for (let i = 0; i < (review ? doc.getPageCount() : 1); i++) {
          const image = await doc.getPage(i).render({ scale: review ? 1.5 : 1.2, render: 'bitmap' });
          const raw = sharp(Buffer.from(image.data), {
            raw: { width: image.width, height: image.height, channels: 4 },
          });
          if (i === 0)
            writeFileSync(
              path.join(out, `${design.id}.webp`),
              await raw.clone().resize(300).webp({ quality: 78 }).toBuffer(),
            );
          if (review)
            writeFileSync(path.join(review, `${design.id}-${i + 1}.png`), await raw.png().toBuffer());
        }
      } finally {
        doc.destroy();
      }
    }
  } finally {
    library.destroy();
  }
}, 600_000);
