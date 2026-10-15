import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/common.ts). Missing or '' keys fall back to English. */
const common: DeepPartial<Messages['common']> = {
  // Free online PDF tools that run in your browser
  shortDescription: 'Kostenlose Online-PDF-Tools, die in Ihrem Browser laufen',
  // Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.
  description:
    'PDFs bearbeiten, konvertieren, zusammenfügen, teilen, komprimieren, signieren, ordnen. Kernwerkzeuge laufen komplett im Browser, Dateien bleiben auf dem Gerät.',
  // Skip to content
  skipToContent: 'Zum Inhalt springen',
  // {brand} home
  homeLink: '{brand} Startseite',
  // Home
  breadcrumbHome: 'Startseite',
  // Tools
  breadcrumbTools: 'Werkzeuge',
  // All Tools
  breadcrumbAllTools: 'Alle Werkzeuge',
  // Pricing
  breadcrumbPricing: 'Preise',
  // Privacy
  // FREE
  badgeFree: 'KOSTENLOS',
  // PRO
  badgePro: 'PRO',
  // Soon
  badgeSoon: 'Bald',
  notFound: {
    // Page not found
    title: 'Seite nicht gefunden',
    // We couldn’t find that page
    heading: 'Wir konnten diese Seite nicht finden',
    // The link may be broken or the page may have moved. Try one of our most popular tools instead.
    body: 'Der Link ist möglicherweise defekt oder die Seite wurde verschoben. Probieren Sie stattdessen eines unserer beliebtesten Werkzeuge aus.',
    // Browse all tools
    browseAll: 'Alle Werkzeuge ansehen',
  },
};

export default common;
