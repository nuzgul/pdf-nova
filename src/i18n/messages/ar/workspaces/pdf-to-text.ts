import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-text.ts). Missing or '' keys fall back to English. */
const pdfToText: DeepPartial<WorkspaceMessages['pdf-to-text']> = {
  format: {
    // Output format
    title: 'صيغة المخرجات',
    // Format
    label: 'الصيغة',
    // Plain text
    plain: 'نص عادي',
    // Markdown
    markdown: 'Markdown',
    // Mark page breaks
    pageBreaks: 'تمييز فواصل الصفحات',
    // Adds a separator before each page.
    pageBreaksHint: 'يضيف فاصلًا قبل كل صفحة.',
    // Headings are detected from larger font sizes; bullets are converted to lists.
    markdownHint: 'تُكتشف العناوين من أحجام الخطوط الأكبر؛ وتتحول النقاط إلى قوائم.',
  },
  // The text could not be extracted from this PDF.
  failed: 'تعذّر استخراج النص من ملف PDF هذا.',
  // This PDF looks like a scan — its pages are images. Use OCR PDF to recognise the text first.
  noText: 'يبدو أن ملف PDF هذا مسح ضوئي — صفحاته عبارة عن صور. استخدم «OCR لملف PDF» للتعرّف على النص أولًا.',
  result: {
    // Extracted text
    title: 'النص المستخرج',
    // {pages} • {words}
    summary: '{pages} • {words}',
    words: {
      // zero: {count} words
      zero: '{count} كلمة',
      // one: {count} word
      one: 'كلمة واحدة',
      // two: {count} words
      two: 'كلمتان',
      // few: {count} words
      few: '{count} كلمات',
      // many: {count} words
      many: '{count} كلمة',
      // other: {count} words
      other: '{count} كلمة',
    },
    // Copy text
    copy: 'نسخ النص',
    // Copied
    copied: 'تم النسخ',
    // Download .{ext}
    download: 'تنزيل .{ext}',
  },
};

export default pdfToText;
