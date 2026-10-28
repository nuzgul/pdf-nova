import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: 'وحدة القياس',
    // Unit
    unitLabel: 'الوحدة',
    // mm
    unitMm: 'mm',
    // in
    unitIn: 'in',
    // pt
    unitPt: 'pt',
    // Presets
    presets: 'إعدادات مسبقة',
    // Auto-detect content
    autoDetect: 'اكتشاف المحتوى تلقائيًا',
    // Detecting…
    detecting: 'جارٍ الاكتشاف…',
    // Trim {mm} mm from every edge
    trim: 'قصّ {mm} mm من كل حافة',
    // No content found on this page to crop around.
    nothingFound: 'لم يُعثر على محتوى في هذه الصفحة لاقتصاصها حوله.',
    // Margins
    heading: 'الهوامش',
    // Linked
    linked: 'مرتبطة',
    // Independent
    independent: 'مستقلة',
    // Top
    top: 'الأعلى',
    // Bottom
    bottom: 'الأسفل',
    // Left
    left: 'اليسار',
    // Right
    right: 'اليمين',
  },
  preview: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Reset bounds
    reset: 'إعادة تعيين الحدود',
  },
  scope: {
    // Application scope
    title: 'نطاق التطبيق',
    pages: {
      // zero: {count} pages
      zero: '{count} صفحة',
      // one: {count} page
      one: 'صفحة واحدة',
      // two: {count} pages
      two: 'صفحتان',
      // few: {count} pages
      few: '{count} صفحات',
      // many: {count} pages
      many: '{count} صفحة',
      // other: {count} pages
      other: '{count} صفحة',
    },
    // Pages to crop
    label: 'الصفحات المراد اقتصاصها',
    // Current page only (page {page})
    current: 'الصفحة الحالية فقط (الصفحة {page})',
    // All pages
    all: 'جميع الصفحات',
    // All pages ({count})
    allCount: 'جميع الصفحات ({count})',
    // Odd pages only
    odd: 'الصفحات الفردية فقط',
    // Even pages only
    even: 'الصفحات الزوجية فقط',
    // Custom range
    custom: 'نطاق مخصص',
    // Pages
    pagesField: 'الصفحات',
    // e.g. 1-8, 12
    placeholder: 'مثل 1-8, 12',
    // Sets the PDF crop box — lossless and reversible
    lossless: 'يحدد مربع الاقتصاص في PDF — دون فقد وقابل للتراجع',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: 'لا يُحذف المحتوى المخفي (استخدم تنقيح ملف PDF لذلك)',
    // Apply Crop & Download
    run: 'تطبيق الاقتصاص والتنزيل',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: 'اختر صفحة واحدة على الأقل للاقتصاص.',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin: 'حدّد هامش الاقتصاص أولًا — اسحب حواف المربع أو أدخل القيم.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    cropping: {
      // zero: Cropping {count} pages…
      zero: 'جارٍ اقتصاص {count} صفحة…',
      // one: Cropping {count} page…
      one: 'جارٍ اقتصاص صفحة واحدة…',
      // two: Cropping {count} pages…
      two: 'جارٍ اقتصاص صفحتين…',
      // few: Cropping {count} pages…
      few: 'جارٍ اقتصاص {count} صفحات…',
      // many: Cropping {count} pages…
      many: 'جارٍ اقتصاص {count} صفحة…',
      // other: Cropping {count} pages…
      other: 'جارٍ اقتصاص {count} صفحة…',
    },
    // cropped
    suffixCropped: 'مقتص',
  },
};

export default crop;
