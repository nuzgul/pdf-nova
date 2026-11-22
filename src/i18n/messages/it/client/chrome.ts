import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/client/chrome.ts). Missing or '' keys fall back to English. */
const chrome: DeepPartial<Messages['client']['chrome']> = {
  // Language
  language: 'Lingua',
  // Language: {language}
  currentLanguage: 'Lingua: {language}',
  // Change language
  changeLanguage: 'Cambia lingua',
  // Open menu
  openMenu: 'Apri il menu',
  // Close menu
  closeMenu: 'Chiudi il menu',
  // Site navigation
  siteNavigation: 'Navigazione del sito',

  /** Error page (error.tsx). */

  errorHeading: 'Qualcosa è andato storto',

  errorBody: 'Questa pagina ha avuto un problema imprevisto. Riprova o torna alla pagina iniziale.',

  errorRetry: 'Riprova',

  errorHome: 'Vai alla pagina iniziale',
  // Mobile
  mobileNavigation: 'Mobile',
  // Advertisement
  advertisement: 'Pubblicità',
};

export default chrome;
