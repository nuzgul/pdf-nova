/** Public blog (/blog, /blog/<slug>). Articles themselves are written per language in Admin → Content & SEO. */
const blog = {
  meta: {
    title: 'Blog',
    description: 'Articles and guides about working with PDF files, from the PDF NOVA team.',
  },
  /** H1 of the article list. */
  title: 'Blog',
  intro: 'Guides and news about PDF NOVA and working with PDF documents.',
  /** Shown while no article is published in this language (the page is then noindex). */
  empty: 'No articles have been published in this language yet.',
  /** {date} = publication date in the page's language. */
  published: 'Published on {date}',
  readMore: 'Read the article',
  /** Link from an article back to the list. */
  allArticles: 'All articles',
};

export default blog;
