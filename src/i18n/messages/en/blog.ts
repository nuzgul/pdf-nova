/** Public blog (/blog, /blog/<slug>). Articles themselves are written per language in Admin → Content & SEO. */
const blog = {
  meta: {
    title: 'PDF Guides & Tutorials: Edit, Convert, Sign',
    description: 'Articles and guides about working with PDF files, from the PDF NOVA team.',
  },
  /** H1 of the article list. */
  title: 'PDF guides and tutorials',
  intro: 'Guides and news about PDF NOVA and working with PDF documents.',
  /** Shown while no article is published in this language (the page is then noindex). */
  empty: 'No articles have been published in this language yet.',
  /** {date} = publication date in the page's language. */
  published: 'Published on {date}',
  readMore: 'Read the article',
  /** Link from an article back to the list. */
  allArticles: 'All articles',
  /** {date} = date of the last change, shown when it differs from the publication date. */
  updated: 'Updated on {date}',
  /** {n} = estimated minutes. */
  readingTime: '{n} min read',
  /** Navigation between the topics on the blog page. */
  topicsLabel: 'Browse by topic',
  topics: {
    edit: 'Edit, sign and forms',
    convert: 'Convert PDF files',
    organize: 'Organize and compress',
    scan: 'Scans and OCR',
    security: 'Security and privacy',
    ai: 'AI tools',
    guides: 'Tips and troubleshooting',
  },
  /** Box after an article, linking to its tool. {tool} = localized tool name. */
  ctaTitle: 'Ready to try it?',
  ctaButton: 'Open {tool}',
  /** Short link under the article's introduction. */
  ctaInline: 'Open {tool} now',
  related: 'Related guides',
};

export default blog;
