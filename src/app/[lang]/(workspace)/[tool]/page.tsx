import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSlot } from '@/features/ads/AdSlot';
import { BLOG_ARTICLES } from '@/features/content/blog-topics';
import { absoluteUrl } from '@/config/site';
import { ToolHeader, ToolIdentity } from '@/features/tools/components/ToolHeader';
import { ToolSeoContent } from '@/features/tools/components/ToolSeoContent';
import { ToolMaintenance } from '@/features/tools/components/ToolMaintenance';
import { UnavailableWorkspace } from '@/features/tools/components/UnavailableWorkspace';
import { getCloudDriveConfig } from '@/services/cloud-drives';
import { setupSteps } from '@/services/setup-hints';
import { getTool, TOOLS, toolTier } from '@/features/tools/registry';
import type { WorkspaceKey } from '@/features/tools/types';
import { ToolWorkspace } from '@/features/tools/ToolWorkspace';
import { workspaceHeightStyle } from '@/features/tools/workspace-heights';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT, getWorkspaceMessages, pageLocales } from '@/i18n/server';
import { isConversionAvailable, isToolAvailable, isToolIndexable } from '@/lib/seo/indexing';
import { breadcrumbJsonLd, faqJsonLd, toolJsonLd, videoJsonLd } from '@/lib/seo/jsonld';
import { ToolVideo } from '@/features/tools/components/ToolVideo';
import { contentDatabase, listArticles, pageMetadata } from '@/services/content/read';
import { readSettings } from '@/services/admin/settings';

/** Sections of other workspaces' namespaces a workspace shows (components it borrows from them). */
const BORROWED: Partial<Record<WorkspaceKey, string[]>> = {
  create: ['editor.fonts', 'editor.fontErrors'],
  // The Resume Builder and Invoice Generator reuse the Create studio's design gallery and PDF words.
  resume: ['create', 'editor.fonts', 'editor.fontErrors'],
  invoice: ['create', 'editor.fonts', 'editor.fontErrors', 'editor.signature'],
  'page-numbers': ['editor.fonts', 'editor.fontErrors', 'editor.signature'],
  'form-builder': ['editor.stage', 'editor.pages', 'editor.tools', 'editor.toolbar'],
  // The cloud tools share the upload notice, the "plan needed" notice and the file summary (CloudShared).
  'cloud-convert': ['cloud-shared'],
  ai: ['cloud-shared'],
  translate: ['cloud-shared'],
  // The PDF converters share the strings of the `pdf-convert` namespace.
  'pdf-to-image': ['pdf-convert'],
  'pdf-to-text': ['pdf-convert'],
  'extract-images': ['pdf-convert'],
  'pdf-to-csv': ['pdf-convert'],
  'pdf-to-excel': ['pdf-convert'],
  'pdf-to-word': ['pdf-convert'],
  'pdf-to-powerpoint': ['pdf-convert'],
};

/**
 * Every tool is statically generated in every locale; unknown slugs 404 (notFound() in the page). Not
 * `dynamicParams = false`: it turns a revalidated (Content & SEO) page into a 404 instead of regenerating it.
 */
/** Regenerated at most every 5 minutes, and at once when Content & SEO publishes (revalidatePath). */
export const revalidate = 300;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/[tool]'>): Promise<Metadata> {
  const { tool: slug } = await params;
  const english = getTool(slug);
  if (!english) return {};
  const { locale } = await getT();
  const tool = (await getLocalizedTools(locale)).require(slug);
  return pageMetadata({
    title: tool.seo.title,
    description: tool.seo.description,
    path: `/${tool.slug}`,
    locale,
    // Published only in the languages its landing text is translated into.
    locales: await pageLocales(slug),
    noindex: !isToolIndexable(english),
    image: absoluteUrl(`/og/${tool.slug}.png`),
  });
}

