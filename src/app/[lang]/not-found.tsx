import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { Icon } from '@/components/icons/Icon';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { buttonClasses } from '@/components/ui/Button';
import { featuredTools } from '@/features/tools/registry';
import { getLocalizedTools, getT } from '@/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getT();
  return { title: m.common.notFound.title, robots: { index: false, follow: true } };
}

/** 404 in the visitor's language (unknown tools, unknown paths under a locale, see [...rest]). */
export default async function NotFound() {
  const { locale, m } = await getT();
  const tools = await getLocalizedTools(locale);
  const popular = featuredTools()
    .slice(0, 8)
    .map((t) => tools.require(t.slug));
  return (
    <div className="app-canvas flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1 px-4 pt-28 pb-20 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container-high text-primary">
            <Icon name="find_in_page" size={34} />
          </span>
          <h1 className="text-headline-xl-mobile text-on-surface sm:text-headline-xl">
            {m.common.notFound.heading}
          </h1>
          <p className="text-body-lg text-on-surface-variant">{m.common.notFound.body}</p>
          <ul className="flex flex-wrap justify-center gap-2">
            {popular.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/${t.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2 text-label-md font-semibold text-primary transition-colors hover:bg-primary-container hover:text-on-primary"
                >
                  <Icon name={t.icon} size={18} />
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/tools" className={buttonClasses()}>
            {m.common.notFound.browseAll}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
