import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/common.ts). Missing or '' keys fall back to English. */
const common: DeepPartial<Messages['common']> = {
  // Free online PDF tools that run in your browser
  shortDescription: 'Strumenti PDF online gratuiti che funzionano nel tuo browser',
  // Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.
  description:
    'Modifica, converti, unisci, dividi, comprimi, firma e organizza i PDF online. Gli strumenti principali funzionano interamente nel tuo browser, quindi i tuoi file restano sul tuo dispositivo.',
  // Skip to content
  skipToContent: 'Vai al contenuto',
  // {brand} home
  homeLink: 'Home di {brand}',
  // Home
  breadcrumbHome: 'Home',
  // Tools
  breadcrumbTools: 'Strumenti',
  // All Tools
  breadcrumbAllTools: 'Tutti gli strumenti',
  // Pricing
  breadcrumbPricing: 'Prezzi',
  // Privacy
  // FREE
  badgeFree: 'GRATIS',
  // PRO
  badgePro: 'PRO',
  // Soon
  badgeSoon: 'In arrivo',
  notFound: {
    // Page not found
    title: 'Pagina non trovata',
    // We couldn’t find that page
    heading: 'Non siamo riusciti a trovare quella pagina',
    // The link may be broken or the page may have moved. Try one of our most popular tools instead.
    body: 'Il link potrebbe essere errato o la pagina potrebbe essere stata spostata. Prova invece uno dei nostri strumenti più popolari.',
    // Browse all tools
    browseAll: 'Sfoglia tutti gli strumenti',
  },
};

export default common;
