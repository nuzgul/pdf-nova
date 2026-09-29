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
  description: `Browse all ${TOOLS.length} PDF NOW tools: merge, split, compress, convert, OCR, sign, protect, summarize and more. Many run entirely in your browser.`,
  path: '/tools',
});

function searchText(tool: ToolDefinition): string {
  return `${tool.name} ${tool.summary} ${tool.slug.replace(/-/g, ' ')} ${tool.seo.h1}`.toLowerCase();
}

/** All Tools directory — Stitch "All Tools — Grid" (652a2f24…) and "All Tools — List" (42fe24bd…). */
export default function ToolsPage() {
  const free = TOOLS.filter((t) => toolTier(t) === 'free').length;
  const local = TOOLS.filter((t) => t.processing === 'local').length;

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
        <div className="bg-surface-container-lowest relative mt-6 mb-6 w-full overflow-hidden rounded-2xl p-6 shadow-sm">
          <div
            aria-hidden="true"
            className="from-primary/10 via-secondary-container/5 pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-gradient-to-br to-transparent blur-3xl"
          />
          <div
            aria-hidden="true"
            className="bg-tertiary-fixed/15 pointer-events-none absolute -bottom-24 left-1/3 h-80 w-80 rounded-full blur-2xl"
          />
          <div className="relative z-10 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex max-w-2xl flex-col gap-1">
              <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
                <span className="bg-primary/10 text-section-header text-primary rounded-full px-1.5 py-0.5 tracking-wider uppercase">
                  Tools directory
                </span>
                <span className="text-label-sm text-tertiary flex items-center gap-1">
                  <span
                    className="bg-tertiary inline-block h-2 w-2 animate-pulse rounded-full"
                    aria-hidden="true"
                  />
                  {local} tools run in your browser
                </span>
              </nav>
              <h1 className="text-headline-lg text-on-surface tracking-tight">
                PDF Utilities &amp; Tools Directory
              </h1>
              <p className="text-body-md text-on-surface-variant">
                Every PDF NOW tool in one place — organize, edit, convert, secure, sign and understand your
                documents. Tools marked “Runs in your browser” never upload your files.
              </p>
            </div>
            <div className="bg-surface-container-low flex shrink-0 items-center gap-3 rounded-xl p-3">
              <span className="bg-primary-container/10 text-primary flex h-12 w-12 items-center justify-center rounded-xl">
                <Icon name="speed" size={28} />
              </span>
              <span className="flex flex-col">
                <span className="text-headline-sm text-on-surface">{TOOLS.length} Tools</span>
                <span className="text-label-sm text-on-surface-variant flex items-center gap-1">
                  <Icon name="lock" size={14} className="text-tertiary" />
                  {free} free to use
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
              className="bg-surface-container-lowest flex flex-col gap-1 rounded-2xl p-3 shadow-sm"
            >
              <span className="text-section-header text-on-surface-variant px-2 py-1 tracking-wider uppercase">
                Catalog index
              </span>
              <a
                href="#tool-directory"
                className="bg-surface-container-high text-primary flex w-full items-center justify-between rounded-xl px-3 py-2 font-semibold transition-all"
              >
                <span className="text-label-md flex items-center gap-1.5">
                  <Icon name="auto_stories" size={18} />
                  All Tools
                </span>
                <span className="bg-primary/10 text-label-sm text-primary rounded-full px-2 py-0.5">
                  {TOOLS.length}
                </span>
              </a>
              {TOOL_CATEGORIES.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  className="text-on-surface-variant hover:bg-surface-container-low flex w-full items-center justify-between rounded-xl px-3 py-2 transition-all"
                >
                  <span className="text-label-md flex items-center gap-1.5">
                    <Icon name={c.icon} size={18} />
                    {c.name}
                  </span>
                  <span className="bg-surface-container text-label-sm rounded-full px-2 py-0.5">
                    {toolsInCategory(c.id).length}
                  </span>
                </a>
              ))}
            </nav>
            <div className="from-primary to-secondary text-on-primary flex flex-col gap-1.5 rounded-2xl bg-gradient-to-br p-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <Icon name="bolt" size={20} />
                <span className="text-title-sm">Batch processing</span>
              </div>
              <p className="text-body-sm opacity-90">
                Run one operation across many files at once. Available with PDF NOW Pro.
              </p>
              <Link
                href="/pricing"
                className="bg-surface-container-lowest text-label-md text-primary hover:bg-surface-bright mt-1 rounded-xl px-3 py-1.5 text-center transition-all"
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
                      <span className="bg-primary-fixed-dim/30 text-primary flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                        <Icon name={c.icon} size={20} />
                      </span>
                      <div>
                        <h2 id={`${c.id}-heading`} className="text-headline-sm text-on-surface">
                          {c.name}
                        </h2>
                        <p className="text-body-sm text-on-surface-variant">{c.description}</p>
                      </div>
                    </div>
                    <span className="bg-surface-container text-label-sm text-on-surface-variant shrink-0 rounded-full px-2.5 py-1">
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
              className="bg-surface-container-lowest text-body-md text-on-surface-variant rounded-2xl p-8 text-center"
            >
              No tools match your search. Try a different word, like “merge” or “convert”.
            </p>

            <div className="bg-surface-container-low mt-4 flex flex-col items-center justify-between gap-3 rounded-2xl p-4 md:flex-row">
              <div className="flex items-center gap-3">
                <span className="bg-tertiary/10 text-tertiary flex h-12 w-12 shrink-0 items-center justify-center rounded-xl">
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
                  Upgrade to Pro
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
