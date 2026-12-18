import type { Metadata } from 'next';
import { Fragment } from 'react';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSlot } from '@/features/ads/AdSlot';
import { buttonClasses } from '@/components/ui/Button';
import { DirectoryControls } from '@/features/tools/components/DirectoryControls';
import { ToolCard } from '@/features/tools/components/ToolCard';
import { ToolDemoHint } from '@/features/tools/components/ToolDemoHint';
import { TOOLS, toolTier } from '@/features/tools/registry';
import type { ToolDefinition } from '@/features/tools/types';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT } from '@/i18n/server';
import { isToolAvailable } from '@/lib/seo/indexing';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { pageMetadata } from '@/services/content/read';

/** Content & SEO overrides: regenerated on publish (revalidatePath) and at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return pageMetadata({
    title: m.directory.meta.title,
    description: fmt(m.directory.meta.description, { count: TOOLS.length }),
    path: '/tools',
    locale,
  });
}

/** Search text of a card: the page's language plus English, so English searches keep working. */
function searchText(tool: ToolDefinition, english: ToolDefinition): string {
  return [
    ...new Set([tool.name, tool.summary, tool.seo.h1, english.name, english.summary, english.seo.h1]),
    tool.slug.replace(/-/g, ' '),
  ]
    .join(' ')
    .toLowerCase();
}

