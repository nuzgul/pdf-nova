import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: 'تحويل {pages} إلى Word',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: 'لا يُرفع أي شيء. الأفضل للمستندات النصية.',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote:
      'يرفع ملف PDF إلى خادم التحويل لدينا للحصول على الجداول والأعمدة والتخطيط الدقيق. يتم تحويل المستند بأكمله.',
    // e.g. 1-{last}, {end}
    example: 'مثل 1-{last}, {end}',
    // Include images
    images: 'تضمين الصور',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: 'تُنسخ الصور المضمّنة في PDF إلى المستند بترتيب القراءة.',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: 'على هذا الجهاز، يُعاد بناء النص كفقرات وعناوين وقوائم ونص غامق/مائل قابلة للتحرير. لا يتم إعادة إنتاج الجداول وألوان النصوص والتخطيطات متعددة الأعمدة والمواضع الدقيقة. تحتاج الصفحات الممسوحة ضوئيًا إلى {ocr} أولًا.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText:
      'لم يُعثر على نص قابل للتحديد — تبدو هذه الصفحات ممسوحة ضوئيًا. شغّل «OCR لملف PDF» أولًا، ثم حوّل النتيجة إلى Word.',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid: 'تعذّر التحقق من ملف Word، لذلك لم يُحفظ. يُرجى المحاولة مرة أخرى.',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: 'جارٍ إعادة بناء الصفحة {page} من {total}…',
    // Checking the Word file…
    checking: 'جارٍ فحص ملف Word…',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '{pages} • {paragraphs}',
    // {pages} • {paragraphs} • {images}
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: {
      // zero: {count} paragraphs
      zero: '{count} فقرة',
      // one: {count} paragraph
      one: 'فقرة واحدة',
      // two: {count} paragraphs
      two: 'فقرتان',
      // few: {count} paragraphs
      few: '{count} فقرات',
      // many: {count} paragraphs
      many: '{count} فقرة',
      // other: {count} paragraphs
      other: '{count} فقرة',
    },
    images: {
      // zero: {count} images
      zero: '{count} صورة',
      // one: {count} image
      one: 'صورة واحدة',
      // two: {count} images
      two: 'صورتان',
      // few: {count} images
      few: '{count} صور',
      // many: {count} images
      many: '{count} صورة',
      // other: {count} images
      other: '{count} صورة',
    },
    scanned: {
      // zero: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      zero: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: 'لا تحتوي الصفحة {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // two: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      two: 'لا تحتوي الصفحتان {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلهما قابلتين للتحرير.',
      // few: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      few: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // many: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      many: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
    },
    scannedPictures: {
      // zero: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      zero: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد (نُسخت صورها فقط). شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: 'لا تحتوي الصفحة {pages} على نص قابل للتحديد (نُسخت صورتها فقط). شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // two: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      two: 'لا تحتوي الصفحتان {pages} على نص قابل للتحديد (نُسخت صورتاهما فقط). شغّل {ocr} أولًا لجعلهما قابلتين للتحرير.',
      // few: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      few: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد (نُسخت صورها فقط). شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // many: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      many: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد (نُسخت صورها فقط). شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other:
        'لا تحتوي الصفحات {pages} على نص قابل للتحديد (نُسخت صورها فقط). شغّل {ocr} أولًا لجعلها قابلة للتحرير.',
    },
  },
  source: {
    // Source
    title: 'المصدر',
    // Preview of page {page}
    alt: 'معاينة الصفحة {page}',
  },
  outline: {
    // Document structure
    title: 'بنية المستند',
    // Rebuilt document structure
    list: 'بنية المستند المُعاد بناؤه',
    // H1
    heading1: 'H1',
    // H2
    heading2: 'H2',
    // ¶
    paragraph: '¶',
    // •
    bullet: '•',
    // IMG
    imageTag: 'IMG',
    // Image
    image: 'صورة',
    // … and {count} more
    more: '… و{count} أخرى',
    // Converted by the server; open the DOCX to review it.
    server: 'حوّله الخادم؛ افتح ملف DOCX لمراجعته.',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty: 'بعد التحويل، تُعرض هنا العناوين والفقرات وعناصر القوائم والصور الموجودة في ملف PDF.',
  },
};

export default pdfToWord;
