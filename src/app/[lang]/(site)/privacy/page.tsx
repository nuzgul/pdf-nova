import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { JsonLd } from '@/components/seo/JsonLd';
import { Eyebrow } from '@/components/ui/Badge';
import { siteConfig } from '@/config/site';
import { TOOLS } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { buildMetadata } from '@/lib/seo/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  return buildMetadata({
    title: m.privacy.meta.title,
    description: m.privacy.meta.description,
    path: '/privacy',
    locale,
  });
}

/** Icons of the four sections; their text is `privacy.sections`, in the same order. */
const SECTION_ICONS: IconName[] = ['laptop_mac', 'cloud_sync', 'smart_toy', 'person'];

export default async function PrivacyPage() {
  const { locale, m } = await getT();
  const p = m.privacy;
  const local = TOOLS.filter((t) => t.status === 'live' && t.processing === 'local').length;
  const [footerBefore, footerAfter = ''] = p.footer.split('{link}');
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: m.common.breadcrumbHome, path: '/' },
            { name: p.breadcrumb, path: '/privacy' },
          ],
          locale,
        )}
      />
      <article className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <Eyebrow tone="tertiary">
            <Icon name="shield" size={14} /> {p.badge}
          </Eyebrow>
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {fmt(p.heading, { name: siteConfig.name })}
          </h1>
          <p className="text-body-lg text-on-surface-variant">{fmt(p.intro, { count: local })}</p>
        </header>
        {p.sections.map((s, i) => (
          <section key={s.title} className="flex gap-4 rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed/40 text-primary">
              <Icon name={SECTION_ICONS[i]} size={24} />
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="text-headline-sm text-on-surface">{s.title}</h2>
              {s.body.map((para) => (
                <p key={para} className="text-body-md text-on-surface-variant">
                  {para}
                </p>
              ))}
            </div>
          </section>
        ))}
        <p className="text-body-sm text-on-surface-variant">
          {footerBefore}
          <Link href="/tools" className="font-semibold text-primary hover:underline">
            {p.footerLink}
          </Link>
          {footerAfter}
        </p>
      </article>
    </div>
  );
}
