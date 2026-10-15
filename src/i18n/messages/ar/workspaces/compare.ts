import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compare.ts). Missing or '' keys fall back to English. */
const compare: DeepPartial<WorkspaceMessages['compare']> = {
  files: {
    // Original and revised PDFs
    title: 'ملفا PDF الأصلي والمعدَّل',
    // Add PDFs to compare
    add: 'أضف ملفات PDF للمقارنة',
    // Original
    original: 'الأصلي',
    // Revised
    revised: 'المعدَّل',
  },
  settings: {
    // Comparison settings
    title: 'إعدادات المقارنة',
    // Ignore whitespace differences
    ignoreWhitespace: 'تجاهل فروق المسافات البيضاء',
    // Text comparison by page number. Images, typography and page movement are not compared. Scans need OCR first.
    note: 'مقارنة النص حسب رقم الصفحة. لا تتم مقارنة الصور والخطوط وانتقال الصفحات. تحتاج الملفات الممسوحة ضوئيًا إلى OCR أولًا.',
    // Compare PDFs
    run: 'مقارنة ملفات PDF',
  },
  steps: {
    // Reading document {doc}: {done} / {total} pages
    reading: 'جارٍ قراءة المستند {doc}: {done} / {total} صفحة',
    // Comparing page {page}…
    comparing: 'جارٍ مقارنة الصفحة {page}…',
    // A document has no selectable text. Run OCR PDF on scanned documents first.
    noText:
      'لا يحتوي أحد المستندات على نص قابل للتحديد. شغّل «OCR لملف PDF» على المستندات الممسوحة ضوئيًا أولًا.',
    // Compare supports up to three million text characters per document. Split larger documents first.
    tooLong: 'تدعم المقارنة ما يصل إلى ثلاثة ملايين حرف نصي لكل مستند. قسّم المستندات الأكبر أولًا.',
  },
  results: {
    title: {
      // zero: {count} pages with text changes
      zero: '{count} صفحة بها تغييرات نصية',
      // one: {count} page with text changes
      one: 'صفحة واحدة بها تغييرات نصية',
      // two: {count} pages with text changes
      two: 'صفحتان بهما تغييرات نصية',
      // few: {count} pages with text changes
      few: '{count} صفحات بها تغييرات نصية',
      // many: {count} pages with text changes
      many: '{count} صفحة بها تغييرات نصية',
      // other: {count} pages with text changes
      other: '{count} صفحة بها تغييرات نصية',
    },
    // Comparison page
    pageLabel: 'صفحة المقارنة',
    // Page {page} — changed
    changed: 'الصفحة {page} — معدَّلة',
    // Page {page} — unchanged
    unchanged: 'الصفحة {page} — دون تغيير',
    // Download change report
    download: 'تنزيل تقرير التغييرات',
    // comparison
    reportName: 'مقارنة',
    // This page has a large changed section; that section is shown as a complete replacement.
    coarse: 'تحتوي هذه الصفحة على قسم كبير تغيّر؛ يُعرض هذا القسم بصفته استبدالًا كاملًا.',
    // Original text
    originalText: 'النص الأصلي',
    // Revised text
    revisedText: 'النص المعدَّل',
  },
};

export default compare;
