import { JsonLd } from '@/components/seo/JsonLd';
import { siteConfig } from '@/config/site';
import { ArchitecturalHome } from '@/features/home/architectural/ArchitecturalHome';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: `${siteConfig.name} — Free Online PDF Tools: Edit, Convert, Merge & Sign`,
  absoluteTitle: true,
  description:
    'Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.',
  path: '/',
});

/** Homepage — Stitch b6143c7c27ed4bec90bb438a219e2f62. Public URL remains /. */
export default function HomePage() {
  return (
    <>
      <JsonLd data={[websiteJsonLd(), organizationJsonLd()]} />
      <ArchitecturalHome />
    </>
  );
}
