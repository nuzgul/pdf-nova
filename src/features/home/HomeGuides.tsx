import { Icon } from '@/components/icons/Icon';
import Link from '@/i18n/Link';
import { getT } from '@/i18n/server';
import { listArticles } from '@/services/content/read';

/** The guides search engines should reach straight from the home page, editor guides first. */
const GUIDES = [
  'edit-pdf-text-online',
  'fix-typo-in-pdf-without-word',
  'keep-original-font-when-editing-pdf',
  'edit-pdf-cv-resume',
  'compress-pdf-without-losing-quality',
  'merge-pdf-files-in-order',
  'convert-pdf-to-word-keep-layout',
  'sign-pdf-without-printing',
  'fill-pdf-form-online',
];

/** Plain links to the main guides; only those published in this language, nothing when there are none. */
export async function HomeGuides() {
  const { locale, m } = await getT();
  const articles = new Map((await listArticles(locale)).map((a) => [a.slug, a.title]));
  const guides = GUIDES.filter((slug) => articles.has(slug));
  if (guides.length === 0) return null;
  return (
    <section id="guides" className="nh-section" aria-labelledby="guides-heading">
      <div className="nh-container">
        <h2 id="guides-heading">{m.blog.title}</h2>
        <p className="nh-section-intro">{m.blog.intro}</p>
        <ul className="mt-6 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
          {guides.map((slug) => (
            <li key={slug} className="border-b border-outline-variant">
              <Link
                href={`/blog/${slug}`}
                className="flex min-h-11 items-center py-3 text-body-md text-on-surface hover:text-primary"
              >
                {articles.get(slug)}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/blog" className="nh-all-tools">
          {m.blog.allArticles} <Icon name="arrow_forward" size={16} className="rtl:-scale-x-100" />
        </Link>
      </div>
    </section>
  );
}
