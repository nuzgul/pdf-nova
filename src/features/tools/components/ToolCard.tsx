import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { Badge } from '@/components/ui/Badge';
import { getT } from '@/i18n/server';
import { cn } from '@/lib/utils/cn';
import { toolTier } from '../registry';
import type { ToolDefinition } from '../types';

export interface ToolCardProps {
  tool: ToolDefinition;
  /** Whether the tool works in this deployment (computed on the server). */
  available: boolean;
  /**
   * feature: homepage "Featured Document Utilities" card.
   * compact: "All Tools" directory grid card.
   * wide:    homepage bento card spanning two columns.
   */
  variant?: 'feature' | 'compact' | 'wide';
  headingLevel?: 'h2' | 'h3';
  /** Wide variant only: short facts shown at the bottom-left (Stitch bento cards). */
  notes?: string[];
  className?: string;
}

/**
 * Tool card from the Stitch homepage / directory. The heading link is stretched
 * over the whole card, so the card is clickable while the link text stays the
 * tool name (clean anchor text for SEO and screen readers).
 */
export async function ToolCard({
  tool,
  available,
  variant = 'feature',
  headingLevel = 'h3',
  notes,
  className,
}: ToolCardProps) {
  const { m } = await getT();
  const tier = toolTier(tool);
  const Heading = headingLevel;
  const pro = tier === 'pro';

  if (variant === 'compact') {
    return (
      <article
        className={cn(
          'group relative flex flex-col justify-between rounded-2xl bg-surface-container-lowest p-3 shadow-sm transition-all focus-within:shadow-md hover:shadow-md',
          className,
        )}
      >
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                'flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105',
                pro ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary',
              )}
            >
              <Icon name={tool.icon} size={22} />
            </span>
            <span className="flex items-center gap-1">
              {!available && (
                <span className="rounded-full px-1.5 py-0.5 text-[10px] font-medium text-on-surface-variant ring-1 ring-surface-container-high">
                  {m.common.badgeSoon}
                </span>
              )}
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-label-sm font-semibold',
                  pro ? 'bg-primary text-on-primary' : 'bg-surface-container-high text-primary',
                )}
              >
                {pro ? m.common.badgePro : m.common.badgeFree}
              </span>
            </span>
          </div>
          <Heading className="text-title-sm text-on-surface transition-colors group-hover:text-primary">
            <Link
              href={`/${tool.slug}`}
              prefetch="intent"
              className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-container"
            >
              {tool.name}
            </Link>
          </Heading>
          <p className="line-clamp-2 text-body-sm text-on-surface-variant">{tool.summary}</p>
        </div>
        <div className="mt-3 flex items-center justify-between pt-1.5 text-label-md text-primary">
          <span>{m.toolPage.card.launch}</span>
          <Icon
            name="arrow_forward"
            size={16}
            className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
          />
        </div>
      </article>
    );
  }

  const wide = variant === 'wide';
  return (
    <article
      className={cn(
        'group relative flex flex-col justify-between rounded-2xl p-6 shadow-sm transition-all duration-200 focus-within:shadow-xl hover:shadow-xl',
        wide
          ? 'bg-gradient-to-br from-surface-container-lowest to-surface-container sm:col-span-2'
          : 'bg-surface-container-lowest hover:-translate-y-1',
        className,
      )}
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-2">
          <span
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-xl transition-colors',
              wide && pro && 'bg-primary-container text-on-primary',
              wide && !pro && 'bg-primary-fixed/40 text-primary',
              !wide &&
                pro &&
                'bg-secondary-fixed text-secondary group-hover:bg-secondary group-hover:text-on-secondary',
              !wide &&
                !pro &&
                'bg-primary-fixed/40 text-primary group-hover:bg-primary-container group-hover:text-on-primary',
            )}
          >
            <Icon name={tool.icon} size={26} />
          </span>
          <span className="flex items-center gap-1.5">
            {!available && <Badge tone="outline">{m.toolPage.card.comingSoon}</Badge>}
            <Badge tone={pro ? 'pro' : 'neutral'}>{pro ? m.common.badgePro : m.common.badgeFree}</Badge>
          </span>
        </div>
        <Heading className={cn('mb-1 text-on-surface', wide ? 'mb-2 text-headline-sm' : 'text-title-md')}>
          <Link
            href={`/${tool.slug}`}
            prefetch="intent"
            className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-primary-container"
          >
            {tool.name}
          </Link>
        </Heading>
        <p className={cn('text-on-surface-variant', wide ? 'max-w-xl text-body-md' : 'text-body-sm')}>
          {tool.seo.intro.length < 190 && wide ? tool.seo.intro : tool.summary}
        </p>
      </div>
      {wide ? (
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
          <ul className="flex flex-wrap items-center gap-4 text-label-sm text-on-surface-variant">
            {notes?.map((note, i) => (
              <li key={note} className="flex items-center gap-1">
                <span
                  className={cn('h-1.5 w-1.5 rounded-full', i % 2 ? 'bg-primary' : 'bg-tertiary')}
                  aria-hidden="true"
                />
                {note}
              </li>
            ))}
          </ul>
          <span
            aria-hidden="true"
            className={cn(
              'flex items-center gap-2 rounded-xl px-5 py-2.5 text-title-sm transition-all',
              pro
                ? 'bg-primary-container text-on-primary group-hover:bg-primary'
                : 'bg-surface-container-high text-on-surface group-hover:bg-surface-container',
            )}
          >
            {tool.cta} <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
          </span>
        </div>
      ) : (
        <div className="mt-4 flex items-center justify-between pt-4 text-title-sm text-primary">
          <span>{tool.cta}</span>
          <Icon
            name="arrow_forward"
            size={18}
            className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
          />
        </div>
      )}
    </article>
  );
}
