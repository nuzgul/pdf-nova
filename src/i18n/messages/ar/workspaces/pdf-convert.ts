import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-convert.ts). Missing or '' keys fall back to English. */
const pdfConvert: DeepPartial<WorkspaceMessages['pdf-convert']> = {
  // Choose a PDF
  choosePdf: 'اختيار ملف PDF',
  // OCR PDF
  ocrPdf: 'OCR لملف PDF',
  // Go to OCR PDF
  goToOcr: 'الانتقال إلى OCR لملف PDF',
  // This PDF could not be opened.
  unreadable: 'تعذّر فتح ملف PDF هذا.',
  pageCount: {
    // zero: {count} pages
    zero: '{count} صفحة',
    // one: {count} page
    one: 'صفحة واحدة',
    // two: {count} pages
    two: 'صفحتين',
    // few: {count} pages
    few: '{count} صفحات',
    // many: {count} pages
    many: '{count} صفحة',
    // other: {count} pages
    other: '{count} صفحة',
  },
  // No text found
  noTextTitle: 'لم يُعثر على نص',
  // Conversion settings
  settingsTitle: 'إعدادات التحويل',
  steps: {
    // Opening PDF…
    opening: 'جارٍ فتح PDF…',
    // Reading page {done} of {total}…
    readingPage: 'جارٍ قراءة الصفحة {done} من {total}…',
    // Reading the PDF…
    readingPdf: 'جارٍ قراءة ملف PDF…',
    // Uploading and converting…
    uploading: 'جارٍ الرفع والتحويل…',
  },
  engine: {
    // Engine
    heading: 'المحرّك',
    // Conversion engine
    label: 'محرّك التحويل',
    // This device
    device: 'هذا الجهاز',
    // High fidelity
    cloud: 'عالي الدقة',
    // Converted on our server. The upload is deleted after conversion.
    convertedOnServer: 'تم التحويل على خادمنا. يُحذف الملف المرفوع بعد التحويل.',
  },
  pages: {
    // Pages
    heading: 'الصفحات',
    // Pages to convert
    convertLabel: 'الصفحات المراد تحويلها',
    // All pages
    all: 'جميع الصفحات',
    // All pages ({count})
    allCount: 'جميع الصفحات ({count})',
    // Custom range
    custom: 'نطاق مخصص',
    // Page range
    pageRange: 'نطاق الصفحات',
    // Pages {pages}
    selected: 'الصفحات {pages}',
    // e.g. 1-{last}
    example: 'مثل 1-{last}',
    // e.g. 1
    exampleOne: 'مثل 1',
  },
};

export default pdfConvert;
