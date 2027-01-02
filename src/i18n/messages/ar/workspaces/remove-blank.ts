import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/remove-blank.ts). Missing or '' keys fall back to English. */
const removeBlank: DeepPartial<WorkspaceMessages['remove-blank']> = {
  detection: {
    // Detection settings
    title: 'إعدادات الاكتشاف',
    // Pages whose ink coverage is at or below the threshold are marked as blank. Review before removing.
    intro: 'تُعلَّم الصفحات التي تكون نسبة الحبر فيها عند الحد أو دونه بأنها فارغة. راجعها قبل الإزالة.',
    // Ink coverage threshold
    threshold: 'حد تغطية الحبر',
    // Strict
    strict: 'صارم',
    // Permissive
    permissive: 'متساهل',
    // Ignore page edges
    ignoreEdges: 'تجاهل حواف الصفحة',
    // Skips scanner borders, hole punches and edge shadows.
    ignoreEdgesHint: 'يتخطى حدود الماسح الضوئي وثقوب التثقيب وظلال الحواف.',
    // Detection result
    resultTitle: 'نتيجة الاكتشاف',
    blank: {
      // zero: {count} blanks
      zero: '{count} صفحة فارغة',
      // one: {count} blank
      one: 'صفحة فارغة واحدة',
      // two: {count} blanks
      two: 'صفحتان فارغتان',
      // few: {count} blanks
      few: '{count} صفحات فارغة',
      // many: {count} blanks
      many: '{count} صفحة فارغة',
      // other: {count} blanks
      other: '{count} صفحة فارغة',
    },
    // Analysing pages… {done} of {total}
    analysing: 'جارٍ تحليل الصفحات… {done} من {total}',
    analysed: {
      // zero: {count} pages analysed on this device.
      zero: 'تم تحليل {count} صفحة على هذا الجهاز.',
      // one: {count} page analysed on this device.
      one: 'تم تحليل صفحة واحدة على هذا الجهاز.',
      // two: {count} pages analysed on this device.
      two: 'تم تحليل صفحتين على هذا الجهاز.',
      // few: {count} pages analysed on this device.
      few: 'تم تحليل {count} صفحات على هذا الجهاز.',
      // many: {count} pages analysed on this device.
      many: 'تم تحليل {count} صفحة على هذا الجهاز.',
      // other: {count} pages analysed on this device.
      other: 'تم تحليل {count} صفحة على هذا الجهاز.',
    },
  },
  triage: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Page triage
    title: 'فرز الصفحات',
    // Click a page to keep or remove it
    hint: 'انقر على صفحة للإبقاء عليها أو إزالتها',
    // Remove
    remove: 'إزالة',
    // Remove · {coverage}
    removeCoverage: 'إزالة · {coverage}',
    // {coverage} ink
    ink: 'حبر {coverage}',
  },
  summary: {
    // Summary
    title: 'الملخص',
    // Original
    original: 'الأصلي',
    // Cleaned
    cleaned: 'بعد التنظيف',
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
    // Pages to remove
    toRemove: 'الصفحات المراد إزالتها',
    run: {
      // zero: Remove {count} blank pages & Download
      zero: 'إزالة {count} صفحة فارغة والتنزيل',
      // one: Remove {count} blank page & Download
      one: 'إزالة صفحة فارغة واحدة والتنزيل',
      // two: Remove {count} blank pages & Download
      two: 'إزالة صفحتين فارغتين والتنزيل',
      // few: Remove {count} blank pages & Download
      few: 'إزالة {count} صفحات فارغة والتنزيل',
      // many: Remove {count} blank pages & Download
      many: 'إزالة {count} صفحة فارغة والتنزيل',
      // other: Remove {count} blank pages & Download
      other: 'إزالة {count} صفحة فارغة والتنزيل',
    },
    // Download removal log
    downloadLog: 'تنزيل سجل الإزالة',
  },
  steps: {
    // No pages are marked for removal.
    noneMarked: 'لم يتم تحديد أي صفحات للإزالة.',
    // Every page is marked blank — keep at least one page.
    allBlank: 'جميع الصفحات معلَّمة كفارغة — أبقِ صفحة واحدة على الأقل.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    removing: {
      // zero: Removing {count} pages…
      zero: 'جارٍ إزالة {count} صفحة…',
      // one: Removing {count} page…
      one: 'جارٍ إزالة صفحة واحدة…',
      // two: Removing {count} pages…
      two: 'جارٍ إزالة صفحتين…',
      // few: Removing {count} pages…
      few: 'جارٍ إزالة {count} صفحات…',
      // many: Removing {count} pages…
      many: 'جارٍ إزالة {count} صفحة…',
      // other: Removing {count} pages…
      other: 'جارٍ إزالة {count} صفحة…',
    },
    // cleaned
    suffixCleaned: 'منظف',
    // blank_pages_log
    suffixLog: 'سجل_الصفحات_الفارغة',
    // document
    defaultName: 'مستند',
  },
  log: {
    // Blank page removal log — {name}
    title: 'سجل إزالة الصفحات الفارغة — {name}',
    // Threshold: ink coverage <= {threshold}
    threshold: 'الحد: تغطية الحبر <= {threshold}',
    // Threshold: ink coverage <= {threshold} (page edges ignored)
    thresholdEdges: 'الحد: تغطية الحبر <= {threshold} (مع تجاهل حواف الصفحة)',
    // Page
    columnPage: 'الصفحة',
    // Ink coverage
    columnInk: 'تغطية الحبر',
    // Action
    columnAction: 'الإجراء',
    // n/a
    notAvailable: 'غير متاح',
    // REMOVED
    removed: 'أُزيلت',
    // kept
    kept: 'أُبقيت',
  },
};

export default removeBlank;
