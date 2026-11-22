import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/client/chrome.ts). Missing or '' keys fall back to English. */
const chrome: DeepPartial<Messages['client']['chrome']> = {
  // Language
  language: 'اللغة',
  // Language: {language}
  currentLanguage: 'اللغة: {language}',
  // Change language
  changeLanguage: 'تغيير اللغة',
  // Open menu
  openMenu: 'فتح القائمة',
  // Close menu
  closeMenu: 'إغلاق القائمة',
  // Site navigation
  siteNavigation: 'التنقل في الموقع',

  /** Error page (error.tsx). */

  errorHeading: 'حدث خطأ ما',

  errorBody: 'واجهت هذه الصفحة مشكلة غير متوقعة. حاول مرة أخرى أو عد إلى الصفحة الرئيسية.',

  errorRetry: 'حاول مرة أخرى',

  errorHome: 'الانتقال إلى الصفحة الرئيسية',
  // Mobile
  mobileNavigation: 'الجوال',
  // Advertisement
  advertisement: 'إعلان',
};

export default chrome;
