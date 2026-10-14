import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** es: translate every '' — the English is in the comment above it (translator notes in ../en/client/chrome.ts). Missing or '' keys fall back to English. */
const chrome: DeepPartial<Messages['client']['chrome']> = {
  // Language
  language: '',
  // Language: {language}
  currentLanguage: '',
  // Change language
  changeLanguage: '',
  // Open menu
  openMenu: '',
  // Close menu
  closeMenu: '',
  // Site navigation
  siteNavigation: '',
  // Mobile
  mobileNavigation: '',
};

export default chrome;
