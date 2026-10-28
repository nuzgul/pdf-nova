import { Icon } from '@/components/icons/Icon';
import type { LocalizedTools } from '@/i18n/dictionaries';
import type { QuickStartSuggestion } from './components/QuickStartDropzone';

/** Tools offered after a file is dropped on a quick-start dropzone, in priority order. */
const SUGGESTED = [
  'edit-pdf',
  'merge-pdf',
  'split-pdf',
  'compress-pdf',
  'organize-pdf',
  'pdf-to-jpg',
  'add-page-numbers',
  'watermark-pdf',
  'pdf-to-text',
  'image-to-pdf',
];

/** Only working, in-browser tools are suggested (server-side; icons pre-rendered, names in the page's language). */
export function quickStartSuggestions(tools: LocalizedTools): QuickStartSuggestion[] {
  return SUGGESTED.flatMap((slug) => {
    const t = tools.get(slug);
    if (!t || t.status !== 'live' || t.processing !== 'local') return [];
    return [
      {
        slug: t.slug,
        name: t.name,
        icon: <Icon name={t.icon} size={18} />,
        input: t.slug === 'image-to-pdf' ? ('image' as const) : ('pdf' as const),
        multiple: Boolean(t.multiple),
      },
    ];
  });
}
