import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { JsonLd } from '@/components/seo/JsonLd';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { articleLocales, listArticles, pageMetadata } from '@/services/content/read';

/** Articles come from Content & SEO: regenerated on publish (revalidatePath) and at most every 5 minutes. */
export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const { locale, m } = await getT();
  const articles = await listArticles(locale);
  return pageMetadata({
    title: m.blog.meta.title,
    description: m.blog.meta.description,
    path: '/blog',
    locale,
    // Published only in the languages that have articles; an empty list is never indexed.
    locales: await articleLocales(),
    noindex: articles.length === 0,
  });
}

const formatDate = (value: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(value);

export default async function BlogPage() {
  const { locale, m } = await getT();
  const articles = await listArticles(locale);
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={breadcrumbJsonLd(
          [
            { name: m.common.breadcrumbHome, path: '/' },
            { name: m.blog.title, path: '/blog' },
          ],
          locale,
        )}
      />
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {m.blog.title}
          </h1>
          <p className="text-body-lg text-on-surface-variant">{m.blog.intro}</p>
        </header>
        {articles.length === 0 ? (
          <p className="rounded-2xl bg-surface-container-lowest p-6 text-body-md text-on-surface-variant shadow-sm">
            {m.blog.empty}
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {articles.map((a) => (
              <li key={a.slug} className="rounded-2xl bg-surface-container-lowest p-6 shadow-sm">
                <h2 className="text-headline-sm text-on-surface">
                  <Link href={`/blog/${a.slug}`} className="hover:text-primary">
                    {a.title}
                  </Link>
                </h2>
                {a.publishedAt && (
                  <p className="mt-1 text-body-sm text-on-surface-variant">
                    <time dateTime={new Date(a.publishedAt).toISOString()}>
                      {fmt(m.blog.published, { date: formatDate(a.publishedAt, locale) })}
                    </time>
                  </p>
                )}
                <p className="mt-2 text-body-md text-on-surface-variant">{a.description}</p>
                <Link
                  href={`/blog/${a.slug}`}
                  className="mt-3 inline-block text-label-md font-semibold text-primary hover:underline"
                  aria-label={`${m.blog.readMore}: ${a.title}`}
                >
                  {m.blog.readMore}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
