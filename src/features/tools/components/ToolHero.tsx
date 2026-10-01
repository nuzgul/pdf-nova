import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { getCategory, toolTier } from '../registry';
import type { ToolDefinition } from '../types';

/**
 * Studio sub-header from the Stitch tool screens (breadcrumb + status chips),
 * carrying the page H1 and intro for SEO.
 */
export function ToolHero({ tool, available }: { tool: ToolDefinition; available: boolean }) {
  const category = getCategory(tool.category);
  const pro = toolTier(tool) === 'pro';
  return (
    <section className="w-full border-b border-hairline bg-surface/70 px-4 py-5 sm:px-6">
      <div className="mx-auto flex max-w-[1720px] flex-col gap-2">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1.5 text-label-sm text-on-surface-variant">
            <li>
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li>
              <Link href="/tools" className="transition-colors hover:text-primary">
                Tools
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li>
              <Link href={`/tools#${category.id}`} className="transition-colors hover:text-primary">
                {category.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li aria-current="page" className="font-semibold text-on-surface">
              {tool.name}
            </li>
          </ol>
        </nav>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-3xl flex-col gap-1">
            <p className="text-section-header tracking-[0.08em] text-primary uppercase">{category.name}</p>
            <h1 className="flex items-center gap-2 text-headline-md text-on-surface">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-on-primary-fixed-variant">
                <Icon name={tool.icon} size={22} />
              </span>
              {tool.seo.h1}
            </h1>
            <p className="text-body-md text-on-surface-variant">
              {available
                ? tool.seo.intro
                : `${tool.name} is not available on this site yet. Explore the working alternatives below.`}
            </p>
          </div>
          <ul className="flex flex-wrap items-center gap-1.5">
            {available &&
              (tool.processing === 'local' ? (
                <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  <Icon name="shield_lock" size={14} className="text-tertiary" />
                  Runs in your browser — no upload
                </li>
              ) : (
                <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  <Icon name="cloud_upload" size={14} className="text-primary" />
                  {tool.processing === 'hybrid'
                    ? 'Browser + secure cloud processing'
                    : 'Secure cloud processing'}
                </li>
              ))}
            {available && (
              <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                <span
                  className={
                    pro ? 'h-1.5 w-1.5 rounded-full bg-primary' : 'h-1.5 w-1.5 rounded-full bg-tertiary'
                  }
                  aria-hidden="true"
                />
                {pro ? 'PDF NOVA Pro' : 'Free — no sign-up'}
              </li>
            )}
            {!available && (
              <li className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-label-sm text-amber-800">
                <Icon name="schedule" size={14} />
                Not available yet
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
