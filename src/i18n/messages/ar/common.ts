import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/common.ts). Missing or '' keys fall back to English. */
const common: DeepPartial<Messages['common']> = {
  // Free online PDF tools that run in your browser
  shortDescription: 'أدوات PDF مجانية عبر الإنترنت تعمل في متصفحك',
  // Edit, convert, merge, split, compress, sign and organize PDFs online. Core tools run entirely in your browser, so your files stay on your device.
  description:
    'حرّر ملفات PDF وحوّلها وادمجها وقسّمها واضغطها ووقّعها ونظّمها عبر الإنترنت. تعمل الأدوات الأساسية بالكامل داخل متصفحك، فتبقى ملفاتك على جهازك.',
  // Skip to content
  skipToContent: 'انتقل إلى المحتوى',
  // {brand} home
  homeLink: 'الصفحة الرئيسية لـ {brand}',
  // Home
  breadcrumbHome: 'الرئيسية',
  // Tools
  breadcrumbTools: 'الأدوات',
  // All Tools
  breadcrumbAllTools: 'جميع الأدوات',
  // Pricing
  breadcrumbPricing: 'الأسعار',
  // Privacy
  // FREE
  badgeFree: 'مجاني',
  // PRO
  badgePro: 'PRO',
  // Soon
  badgeSoon: 'قريبًا',
  notFound: {
    // Page not found
    title: 'الصفحة غير موجودة',
    // We couldn’t find that page
    heading: 'تعذّر العثور على هذه الصفحة',
    // The link may be broken or the page may have moved. Try one of our most popular tools instead.
    body: 'قد يكون الرابط معطّلًا أو تم نقل الصفحة. جرّب إحدى أشهر أدواتنا بدلًا من ذلك.',
    // Browse all tools
    browseAll: 'تصفّح جميع الأدوات',
  },
};

export default common;
