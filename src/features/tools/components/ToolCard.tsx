import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { cn } from '@/lib/utils/cn';
import { toolTier } from '../registry';
import type { ToolDefinition } from '../types';
import { ToolDemo } from './ToolDemo';

export interface ToolCardProps {
  tool: ToolDefinition;
  /** Whether the tool works in this deployment (computed on the server). */
  available: boolean;
  className?: string;
}

/**
 * Tool tile ("All Tools" directory, related tools): icon and name, the heading link stretched over the tile.
 * The (i) button opens the description in a native popover (no JS, light dismiss, works on touch).
 * Hovering the tile (or focusing its link) plays a short demo of the tool on a red stage (ToolDemo).
 */
export async function ToolCard({ tool, available, className }: ToolCardProps) {
  const { m } = await getT();
  const pro = toolTier(tool) === 'pro';
  const infoId = `tool-info-${tool.slug}`;

  return (
    <article className={cn('group tool-card', className)}>
      <ToolDemo slug={tool.slug} name={tool.name} />
      <span className="tool-card-badges">
        {pro && (
          <span className="rounded-full bg-primary px-2 py-0.5 text-label-sm font-semibold text-on-primary">
            {m.common.badgePro}
          </span>
        )}
        {!available && (
          <span className="rounded-full px-1.5 py-0.5 text-label-sm text-on-surface-variant ring-1 ring-surface-container-high">
            {m.common.badgeSoon}
          </span>
        )}
      </span>
      <button
        type="button"
        popoverTarget={infoId}
        className="tool-card-info"
        aria-label={fmt(m.toolPage.card.info, { tool: tool.name })}
      >
        <Icon name="info" size={18} />
      </button>
      <span className="tool-card-icon">
        <Icon name={tool.icon} size={34} />
      </span>
      <h3 className="tool-card-title">
        <Link href={`/${tool.slug}`} prefetch="intent" className="tool-card-link">
          {tool.name}
        </Link>
      </h3>
      <div id={infoId} popover="auto" className="tool-card-popover motion-pop">
        <p className="text-title-sm text-on-surface">{tool.name}</p>
        <p className="mt-1 text-body-sm text-on-surface-variant">{tool.summary}</p>
      </div>
    </article>
  );
}
