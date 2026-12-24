import { Icon } from '@/components/icons/Icon';
import { ACCEPT_IMAGES, ACCEPT_PDF } from '@/features/tools/registry/shared';
import type { ToolDefinition } from '@/features/tools/types';
import type { OpenTarget } from './types';

/**
 * Tools a session file can be opened in: working, in-browser tools that take
 * PDFs or images. Rendered on the server so icons ship as HTML, not JS.
 * `tools`: the registry in the page language (`(await getLocalizedTools(locale)).list`).
 */
export function openTargets(tools: ToolDefinition[]): OpenTarget[] {
  return tools.flatMap((t) => {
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
export function toolNames(tools: ToolDefinition[]): Record<string, string> {
  return Object.fromEntries(tools.map((t) => [t.slug, t.name]));
}
