import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from '@/i18n/Link';
import { JsonLd } from '@/components/seo/JsonLd';
import { Markdown } from '@/features/content/Markdown';
import { fmt } from '@/i18n/format';
import { getT } from '@/i18n/server';
import { articleJsonLd, breadcrumbJsonLd } from '@/lib/seo/jsonld';
import { SLUG } from '@/services/content/model';
import { articleLocales, getArticle, pageMetadata } from '@/services/content/read';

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
  });
}

const formatDate = (value: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(value);

export default async function ArticlePage({ params }: PageProps<'/[lang]/blog/[slug]'>) {
  const { locale, m, article } = await load(params);
  return (
    <div className="px-4 py-16 sm:px-6 lg:px-12">
      <JsonLd
        data={[
          articleJsonLd(article, locale),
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
      <article className="mx-auto flex max-w-3xl flex-col gap-6">
        <nav aria-label={m.blog.title} className="text-body-sm">
          <Link href="/blog" className="font-semibold text-primary hover:underline">
            {m.blog.allArticles}
          </Link>
        </nav>
        <header className="flex flex-col gap-3">
          <h1 className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl">
            {article.title}
          </h1>
          {article.publishedAt && (
            <p className="text-body-sm text-on-surface-variant">
              <time dateTime={new Date(article.publishedAt).toISOString()}>
                {fmt(m.blog.published, { date: formatDate(article.publishedAt, locale) })}
              </time>
            </p>
          )}
          <p className="text-body-lg text-on-surface-variant">{article.description}</p>
        </header>
        <div className="flex flex-col gap-4 text-body-md text-on-surface-variant [&_a]:font-semibold [&_a]:text-primary [&_a:hover]:underline [&_h2]:mt-4 [&_h2]:text-headline-sm [&_h2]:text-on-surface [&_h3]:mt-2 [&_h3]:text-title-md [&_h3]:text-on-surface [&_li]:ps-1 [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:ps-5 [&_strong]:text-on-surface [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5">
          <Markdown source={article.body} />
        </div>
      </article>
    </div>
  );
}
