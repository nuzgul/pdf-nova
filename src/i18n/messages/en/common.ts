/**
 * Site-wide strings. English is the source for every locale: translators copy this file's keys to
 * ../<locale>/common.ts. `{name}` placeholders are filled in by the code and must be kept as is.
 * Keep the product name "PDF NOVA" untranslated everywhere.
 */
const common = {
  /** Brand tagline: default <title> suffix ("PDF NOVA — …") and generic page description. */
  shortDescription: 'Free online PDF tools that run in your browser',
  /** Default meta description and the WebSite structured-data description. */
  description:
    'Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.',
  /** Keyboard "skip link" at the top of every page. */
  skipToContent: 'Skip to content',
  /** aria-label of the logo link. {brand} = PDF NOVA. */
  homeLink: '{brand} home',
  /** Breadcrumb and structured-data crumbs. */
  breadcrumbHome: 'Home',
  breadcrumbTools: 'Tools',
  breadcrumbAllTools: 'All Tools',
  breadcrumbPricing: 'Pricing',
  breadcrumbPrivacy: 'Privacy',
  /** Small uppercase plan badges on tool cards. */
  badgeFree: 'FREE',
  badgePro: 'PRO',
  /** Tool card badge for tools that are not usable yet. */
  badgeSoon: 'Soon',
  notFound: {
    /** <title> of the 404 page. */
    title: 'Page not found',
    heading: 'We couldn’t find that page',
    body: 'The link may be broken or the page may have moved. Try one of our most popular tools instead.',
    browseAll: 'Browse all tools',
  },
};

export default common;
