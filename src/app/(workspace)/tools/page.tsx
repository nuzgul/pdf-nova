import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { JsonLd } from '@/components/seo/JsonLd';
import { buttonClasses } from '@/components/ui/Button';
import { DirectoryControls } from '@/features/tools/components/DirectoryControls';
import { ToolCard } from '@/features/tools/components/ToolCard';
import { TOOL_CATEGORIES, TOOLS, toolsInCategory, toolTier } from '@/features/tools/registry';
import type { ToolDefinition } from '@/features/tools/types';
import { isToolAvailable } from '@/lib/seo/indexing';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: 'All PDF Tools — Merge, Convert, Compress & More',
  description: `Explore ${TOOLS.length} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.`,
  path: '/tools',
});

function searchText(tool: ToolDefinition): string {
  return `${tool.name} ${tool.summary} ${tool.slug.replace(/-/g, ' ')} ${tool.seo.h1}`.toLowerCase();
}

/** All Tools directory — Stitch "All Tools — Grid" (652a2f24…) and "All Tools — List" (42fe24bd…). */
export default function ToolsPage() {
  const free = TOOLS.filter((t) => toolTier(t) === 'free').length;
  const available = TOOLS.filter(isToolAvailable);
  const availableFree = available.filter((t) => toolTier(t) === 'free').length;
  const local = available.filter((t) => t.processing === 'local').length;

  return (
    <div className="px-4 pb-10 sm:px-6">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'All Tools', path: '/tools' },
        ])}
      />
      <div id="tool-directory" data-view="grid" className="flex w-full flex-col">
        {/* Header card */}
        <div className="relative mt-6 mb-6 w-full overflow-hidden rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-gradient-to-br from-primary/10 via-secondary-container/5 to-transparent blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-tertiary-fixed/15 blur-2xl"
          />
          <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex max-w-2xl flex-col gap-1">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
                <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-section-header tracking-wider text-primary uppercase">
                  Tools directory
                </span>
                <span className="flex items-center gap-1 text-label-sm text-tertiary">
                  <span
                    className="inline-block h-2 w-2 animate-pulse rounded-full bg-tertiary"
                    aria-hidden="true"
                  />
                  {local} tools run in your browser
                </span>
              </nav>
              <h1 className="text-headline-lg tracking-tight text-on-surface">
                PDF Utilities &amp; Tools Directory
              </h1>
              <p className="text-body-md text-on-surface-variant">
                Browse available tools and planned additions for organizing, editing, converting, securing and
                signing PDFs. Each card shows its availability and processing method.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3 rounded-xl bg-surface-container-low p-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-container/10 text-primary">
                <Icon name="speed" size={28} />
              </span>
              <span className="flex flex-col">
                <span className="text-headline-sm text-on-surface">{available.length} Available</span>
                <span className="flex items-center gap-1 text-label-sm text-on-surface-variant">
                  <Icon name="lock" size={14} className="text-tertiary" />
                  {availableFree} free to use
                </span>
              </span>
            </div>
          </div>
          <div className="relative z-10">
            <DirectoryControls
              targetId="tool-directory"
              listContainerId="tool-list-view"
              counts={{ all: TOOLS.length, free, pro: TOOLS.length - free }}
              categories={TOOL_CATEGORIES.map((c) => ({ id: c.id, name: c.name }))}
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-6 lg:flex-row">
          {/* Category rail */}
          <div className="flex w-full shrink-0 flex-col gap-2 lg:sticky lg:top-20 lg:w-64">
            <nav
              aria-label="Tool categories"
              className="flex flex-col gap-1 rounded-2xl bg-surface-container-lowest p-3 shadow-sm"
            >
              <span className="px-2 py-1 text-section-header tracking-wider text-on-surface-variant uppercase">
                Catalog index
              </span>
              <a
                href="#tool-directory"
                className="flex w-full items-center justify-between rounded-xl bg-surface-container-high px-3 py-2 font-semibold text-primary transition-all"
              >
                <span className="flex items-center gap-1.5 text-label-md">
                  <Icon name="auto_stories" size={18} />
                  All Tools
                </span>
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-label-sm text-primary">
                  {TOOLS.length}
                </span>
              </a>
              {TOOL_CATEGORIES.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-on-surface-variant transition-all hover:bg-surface-container-low"
                >
                  <span className="flex items-center gap-1.5 text-label-md">
                    <Icon name={c.icon} size={18} />
                    {c.name}
                  </span>
                  <span className="rounded-full bg-surface-container px-2 py-0.5 text-label-sm">
                    {toolsInCategory(c.id).length}
                  </span>
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-1.5 rounded-2xl bg-gradient-to-br from-primary to-secondary p-3 text-on-primary shadow-sm">
              <div className="flex items-center gap-1.5">
                <Icon name="bolt" size={20} />
                <span className="text-title-sm">Batch processing</span>
              </div>
              <p className="text-body-sm opacity-90">
                Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not
                available yet.
              </p>
              <Link
                href="/pricing"
                className="mt-1 rounded-xl bg-surface-container-lowest px-3 py-1.5 text-center text-label-md text-primary transition-all hover:bg-surface-bright"
              >
                See Pro plans
              </Link>
            </div>
          </div>

          {/* Catalog */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-8">
            {TOOL_CATEGORIES.map((c) => {
              const tools = toolsInCategory(c.id);
              return (
                <section
                  key={c.id}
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
                      {tools.length} Tools
                    </span>
                  </div>
                  <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {tools.map((tool) => (
                      <li
                        key={tool.slug}
                        className="flex"
                        data-tool-item
                        data-tier={toolTier(tool)}
                        data-search={searchText(tool)}
                      >
                        <ToolCard
                          tool={tool}
                          available={isToolAvailable(tool)}
                          variant="compact"
                          className="w-full"
                        />
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
            <div id="tool-list-view" data-mode="list" />
            <p
              data-empty-state
              hidden
              className="rounded-2xl bg-surface-container-lowest p-8 text-center text-body-md text-on-surface-variant"
            >
              No tools match your search. Try a different word, like “merge” or “convert”.
            </p>

            <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl bg-surface-container-low p-4 md:flex-row">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-tertiary/10 text-tertiary">
                  <Icon name="verified_user" size={24} />
                </span>
                <span className="flex flex-col">
                  <span className="text-title-sm text-on-surface">Local processing guarantee</span>
                  <span className="text-body-sm text-on-surface-variant">
                    Tools marked “Runs in your browser” process files in memory on your device. Files are
                    never uploaded.
                  </span>
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href="/privacy"
                  className={buttonClasses({
                    variant: 'inverse',
                    size: 'sm',
                    className: 'text-on-surface shadow-sm',
                  })}
                >
                  How it works
                </Link>
                <Link href="/pricing" className={buttonClasses({ variant: 'solid', size: 'sm' })}>
                  View planned Pro features
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
