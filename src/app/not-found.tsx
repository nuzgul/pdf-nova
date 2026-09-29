import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { buttonClasses } from '@/components/ui/Button';
import { featuredTools } from '@/features/tools/registry';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = featuredTools().slice(0, 8);
  return (
    <div className="bg-surface flex min-h-screen flex-col">
      <SiteHeader />
      <main id="main" className="flex-1 px-4 pt-28 pb-20 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <span className="bg-surface-container-high text-primary flex h-16 w-16 items-center justify-center rounded-2xl">
            <Icon name="find_in_page" size={34} />
          </span>
          <h1 className="text-headline-xl-mobile text-on-surface sm:text-headline-xl">
            We couldn&apos;t find that page
          </h1>
          <p className="text-body-lg text-on-surface-variant">
            The link may be broken or the page may have moved. Try one of our most popular tools instead.
          </p>
          <ul className="flex flex-wrap justify-center gap-2">
            {popular.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/${t.slug}`}
                  className="bg-surface-container-low text-label-md text-primary hover:bg-primary-container hover:text-on-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-semibold transition-colors"
                >
                  <Icon name={t.icon} size={18} />
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/tools" className={buttonClasses()}>
            Browse all tools
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