/** All Tools directory — Stitch "All Tools — Grid" (652a2f24…) and "All Tools — List" (42fe24bd…). */
export default async function ToolsPage() {
  const { locale, m } = await getT();
  const d = m.directory;
  const [tools, english] = await Promise.all([getLocalizedTools(locale), getLocalizedTools('en')]);
  const free = TOOLS.filter((t) => toolTier(t) === 'free').length;
  const available = TOOLS.filter(isToolAvailable);
  const local = available.filter((t) => t.processing === 'local').length;

  return (
    <div className="px-4 pb-10 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: m.common.breadcrumbHome, path: '/' },
            { name: m.common.breadcrumbAllTools, path: '/tools' },
          ],
          locale,
        )}
      />
      <div id="tool-directory" data-view="grid" className="rise-in flex w-full flex-col">
        {/* Header card */}
        <div className="surface-card relative mt-6 mb-6 w-full overflow-hidden p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-20 -top-20 h-96 w-96 rounded-full bg-gradient-to-br from-primary/10 via-secondary-container/5 to-transparent blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute start-1/3 -bottom-24 h-80 w-80 rounded-full bg-tertiary-fixed/15 blur-2xl"
          />
          <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex max-w-2xl flex-col gap-1">
              <nav aria-label={m.toolPage.breadcrumb} className="flex items-center gap-1.5">
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-section-header tracking-wider text-primary uppercase">
                  {d.eyebrow}
                </span>
                <span className="flex items-center gap-1 text-label-sm text-tertiary">
                  <span className="inline-block h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" />
                  {fmt(d.localCount, { count: local })}
                </span>
              </nav>
              <h1 className="text-headline-lg tracking-tight text-on-surface">{d.h1}</h1>
              <p className="text-body-md text-on-surface-variant">{d.intro}</p>
            </div>
            {/* Every tool of the registry, and how many of them work in this deployment right now: the ring
                fills to that share (the others need a server or an AI provider that is not set up). */}
            <div className="stat-tile">
              <span className="stat-ring">
                <svg viewBox="0 0 56 56" width="56" height="56" aria-hidden="true" focusable="false">
                  <circle className="stat-ring-track" cx="28" cy="28" r="23" pathLength="100" />
                  <circle
                    className="stat-ring-arc"
                    cx="28"
                    cy="28"
                    r="23"
                    pathLength="100"
                    strokeDasharray={`${Math.round((available.length / TOOLS.length) * 100)} 100`}
                  />
                </svg>
                <Icon name="bolt" size={22} className="stat-ring-icon" />
              </span>
              <span className="flex flex-col">
                <span className="text-headline-md text-on-surface tabular-nums">
                  {fmt(d.categoryCount, { count: TOOLS.length })}
                </span>
                <span className="flex flex-wrap items-center gap-x-2 text-label-md text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="stat-dot" aria-hidden="true" />
                    {fmt(d.availableCount, { count: available.length })}
                  </span>
                  {available.length < TOOLS.length && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="stat-dot stat-dot-soon" aria-hidden="true" />
                      {fmt(d.soonCount, { count: TOOLS.length - available.length })}
                    </span>
                  )}
                </span>
              </span>
            </div>
          </div>
          <div className="relative z-10">
            <DirectoryControls
              targetId="tool-directory"
              listContainerId="tool-list-view"
              counts={{ all: TOOLS.length, free, pro: TOOLS.length - free }}
              categories={tools.categories.map((c) => ({ id: c.id, name: c.name }))}
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-6 lg:flex-row">
          {/* Category rail */}
          <div className="flex w-full shrink-0 flex-col gap-2 lg:sticky lg:top-20 lg:w-64">
            <nav
              aria-label={d.categoriesLabel}
              className="flex flex-col gap-1 rounded-2xl bg-surface-container-lowest p-3 shadow-sm"
            >
              <span className="px-2 py-1 text-section-header tracking-wider text-on-surface-variant uppercase">
                {d.catalogIndex}
              </span>
              <a
                href="#tool-directory"
                className="flex w-full items-center justify-between rounded-xl bg-surface-container-high px-3 py-2 font-semibold text-primary transition"
              >
                <span className="flex items-center gap-1.5 text-label-md">
                  <Icon name="auto_stories" size={18} />
                  {d.allTools}
                </span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-label-sm text-primary">
                  {TOOLS.length}
                </span>
              </a>
              {tools.categories.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-on-surface-variant transition hover:bg-surface-container-low"
                >
                  <span className="flex items-center gap-1.5 text-label-md">
                    <Icon name={c.icon} size={18} />
                    {c.name}
                  </span>
                  <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm">
                    {tools.inCategory(c.id).length}
                  </span>
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-1.5 rounded-2xl bg-gradient-to-br from-primary to-secondary p-3 text-on-primary shadow-sm">
              <div className="flex items-center gap-1.5">
                <Icon name="bolt" size={20} />
                <span className="text-title-sm">{d.batchTitle}</span>
              </div>
              <p className="text-body-sm opacity-90">{d.batchBody}</p>
              <Link
                href="/pricing"
                className="mt-1 rounded-xl bg-surface-container-lowest px-3 py-1.5 text-center text-label-md text-primary transition hover:bg-surface-bright"
              >
                {d.batchCta}
              </Link>
            </div>
          </div>

          {/* Catalog */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-8">
            {tools.categories.map((c, index) => {
              const inCategory = tools.inCategory(c.id);
              return (
                <Fragment key={c.id}>
                  <section
                    id={c.id}
                    data-tool-section
                    data-mode="grid"
                    aria-labelledby={`${c.id}-heading`}
                    className="flex scroll-mt-20 flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-fixed-dim/30 text-primary">
                          <Icon name={c.icon} size={20} />
                        </span>
                        <div>
                          <h2 id={`${c.id}-heading`} className="text-headline-sm text-on-surface">
                            {c.name}
                          </h2>
                          <p className="text-body-sm text-on-surface-variant">{c.description}</p>
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-surface-container px-2.5 py-1 text-label-sm text-on-surface-variant">
                        {fmt(d.categoryCount, { count: inCategory.length })}
                      </span>
                    </div>
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                      {inCategory.map((tool) => (
                        <li
                          key={tool.slug}
                          className="flex"
                          data-tool-item
                          data-tier={toolTier(tool)}
                          data-slug={tool.slug}
                          data-search={searchText(tool, english.require(tool.slug))}
                        >
                          <ToolCard tool={tool} available={isToolAvailable(tool)} className="w-full" />
                        </li>
                      ))}
                    </ul>
                  </section>
                  {/* After the first rows; Free-plan visitors only (decided by the server at runtime). */}
                  {index === 0 && <AdSlot placement="tools-directory" />}
                </Fragment>
              );
            })}
            <ToolDemoHint targetId="tool-directory" />
            <div id="tool-list-view" data-mode="list" />
            <p
              data-empty-state
              hidden
              className="rounded-2xl bg-surface-container-lowest p-8 text-center text-body-md text-on-surface-variant"
            >
              {d.empty}
            </p>

            <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl bg-surface-container-low p-4 md:flex-row">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tertiary/10 text-tertiary">
                  <Icon name="verified_user" size={24} />
                </span>
                <span className="flex flex-col">
                  <span className="text-title-sm text-on-surface">{d.guaranteeTitle}</span>
                  <span className="text-body-sm text-on-surface-variant">{d.guaranteeBody}</span>
                </span>
              </div>
              <div className="flex max-w-full shrink-0 flex-wrap items-center justify-center gap-2">
                <Link
                  href="/privacy"
                  className={buttonClasses({
                    variant: 'inverse',
                    size: 'sm',
                    className: 'text-on-surface shadow-sm',
                  })}
                >
                  {d.howItWorks}
                </Link>
                <Link href="/pricing" className={buttonClasses({ variant: 'solid', size: 'sm' })}>
                  {d.proFeatures}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
