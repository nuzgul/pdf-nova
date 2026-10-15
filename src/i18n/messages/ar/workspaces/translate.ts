import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: 'اختيار ملف PDF',
  run: {
    translate: {
      // zero: Translate {count} pages into {language}
      zero: 'ترجمة {count} صفحة إلى {language}',
      // one: Translate {count} page into {language}
      one: 'ترجمة صفحة واحدة إلى {language}',
      // two: Translate {count} pages into {language}
      two: 'ترجمة صفحتين إلى {language}',
      // few: Translate {count} pages into {language}
      few: 'ترجمة {count} صفحات إلى {language}',
      // many: Translate {count} pages into {language}
      many: 'ترجمة {count} صفحة إلى {language}',
      // other: Translate {count} pages into {language}
      other: 'ترجمة {count} صفحة إلى {language}',
    },
    // Translate again
    again: 'ترجمة مرة أخرى',
    // Continue translating
    continue: 'متابعة الترجمة',
    progress: {
      // zero: Translated {done} of {count} pages…
      zero: 'تمت ترجمة {done} من {count} صفحة…',
      // one: Translated {done} of {count} page…
      one: 'تمت ترجمة {done} من صفحة واحدة…',
      // two: Translated {done} of {count} pages…
      two: 'تمت ترجمة {done} من صفحتين…',
      // few: Translated {done} of {count} pages…
      few: 'تمت ترجمة {done} من {count} صفحات…',
      // many: Translated {done} of {count} pages…
      many: 'تمت ترجمة {done} من {count} صفحة…',
      // other: Translated {done} of {count} pages…
      other: 'تمت ترجمة {done} من {count} صفحة…',
    },
  },
  settings: {
    // Translation settings
    title: 'إعدادات الترجمة',
    // Translate into
    into: 'الترجمة إلى',
    // Translate from
    from: 'الترجمة من',
    // Detect automatically
    auto: 'اكتشاف تلقائي',
    // Pages
    pages: 'الصفحات',
    // Pages to translate
    pagesToTranslate: 'الصفحات المراد ترجمتها',
    // All pages ({count})
    allPages: 'جميع الصفحات ({count})',
    // All pages
    allPagesNoCount: 'جميع الصفحات',
    // Custom range
    range: 'نطاق مخصص',
    // Page range
    rangeLabel: 'نطاق الصفحات',
    // e.g. 1-{end}
    rangeExample: 'مثل 1-{end}',
    // e.g. 1
    rangeExampleOne: 'مثل 1',
    // Pages {pages}
    rangeHint: 'الصفحات {pages}',
    // {pages} with text • {characters}
    withText: '{pages} تحتوي على نص • {characters}',
    pagesWithText: {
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
    characters: {
      // zero: {count} characters
      zero: '{count} حرف',
      // one: {count} character
      one: 'حرف واحد',
      // two: {count} characters
      two: 'حرفان',
      // few: {count} characters
      few: '{count} أحرف',
      // many: {count} characters
      many: '{count} حرفًا',
      // other: {count} characters
      other: '{count} حرف',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy:
      'يُقرأ النص في متصفحك. لا يُرسل إلى مزوّد الذكاء الاصطناعي لدينا (Anthropic) إلا ذلك النص — وليس الملف — لترجمته. تُحفظ العناوين والفقرات والقوائم؛ ولا يُعاد إنشاء تخطيط الصفحة والصور والجداول. قد تكون الترجمة الآلية خاطئة: اعرض المستندات المهمة على مترجم مؤهل لمراجعتها.',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial: '{message} تم الاحتفاظ بالصفحات المترجمة بالفعل — اختر «متابعة الترجمة» للإنهاء.',
    // The text of this PDF could not be read.
    unreadable: 'تعذّرت قراءة نص ملف PDF هذا.',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned:
      'لم يُعثر على نص قابل للتحديد — تبدو هذه الصفحات ممسوحة ضوئيًا. شغّل {ocr} أولًا، ثم ترجم النتيجة.',
    // OCR PDF
    scannedLink: 'OCR لملف PDF',
  },
  done: {
    // Translated into {language}
    into: 'تمت الترجمة إلى {language}',
    // Translated from {source} into {language}
    fromInto: 'تمت الترجمة من {source} إلى {language}',
    // Download Word
    downloadWord: 'تنزيل ملف Word',
    // Download text
    downloadText: 'تنزيل النص',
    // Copy
    copy: 'نسخ',
    // Copied
    copied: 'تم النسخ',
    // Translation ({language})
    docxTitle: 'الترجمة ({language})',
  },
  review: {
    // Side-by-side review
    title: 'مراجعة جنبًا إلى جنب',
    // Reading the text on this device… {percent}%
    reading: 'جارٍ قراءة النص على هذا الجهاز… {percent}%',
    // Nothing to show.
    nothing: 'لا يوجد ما يُعرض.',
    // Page {page}
    page: 'الصفحة {page}',
    // Original
    original: 'الأصل',
    // No text on this page.
    noText: 'لا يوجد نص في هذه الصفحة.',
    // Translating…
    translating: 'جارٍ الترجمة…',
    // The translation appears here.
    waiting: 'تظهر الترجمة هنا.',
  },
};

export default translate;