export default async function ToolPage({ params }: PageProps<'/[lang]/[tool]'>) {
  const { tool: slug } = await params;
  if (!getTool(slug)) notFound();
  const { locale, m } = await getT();
  const tools = await getLocalizedTools(locale);
  const tool = tools.require(slug);

  const available = isToolAvailable(tool);
  // Deactivated in Admin → PDF Tools: the page stays (indexable, same text) but the workspace is replaced.
  // The admin route regenerates this page when the switch changes (revalidatePath).
  const disabledTools = readSettings(await contentDatabase()).disabledTools;
  const maintenance = Object.hasOwn(disabledTools, slug) ? disabledTools[slug] : null;
  const related = tools.related(tool);
  const availability = Object.fromEntries(related.map((r) => [r.slug, isToolAvailable(r)]));
  const alternatives = [...related, ...tools.inCategory(tool.category)]
    .filter(
      (t, i, all) =>
        t.slug !== tool.slug && isToolAvailable(t) && all.findIndex((x) => x.slug === t.slug) === i,
    )
    .slice(0, 4);
  const category = tools.category(tool.category);
  // Guides about this tool (blog-topics.ts) first, all of them; other guides that link to it fill up to three.
  const linking = (await listArticles(locale)).filter((a) => a.body.includes(`](/${slug})`));
  const own = linking.filter((a) => BLOG_ARTICLES[a.slug]?.tool === slug);
  const guides = [...own, ...linking.filter((a) => !own.includes(a))].slice(0, Math.max(3, own.length));

  return (
    <div className="tool-page">
      <JsonLd
        data={[
          available ? toolJsonLd(tool, toolTier(tool) === 'free', locale) : null,
          breadcrumbJsonLd(
            [
              { name: m.common.breadcrumbHome, path: '/' },
              { name: m.common.breadcrumbTools, path: '/tools' },
              { name: category.name, path: `/tools#${tool.category}` },
              { name: tool.name, path: `/${tool.slug}` },
            ],
            locale,
          ),
          available ? faqJsonLd(tool.faqs, locale) : null,
          // The narration is English: the video is described on the English page only.
          available && locale === 'en' ? videoJsonLd(tool.video) : null,
        ]}
      />
      <ToolHeader tool={tool} category={category} available={available} />
      <section
        aria-label={fmt(m.toolPage.toolSection, { tool: tool.name })}
        // The loading placeholder reserves the workspace's height (no layout shift when it loads).
        style={available && maintenance === null ? workspaceHeightStyle(tool.slug) : undefined}
      >
        {available && maintenance !== null ? (
          <ToolMaintenance title={m.client.workspace.maintenance.title} note={maintenance} />
        ) : available ? (
          <ToolWorkspace
            workspace={tool.workspace}
            slug={tool.slug}
            name={tool.name}
            accept={tool.accept}
            multiple={Boolean(tool.multiple)}
            cloudProvider={isConversionAvailable(tool)}
            identity={<ToolIdentity tool={tool} category={category} />}
            feature={tool.feature}
            // The workspace's own namespace (named after its workspace key) + engine errors, and the API
            // errors for tools that call the server.
            messages={await getWorkspaceMessages(locale, [
              tool.workspace,
              ...(BORROWED[tool.workspace] ?? []),
              'errors.pdf',
              'errors.ranges',
              'errors.links',
              ...(tool.processing === 'local' ? [] : ['errors.api']),
              // "Open from" / "Save to" buttons of the configured cloud drives.
              ...(Object.keys(getCloudDriveConfig()).length > 0 ? ['drives'] : []),
            ])}
          />
        ) : (
          <UnavailableWorkspace
            tool={tool}
            alternatives={alternatives}
            setup={process.env.NODE_ENV === 'development' ? setupSteps(tool) : []}
          />
        )}
      </section>
      {available && tool.video?.youtubeId && (
        <ToolVideo
          youtubeId={tool.video.youtubeId}
          title={tool.video.title}
          poster={tool.video.poster}
          heading={m.toolPage.video.title}
          play={fmt(m.toolPage.video.play, { title: tool.video.title })}
          note={m.toolPage.video.note}
        />
      )}
      {/* Below the workspace, never inside it; Free-plan visitors only (decided by the server at runtime). */}
      <AdSlot placement="tool-below" className="px-4 py-6" />
      <ToolSeoContent
        tool={tool}
        category={category}
        related={related}
        available={available}
        availability={availability}
        guides={guides}
      />
    </div>
  );
}
