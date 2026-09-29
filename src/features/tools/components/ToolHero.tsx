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
    <section className="bg-surface-container-lowest w-full px-4 py-4 shadow-sm sm:px-6">
      <div className="mx-auto flex max-w-[1720px] flex-col gap-2">
        <nav aria-label="Breadcrumb">
          <ol className="text-label-sm text-on-surface-variant flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li>
              <Link href="/tools" className="hover:text-primary transition-colors">
                Tools
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li>
              <Link href={`/tools#${category.id}`} className="hover:text-primary transition-colors">
                {category.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} />
            </li>
            <li aria-current="page" className="text-on-surface font-semibold">
              {tool.name}
            </li>
          </ol>
        </nav>
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex max-w-3xl flex-col gap-1">
            <h1 className="text-headline-md text-on-surface flex items-center gap-2">
              <span className="bg-primary-fixed text-on-primary-fixed-variant flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                <Icon name={tool.icon} size={22} />
              </span>
              {tool.seo.h1}
            </h1>
            <p className="text-body-md text-on-surface-variant">{tool.seo.intro}</p>
          </div>
          <ul className="flex flex-wrap items-center gap-1.5">
            {tool.processing === 'local' ? (
              <li className="bg-surface-container-high text-label-sm text-on-surface-variant flex items-center gap-1.5 rounded-full px-2 py-0.5">
                <Icon name="shield_lock" size={14} className="text-tertiary" />
                Runs in your browser — no upload
              </li>
            ) : (
              <li className="bg-surface-container-high text-label-sm text-on-surface-variant flex items-center gap-1.5 rounded-full px-2 py-0.5">
                <Icon name="cloud_upload" size={14} className="text-primary" />
                {tool.processing === 'hybrid'
                  ? 'Browser + secure cloud processing'
                  : 'Secure cloud processing'}
              </li>
            )}
            <li className="bg-surface-container-high text-label-sm text-on-surface-variant flex items-center gap-1.5 rounded-full px-2 py-0.5">
              <span
                className={
                  pro ? 'bg-primary h-1.5 w-1.5 rounded-full' : 'bg-tertiary h-1.5 w-1.5 rounded-full'
                }
                aria-hidden="true"
              />
              {pro ? 'PDF NOW Pro' : 'Free — no sign-up'}
            </li>
            {!available && (
              <li className="text-label-sm flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-amber-800">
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
