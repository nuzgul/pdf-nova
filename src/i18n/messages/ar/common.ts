import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/common.ts). Missing or '' keys fall back to English. */
const common: DeepPartial<Messages['common']> = {
  // Free online PDF tools that run in your browser
  shortDescription: '',
  // Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.
  description: '',
  // Skip to content
  skipToContent: '',
  // {brand} home
  homeLink: '',
  // Home
  breadcrumbHome: '',
  // Tools
  breadcrumbTools: '',
  // All Tools
  breadcrumbAllTools: '',
  // Pricing
  breadcrumbPricing: '',
  // Privacy
  breadcrumbPrivacy: '',
  // FREE
  badgeFree: '',
  // PRO
  badgePro: '',
  // Soon
  badgeSoon: '',
  notFound: {
    // Page not found
    title: '',
    // We couldn’t find that page
    heading: '',
    // The link may be broken or the page may have moved. Try one of our most popular tools instead.
    body: '',
    // Browse all tools
    browseAll: '',
  },
};

export default common;
