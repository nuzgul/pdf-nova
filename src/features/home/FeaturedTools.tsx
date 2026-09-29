import { Eyebrow } from '@/components/ui/Badge';
import { ToolCard } from '@/features/tools/components/ToolCard';
import { featuredTools } from '@/features/tools/registry';
import type { ToolDefinition } from '@/features/tools/types';
import { isToolAvailable } from '@/lib/seo/indexing';
import { FeaturedFilter } from './FeaturedFilter';

/** Which homepage filter chips a tool appears under (Stitch groups). */
function groupsFor(tool: ToolDefinition): string {
  if (tool.slug === 'ocr-pdf') return 'security';
  if (tool.category === 'ai') return 'ai';
  if (tool.category === 'security' || tool.category === 'sign-forms') return 'security';
  return 'edit';
}

/** Stitch "POPULAR TOOLS GRID SECTION" — Featured Document Utilities. */
export function FeaturedTools() {
  const tools = featuredTools();
  const wideNotes: Record<string, string[]> = {
    'ask-pdf': ['Answers cite page numbers', 'Not used for AI training'],
    'create-pdf': ['Fill in fields, download a polished PDF'],
  };
  const wideSlugs = new Set(Object.keys(wideNotes));

  return (
    <section
      id="popular-tools"
      aria-labelledby="featured-heading"
      className="w-full scroll-mt-20 bg-surface px-4 py-20 sm:px-6 lg:px-12"
    >
      <div className="mx-auto max-w-7xl">
        <FeaturedFilter
          total={tools.length}
          header={
            <div>
              <Eyebrow className="mb-2">Engineered for precision</Eyebrow>
              <h2 id="featured-heading" className="text-headline-lg text-on-surface">
                Featured Document Utilities
              </h2>
              <p className="mt-1 text-body-md text-on-surface-variant">
                The tools people use most — fast, focused and free to start.
              </p>
            </div>
          }
        >
          {tools.map((tool) => (
            <div
              key={tool.slug}
              data-tool-groups={groupsFor(tool)}
              className={wideSlugs.has(tool.slug) ? 'flex sm:col-span-2' : 'flex'}
            >
              <ToolCard
                tool={tool}
                available={isToolAvailable(tool)}
                variant={wideSlugs.has(tool.slug) ? 'wide' : 'feature'}
                notes={wideNotes[tool.slug]}
                className="w-full"
              />
            </div>
          ))}
        </FeaturedFilter>
      </div>
    </section>
  );
}
