import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import type { ToolDefinition } from '@/features/tools/types';
import { fmt } from '@/i18n/format';

/**
 * Every tool on a strip that glides left to right and loops seamlessly (two
 * identical copies; the track moves by exactly one copy). Pure CSS: it pauses
 * on hover or keyboard focus and stays still for reduced-motion users, who can
 * scroll it instead. The second copy is hidden from assistive tech and tabbing.
 * `tools` are localized; `label` is home.marquee ({count}).
 */
export function ToolMarquee({ tools, label }: { tools: ToolDefinition[]; label: string }) {
  const row = (copy: boolean) => (
    <ul className="tool-marquee-row" aria-hidden={copy || undefined}>
      {tools.map((t) => (
        <li key={t.slug}>
          <Link
            href={`/${t.slug}`}
            tabIndex={copy ? -1 : undefined}
            className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-container-lowest px-4 py-2 text-label-md whitespace-nowrap text-on-surface shadow-sm transition-colors hover:border-primary-container hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
          >
            <Icon name={t.icon} size={18} className="text-primary-container" />
            {t.name}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label={fmt(label, { count: tools.length })} className="tool-marquee mt-8 w-full">
      <div className="tool-marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </nav>
  );
}
