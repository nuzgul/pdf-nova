import { getTool, TOOLS, toolTier } from '@/features/tools/registry';
import { isToolAvailable } from '@/lib/seo/indexing';
import { ogImage } from '@/lib/seo/og';

/**
 * Social cards, rendered at build time: `/og/site.png` (home and general pages) and `/og/<tool>.png`.
 * They are English for every locale (pages in all languages point at the same card). A route handler
 * rather than the opengraph-image file convention, so the URL stays unprefixed for every locale.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return [{ file: 'site.png' }, ...TOOLS.map((t) => ({ file: `${t.slug}.png` }))];
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (file === 'site.png') {
    return ogImage({
      title: 'Everything you need for PDFs.',
      subtitle: 'Merge, split, compress, convert, edit and sign — core tools run right in your browser.',
    });
  }
  const tool = getTool(file.replace(/\.png$/, ''));
  if (!tool) return new Response('Not found', { status: 404 });
  const available = isToolAvailable(tool);
  const local = tool.processing === 'local';
  return ogImage({
    title: tool.seo.h1,
    subtitle: tool.summary,
    badge: !available ? 'Not available yet' : local ? 'Runs in your browser' : 'Cloud processing',
    facts: !available
      ? ['Explore available PDF tools at PDF NOVA']
      : toolTier(tool) === 'free'
        ? ['Free', 'No sign-up', local ? 'Files stay on your device' : 'Requires upload']
        : ['PDF NOVA Pro', 'Cloud processing'],
  });
}
