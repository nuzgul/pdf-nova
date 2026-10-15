import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { toolTier } from '../registry';
import type { ToolCategory, ToolDefinition } from '../types';

/**
 * Studio sub-header from the Stitch tool screens (breadcrumb + status chips),
 * carrying the page H1 and intro for SEO. `tool` and `category` are localized.
 */
export async function ToolHero({
  tool,
  category,
  available,
}: {
  tool: ToolDefinition;
  category: ToolCategory;
  available: boolean;
}) {
  const { m } = await getT();
  const t = m.toolPage;
  const pro = toolTier(tool) === 'pro';
  return (
    <section className="w-full border-b border-hairline bg-surface/70 px-4 py-5 sm:px-6">
      <div className="mx-auto flex max-w-[1720px] flex-col gap-2">
        <nav aria-label={t.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-1.5 text-label-sm text-on-surface-variant">
            <li>
              <Link href="/" prefetch="intent" className="transition-colors hover:text-primary">
                {m.common.breadcrumbHome}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
            </li>
            <li>
              <Link href="/tools" className="transition-colors hover:text-primary">
                {m.common.breadcrumbTools}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
            </li>
            <li>
              <Link href={`/tools#${category.id}`} className="transition-colors hover:text-primary">
                {category.name}
              </Link>
            </li>
            <li aria-hidden="true">
              <Icon name="chevron_right" size={14} className="rtl:-scale-x-100" />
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
              {available ? tool.seo.intro : fmt(t.unavailableIntro, { tool: tool.name })}
            </p>
          </div>
          <ul className="flex flex-wrap items-center gap-1.5">
            {available &&
              (tool.processing === 'local' ? (
                <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  <Icon name="shield_lock" size={14} className="text-tertiary" />
                  {t.chips.local}
                </li>
              ) : (
                <li className="flex items-center gap-1.5 rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  <Icon name="cloud_upload" size={14} className="text-primary" />
                  {tool.processing === 'hybrid' ? t.chips.hybrid : t.chips.cloud}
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
                {pro ? t.chips.pro : t.chips.free}
              </li>
            )}
            {!available && (
              <li className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-label-sm text-amber-800">
                <Icon name="schedule" size={14} />
                {t.chips.notAvailable}
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
