import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { ArchitecturalHome } from '@/features/home/architectural/ArchitecturalHome';
import { getT } from '@/i18n/server';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.home.meta.title,
    absoluteTitle: true,
    description: m.home.meta.description,
    path: '/',
    locale,
  });
}

/** Homepage — Stitch b6143c7c27ed4bec90bb438a219e2f62. Public URL remains / (and /fr, /es …). */
export default async function HomePage() {
  const { locale, m } = await getT();
  return (
    <>
      <JsonLd data={[websiteJsonLd(locale, m.common.description), organizationJsonLd()]} />
      <ArchitecturalHome />
    </>
  );
}
