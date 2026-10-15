import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: 'إعدادات CSV',
    // One CSV file per
    mode: 'ملف CSV واحد لكل',
    // Table
    table: 'جدول',
    // Page
    page: 'صفحة',
    // Only the detected tables are exported; text around them is left out.
    tableHint: 'تُصدَّر الجداول المكتشفة فقط؛ ويُستبعد النص المحيط بها.',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint: 'يُصدَّر كل سطر في الصفحة، فتكون الجداول في أعمدة وبقية النص في العمود الأول.',
    // Delimiter
    delimiter: 'الفاصل',
    // Comma ( , )
    comma: 'فاصلة ( , )',
    // Semicolon ( ; )
    semicolon: 'فاصلة منقوطة ( ; )',
    // UTF-8 byte order mark
    bom: 'علامة ترتيب البايت UTF-8',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint:
      'تتيح لـ Excel عرض الأحرف ذات العلامات الإضافية والأحرف غير اللاتينية بشكل صحيح. أوقفها مع الأدوات التي لا تتقبّلها.',
    // Write numbers as plain numbers
    numbers: 'كتابة الأرقام كأرقام عادية',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint:
      'يصبح 1,250.00 هو 1250، ويصبح (84.20) هو -84.2، ويصبح $1,200 هو 1200 في صفوف الجداول. أوقف الخيار للإبقاء على النص كما هو مطبوع.',
    // Decimal mark
    decimal: 'العلامة العشرية',
    // Point ( 1250.5 )
    decimalPoint: 'نقطة ( 1250.5 )',
    // Comma ( 1250,5 )
    decimalComma: 'فاصلة ( 1250,5 )',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: "يتم تحديد الأعمدة من محاذاة النص. الخلايا التي تبدأ بـ = أو + أو - أو @ وليست أرقامًا تُسبق بعلامة اقتباس مفردة (') حتى لا تنفّذها جداول البيانات كصيغ. تحتاج الصفحات الممسوحة ضوئيًا إلى {ocr} أولًا.",
  },
  // The tables could not be read from this PDF.
  failed: 'تعذّرت قراءة الجداول من ملف PDF هذا.',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText:
    'يبدو أن ملف PDF هذا مسح ضوئي أو صورة — صفحاته عبارة عن صور. شغّل «OCR لملف PDF» أولًا حتى يمكن قراءة الأرقام، ثم افتح النتيجة هنا.',
  emptyPages: {
    // zero: Pages {pages} had no selectable text. {ocr} to include them.
    zero: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. {ocr} لتضمينها.',
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: 'لا تحتوي الصفحة {pages} على نص قابل للتحديد. {ocr} لتضمينها.',
    // two: Pages {pages} had no selectable text. {ocr} to include them.
    two: 'لا تحتوي الصفحتان {pages} على نص قابل للتحديد. {ocr} لتضمينهما.',
    // few: Pages {pages} had no selectable text. {ocr} to include them.
    few: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. {ocr} لتضمينها.',
    // many: Pages {pages} had no selectable text. {ocr} to include them.
    many: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. {ocr} لتضمينها.',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. {ocr} لتضمينها.',
  },
  // Run OCR PDF
  emptyPagesOcr: 'شغّل OCR لملف PDF',
  noTables: {
    // No tables found
    title: 'لم يُعثر على جداول',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: 'لم يُكتشف أي سطر يحتوي على عمودين محاذيين أو أكثر. اختر «صفحة» لتصدير كل سطر من كل صفحة بدلًا من ذلك.',
    // One CSV per page
    action: 'ملف CSV لكل صفحة',
  },
  list: {
    // Tables found
    tables: 'الجداول المكتشفة',
    // Pages
    pages: 'الصفحات',
    // {chosen} of {total} selected
    selectedOf: 'تم تحديد {chosen} من {total}',
    // Page {page}, table {index}
    tableLabel: 'الصفحة {page}، الجدول {index}',
    // Page {page}
    pageLabel: 'الصفحة {page}',
    // {rows} × {columns}
    tableDetail: '{rows} × {columns}',
    rows: {
      // zero: {count} rows
      zero: '{count} صف',
      // one: {count} row
      one: 'صف واحد',
      // two: {count} rows
      two: 'صفان',
      // few: {count} rows
      few: '{count} صفوف',
      // many: {count} rows
      many: '{count} صفًا',
      // other: {count} rows
      other: '{count} صف',
    },
    columns: {
      // zero: {count} columns
      zero: '{count} عمود',
      // one: {count} column
      one: 'عمود واحد',
      // two: {count} columns
      two: 'عمودان',
      // few: {count} columns
      few: '{count} أعمدة',
      // many: {count} columns
      many: '{count} عمودًا',
      // other: {count} columns
      other: '{count} عمود',
    },
    lines: {
      // zero: {count} lines
      zero: '{count} سطر',
      // one: {count} line
      one: 'سطر واحد',
      // two: {count} lines
      two: 'سطران',
      // few: {count} lines
      few: '{count} أسطر',
      // many: {count} lines
      many: '{count} سطرًا',
      // other: {count} lines
      other: '{count} سطر',
    },
    // Include {label}
    include: 'تضمين {label}',
    // Download {name}
    download: 'تنزيل {name}',
    // Download {count} CSV files (ZIP)
    downloadMany: 'تنزيل {count} ملف CSV (ZIP)',
    // Download CSV
    downloadOne: 'تنزيل CSV',
  },
  preview: {
    // CSV preview
    title: 'معاينة CSV',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: 'عرض أول {shown} من {rows}؛ ويحتوي الملف على جميعها.',
  },
};

export default pdfToCsv;
