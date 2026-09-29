import { getTool, TOOLS } from '@/features/tools/registry';
import { OG_SIZE, ogImage } from '@/lib/seo/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const dynamicParams = false;

export function generateStaticParams() {
  return TOOLS.map((t) => ({ tool: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ tool: string }> }) {
  const { tool: slug } = await params;
  const tool = getTool(slug);
  return ogImage({
    title: tool?.seo.h1 ?? 'PDF tools',
    subtitle: tool?.summary ?? '',
    badge: tool?.processing === 'local' ? 'Runs in your browser' : undefined,
  });
}
