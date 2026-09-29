import { Icon } from '@/components/icons/Icon';
import { ACCEPT_IMAGES, ACCEPT_PDF } from '@/features/tools/registry/shared';
import { TOOLS } from '@/features/tools/registry';
import type { OpenTarget } from './types';

/**
 * Tools a session file can be opened in: working, in-browser tools that take
 * PDFs or images. Rendered on the server so icons ship as HTML, not JS.
 */
export function openTargets(): OpenTarget[] {
  return TOOLS.flatMap((t) => {
    if (t.status !== 'live' || t.processing !== 'local') return [];
    const input = t.accept === ACCEPT_PDF ? 'pdf' : t.accept === ACCEPT_IMAGES ? 'image' : null;
    if (!input) return [];
    return [
      {
        slug: t.slug,
        name: t.name,
        input,
        multiple: Boolean(t.multiple),
        icon: <Icon name={t.icon} size={18} />,
      },
    ];
  });
}

/** Display names for every tool slug (for "Created by …" labels). */
export function toolNames(): Record<string, string> {
  return Object.fromEntries(TOOLS.map((t) => [t.slug, t.name]));
}
