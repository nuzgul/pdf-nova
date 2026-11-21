import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/i18n/Link';
import { JsonLd } from '@/components/seo/JsonLd';
import { ArticleCard, formatArticleDate } from '@/features/content/ArticleCard';
import { articleTopic, imageSize, readingMinutes } from '@/features/content/blog-topics';
import { Markdown } from '@/features/content/Markdown';
import { getTool } from '@/features/tools/registry';
import { fmt } from '@/i18n/format';
import { getLocalizedTools, getT } from '@/i18n/server';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { SLUG } from '@/services/content/model';
import { articleLocales, getArticle, listArticles, pageMetadata } from '@/services/content/read';

/**
 * Articles are rendered on first visit and cached (ISR); publishing regenerates them at once
 * (revalidatePath), otherwise at most every 5 minutes. Unknown or unpublished slugs are a real 404.
 */
export const revalidate = 300;

export function generateStaticParams() {
  return [];
}

async function load(params: PageProps<'/[lang]/blog/[slug]'>['params']) {
  const { slug } = await params;
  if (!SLUG.test(slug)) notFound();
  const { locale, m } = await getT();
  const article = await getArticle(slug, locale);
  if (!article) notFound();
  return { locale, m, article };
}

export async function generateMetadata({ params }: PageProps<'/[lang]/blog/[slug]'>): Promise<Metadata> {
  const { locale, article } = await load(params);
  return pageMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
    locale,
    // hreflang only between the languages this article is published in.
    locales: await articleLocales(article.slug),
    image: article.image,
    imageSize: imageSize(article.image),
    type: 'article',
  });
}

/** Changes within a day of the first publication are not shown as an update. */
const DAY = 86_400_000;

const isTool = (slug: string) => Boolean(getTool(slug));

export default async function ArticlePage({ params }: PageProps<'/[lang]/blog/[slug]'>) {
  const { locale, m, article } = await load(params);
  const [tools, all] = await Promise.all([getLocalizedTools(locale), listArticles(locale)]);
  const { topic, tool: toolSlug } = articleTopic(article.slug, article.body, isTool);
  const tool = toolSlug ? tools.get(toolSlug) : undefined;
  const topicName = m.blog.topics[topic];
  const others = all.filter((a) => a.slug !== article.slug);
  const sameTopic = others.filter((a) => articleTopic(a.slug, a.body, isTool).topic === topic);
  const related = [...sameTopic, ...others.filter((a) => !sameTopic.includes(a))].slice(0, 3);
  const updated =
    article.publishedAt && article.updatedAt - article.publishedAt > DAY ? article.updatedAt : null;

  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={[
          articleJsonLd(article, locale, topicName),
          breadcrumbJsonLd(
            [
              { name: m.common.breadcrumbHome, path: '/' },
              { name: m.blog.title, path: '/blog' },
              { name: article.title, path: `/blog/${article.slug}` },
            ],
            locale,
          ),
        ]}
      />
      <article className="surface-card mx-auto flex max-w-[54rem] flex-col gap-6 p-6 sm:p-10">
        <nav aria-label={m.blog.title} className="text-body-sm text-on-surface-variant">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <li>
              <Link href="/" className="hover:text-primary hover:underline">
                {m.common.breadcrumbHome}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/blog" className="font-semibold text-primary hover:underline">
                {m.blog.title}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/blog#${topic}`} className="hover:text-primary hover:underline">
                {topicName}
              </Link>
            </li>
          </ol>
        </nav>
        <header className="flex flex-col gap-3">
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {article.title}
          </h1>
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-body-sm text-on-surface-variant">
            {article.publishedAt && (
              <time dateTime={new Date(article.publishedAt).toISOString()}>
                {fmt(m.blog.published, { date: formatArticleDate(article.publishedAt, locale) })}
              </time>
            )}
            {updated && (
              <time dateTime={new Date(updated).toISOString()}>
                {fmt(m.blog.updated, { date: formatArticleDate(updated, locale) })}
              </time>
            )}
            <span>{fmt(m.blog.readingTime, { n: readingMinutes(article.body) })}</span>
          </p>
          <p className="text-body-lg text-on-surface-variant">{article.description}</p>
          {tool && (
            <p>
              <Link
                href={`/${tool.slug}`}
                className="inline-block rounded-full bg-primary px-5 py-2 text-label-md font-semibold text-on-primary hover:opacity-90"
              >
                {fmt(m.blog.ctaInline, { tool: tool.name })}
              </Link>
            </p>
          )}
        </header>
        <div className="flex flex-col gap-4 text-body-md text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline [&_h2]:mt-4 [&_h2]:text-headline-sm [&_h2]:text-on-surface [&_h3]:mt-2 [&_h3]:text-title-md [&_h3]:text-on-surface [&_li]:ps-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:ps-5 [&_strong]:text-on-surface [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5">
          <Markdown source={article.body} />
        </div>
        {tool && (
          <aside className="mt-4 flex flex-col gap-3 rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-title-md text-on-surface">{m.blog.ctaTitle}</p>
              <p className="text-body-md text-on-surface-variant">{tool.summary}</p>
            </div>
            <Link
              href={`/${tool.slug}`}
              className="shrink-0 rounded-full bg-primary px-5 py-2.5 text-center text-label-md font-semibold text-on-primary hover:opacity-90"
            >
              {fmt(m.blog.ctaButton, { tool: tool.name })}
            </Link>
          </aside>
        )}
      </article>
      {related.length > 0 && (
        <section aria-labelledby="related-title" className="mx-auto mt-16 max-w-6xl">
          <h2 id="related-title" className="mb-4 text-headline-sm text-on-surface">
            {m.blog.related}
          </h2>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <li key={a.slug} className="flex">
                <ArticleCard article={a} locale={locale} m={m} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
