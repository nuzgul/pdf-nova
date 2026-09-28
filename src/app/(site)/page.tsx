import { JsonLd } from '@/components/seo/JsonLd';
import { siteConfig } from '@/config/site';
import { FeaturedTools } from '@/features/home/FeaturedTools';
import { HomeHero } from '@/features/home/HomeHero';
import { PricingSnapshot } from '@/features/home/PricingSnapshot';
import { PrivacySection } from '@/features/home/PrivacySection';
import { organizationJsonLd, websiteJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export const metadata = buildMetadata({
  title: `${siteConfig.name} — Free Online PDF Tools: Edit, Convert, Merge & Sign`,
  absoluteTitle: true,
  description:
    'Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.',
  path: '/',
});

/** Homepage — Stitch "PDF NOW - Modern Responsive Web Homepage" (6f5deff316774eabbdc2fc569a650cfc). */
export default function HomePage() {
  return (
    <>
      <JsonLd data={[websiteJsonLd(), organizationJsonLd()]} />
      <HomeHero />
      <FeaturedTools />
      <PrivacySection />
      <PricingSnapshot />
    </>
  );
}
