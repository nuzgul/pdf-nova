import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/JsonLd';
import { ArticleCard } from '@/features/content/ArticleCard';
import { articleTopic, BLOG_TOPICS } from '@/features/content/blog-topics';
import { getT } from '@/i18n/server';
import { getTool } from '@/features/tools/registry';
import { breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { articleLocales, listArticles, pageMetadata } from '@/services/content/read';

/**
 * Rendered per request: a build has no content database, so a prerendered copy would be empty and noindex until
 * its first revalidation after every deploy. Reading the published articles is a cached local SQLite query.
 */
export const dynamic = 'force-dynamic';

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

export default async function BlogPage() {
  const { locale, m } = await getT();
  const articles = await listArticles(locale);
  const isTool = (slug: string) => Boolean(getTool(slug));
  // Every article in one topic section, in the fixed topic order; articles stay newest first inside a topic.
  const sections = BLOG_TOPICS.map((topic) => ({
    topic,
    articles: articles.filter((a) => articleTopic(a.slug, a.body, isTool).topic === topic),
  })).filter((s) => s.articles.length > 0);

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
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="flex max-w-3xl flex-col gap-3">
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
          <>
            {sections.length > 1 && (
              <nav aria-label={m.blog.topicsLabel}>
                <ul className="flex flex-wrap gap-2">
                  {sections.map((s) => (
                    <li key={s.topic}>
                      <a
                        href={`#${s.topic}`}
                        className="inline-block rounded-full border border-outline-variant bg-surface-container-lowest px-4 py-2 text-label-md font-semibold text-on-surface hover:border-primary hover:text-primary"
                      >
                        {m.blog.topics[s.topic]}{' '}
                        <span className="text-on-surface-variant">({s.articles.length})</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {sections.map((s, i) => (
              <section
                key={s.topic}
                id={s.topic}
                aria-labelledby={`${s.topic}-title`}
                className="scroll-mt-24"
              >
                <h2 id={`${s.topic}-title`} className="mb-4 text-headline-sm text-on-surface">
                  {m.blog.topics[s.topic]}
                </h2>
                <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {s.articles.map((a, j) => (
                    <li key={a.slug} className="flex">
                      {/* The first cards are above the fold on desktop; the rest load lazily. */}
                      <ArticleCard article={a} locale={locale} m={m} eager={i === 0 && j < 3} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
