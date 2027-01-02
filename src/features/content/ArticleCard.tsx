import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages/en';
import type { ArticleSummary } from '@/services/content/read';
import { readingMinutes, smallImage } from './blog-topics';

export const formatArticleDate = (value: number, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(value);

/** A blog card: cover (the 640 px copy), title link, date, reading time and description. Server component. */
export function ArticleCard({
  article,
  locale,
  m,
  eager = false,
}: {
  article: ArticleSummary;
  locale: Locale;
  m: Messages;
  eager?: boolean;
}) {
  const cover = smallImage(article.image) ?? article.image;
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm transition-shadow hover:shadow-md">
      {cover && (
        // eslint-disable-next-line @next/next/no-img-element -- pre-sized static screenshot from public/blog
        <img
          src={cover}
          alt=""
          width={640}
          height={400}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="aspect-[16/10] h-auto w-full border-b border-outline-variant object-cover object-top"
        />
      )}
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-title-md text-on-surface">
          <Link href={`/blog/${article.slug}`} className="hover:text-primary">
            {article.title}
          </Link>
        </h3>
        <p className="text-body-sm text-on-surface-variant">
          {article.publishedAt && (
            <time dateTime={new Date(article.publishedAt).toISOString()}>
              {formatArticleDate(article.publishedAt, locale)}
            </time>
          )}
          {article.publishedAt && ' · '}
          {fmt(m.blog.readingTime, { n: String(readingMinutes(article.body)) })}
        </p>
        <p className="text-body-md text-on-surface-variant">{article.description}</p>
        <Link
          href={`/blog/${article.slug}`}
          className="mt-auto pt-2 text-label-md font-semibold text-primary hover:underline"
          aria-label={`${m.blog.readMore}: ${article.title}`}
        >
          {m.blog.readMore}
        </Link>
      </div>
    </article>
  );
}
