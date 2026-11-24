import type { Locale } from '@/i18n/config';
import type { CreateDocumentOptions } from '@/lib/pdf/create';

/** Ready-made content of one template (src/features/create/samples/<lang>.ts). */
export interface TemplateSample {
  title: string;
  subtitle: string;
  body: string;
  invoice?: Required<
    Pick<
      CreateDocumentOptions['invoice'],
      'number' | 'currency' | 'issueDate' | 'dueDate' | 'taxRate' | 'discount' | 'billTo' | 'notes'
    >
  > &
    Pick<CreateDocumentOptions['invoice'], 'items'>;
}
/** Sample content of every template id of create-designs.ts. */
export type SampleSet = Record<string, TemplateSample>;

/**
 * Loaded on demand (one chunk per language). Arabic uses the English samples: the template fonts are Latin and
 * pdf-lib here does not shape Arabic, so Arabic sample text could not be written into the PDF.
 */
const LOADERS: Record<Locale, () => Promise<{ default: SampleSet }>> = {
  en: () => import('./samples/en'),
  fr: () => import('./samples/fr'),
  es: () => import('./samples/es'),
  de: () => import('./samples/de'),
  it: () => import('./samples/it'),
  ar: () => import('./samples/en'),
};
export const loadSamples = (locale: Locale) => LOADERS[locale]().then((m) => m.default);

/** Gallery picture of a template (scripts/templates/thumbnails.task.ts). */
export const thumbnailUrl = (id: string) => `/templates/${id}.webp`;

/** The template's design, accent and sample content applied to the workspace options (font and image are kept). */
export function applySample(
  options: CreateDocumentOptions,
  design: { id: string; kind: CreateDocumentOptions['template']; accent: string },
  sample: TemplateSample | undefined,
): CreateDocumentOptions {
  const next = { ...options, template: design.kind, design: design.id, accent: design.accent };
  if (!sample) return next;
  return {
    ...next,
    title: sample.title,
    subtitle: sample.subtitle,
    body: sample.body,
    invoice: sample.invoice
      ? { ...sample.invoice, items: sample.invoice.items.map((i) => ({ ...i })) }
      : options.invoice,
  };
}
