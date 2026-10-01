import { getTool, TOOLS, toolTier } from '@/features/tools/registry';
import { isToolAvailable } from '@/lib/seo/indexing';
import { OG_SIZE, ogImage } from '@/lib/seo/og';

export const alt = 'PDF NOVA tool details and availability';
export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  const available = tool ? isToolAvailable(tool) : false;
  const local = tool?.processing === 'local';
  return ogImage({
    title: tool?.seo.h1 ?? 'PDF tools',
    subtitle: tool?.summary ?? '',
    badge: !available ? 'Not available yet' : local ? 'Runs in your browser' : 'Cloud processing',
    facts: !available
      ? ['Explore available PDF tools at PDF NOVA']
      : tool && toolTier(tool) === 'free'
        ? ['Free', 'No sign-up', local ? 'Files stay on your device' : 'Requires upload']
        : ['PDF NOVA Pro', 'Cloud processing'],
  });
}
