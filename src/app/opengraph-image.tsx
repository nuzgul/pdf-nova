import { siteConfig } from '@/config/site';
import { OG_SIZE, ogImage } from '@/lib/seo/og';

export const alt = `${siteConfig.name} — ${siteConfig.shortDescription}`;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage({
    title: 'Everything you need for PDFs.',
    subtitle: 'Merge, split, compress, convert, edit and sign — core tools run right in your browser.',
  });
}
