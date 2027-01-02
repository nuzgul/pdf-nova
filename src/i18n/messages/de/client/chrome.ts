import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/client/chrome.ts). Missing or '' keys fall back to English. */
const chrome: DeepPartial<Messages['client']['chrome']> = {
  // Language
  language: 'Sprache',
  // Language: {language}
  currentLanguage: 'Sprache: {language}',
  // Change language
  changeLanguage: 'Sprache ändern',
  // Open menu
  openMenu: 'Menü öffnen',
  // Close menu
  closeMenu: 'Menü schließen',
  // Site navigation
  siteNavigation: 'Website-Navigation',

  /** Error page (error.tsx). */

  errorHeading: 'Etwas ist schiefgelaufen',

  errorBody:
    'Diese Seite hat ein unerwartetes Problem. Versuchen Sie es erneut oder gehen Sie zur Startseite.',

  errorRetry: 'Erneut versuchen',

  errorHome: 'Zur Startseite',
  // Mobile
  mobileNavigation: 'Mobil',
  // Advertisement
  advertisement: 'Anzeige',
};

export default chrome;
