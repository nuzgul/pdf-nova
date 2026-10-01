import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { ToolHero } from '@/features/tools/components/ToolHero';
import { ToolSeoContent } from '@/features/tools/components/ToolSeoContent';
import { UnavailableWorkspace } from '@/features/tools/components/UnavailableWorkspace';
import { setupSteps } from '@/services/setup-hints';
import { getCategory, getTool, relatedTools, TOOLS, toolTier } from '@/features/tools/registry';
import { ToolWorkspace } from '@/features/tools/ToolWorkspace';
import { isConversionAvailable, isToolAvailable, isToolIndexable } from '@/lib/seo/indexing';
import { breadcrumbJsonLd, faqJsonLd, toolJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

/** Every tool is statically generated; unknown slugs 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[tool]'>): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) return {};
  return buildMetadata({
    title: tool.seo.title,
    description: tool.seo.description,
    path: `/${tool.slug}`,
    noindex: !isToolIndexable(tool),
    useFileImage: true,
  });
}

export default async function ToolPage({ params }: PageProps<'/[tool]'>) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const available = isToolAvailable(tool);
  const related = relatedTools(tool);
  const availability = Object.fromEntries(related.map((r) => [r.slug, isToolAvailable(r)]));
  const alternatives = [...related, ...TOOLS.filter((t) => t.category === tool.category)]
    .filter(
      (t, i, all) =>
        t.slug !== tool.slug && isToolAvailable(t) && all.findIndex((x) => x.slug === t.slug) === i,
    )
    .slice(0, 4);

  return (
    <>
      <JsonLd
        data={[
          available ? toolJsonLd(tool, toolTier(tool) === 'free') : null,
          breadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Tools', path: '/tools' },
            { name: getCategory(tool.category).name, path: `/tools#${tool.category}` },
            { name: tool.name, path: `/${tool.slug}` },
          ]),
          available ? faqJsonLd(tool.faqs) : null,
        ]}
      />
      <ToolHero tool={tool} available={available} />
      <section aria-label={`${tool.name} tool`}>
        {available ? (
          <ToolWorkspace
            workspace={tool.workspace}
            slug={tool.slug}
            name={tool.name}
            accept={tool.accept}
            multiple={Boolean(tool.multiple)}
            cloudProvider={isConversionAvailable(tool)}
          />
        ) : (
          <UnavailableWorkspace
            tool={tool}
            alternatives={alternatives}
            setup={process.env.NODE_ENV === 'development' ? setupSteps(tool) : []}
          />
        )}
      </section>
      <ToolSeoContent tool={tool} available={available} availability={availability} />
    </>
  );
}
