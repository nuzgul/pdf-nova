import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: 'تحويل {pages} إلى Excel',
  settings: {
    // Workbook layout
    layout: 'تخطيط المصنَّف',
    // Sheet per page
    perPage: 'ورقة لكل صفحة',
    // One sheet
    single: 'ورقة واحدة',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: 'يتم تحديد الأعمدة من محاذاة النص، وتتحول أرقام مثل 1,250.00 أو (300) أو 12% إلى أرقام حقيقية. لا يتم نسخ الخلايا المدمجة والحدود والألوان. تحتاج الصفحات الممسوحة ضوئيًا إلى {ocr} أولًا.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText:
      'لم يُعثر على نص قابل للتحديد — تبدو هذه الصفحات ممسوحة ضوئيًا. شغّل «OCR لملف PDF» أولًا، ثم حوّل النتيجة إلى Excel.',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: 'تعذّر التحقق من جدول البيانات، لذلك لم يُحفظ.',
  },
  result: {
    // {sheets} • {rows}
    detail: '{sheets} • {rows}',
    sheets: {
      // zero: {count} sheets
      zero: '{count} ورقة',
      // one: {count} sheet
      one: 'ورقة واحدة',
      // two: {count} sheets
      two: 'ورقتان',
      // few: {count} sheets
      few: '{count} أوراق',
      // many: {count} sheets
      many: '{count} ورقة',
      // other: {count} sheets
      other: '{count} ورقة',
    },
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
    emptyPages: {
      // zero: Pages {pages} had no selectable text. Run {ocr} first to include them.
      zero: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينها.',
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: 'لا تحتوي الصفحة {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينها.',
      // two: Pages {pages} had no selectable text. Run {ocr} first to include them.
      two: 'لا تحتوي الصفحتان {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينهما.',
      // few: Pages {pages} had no selectable text. Run {ocr} first to include them.
      few: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينها.',
      // many: Pages {pages} had no selectable text. Run {ocr} first to include them.
      many: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينها.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other: 'لا تحتوي الصفحات {pages} على نص قابل للتحديد. شغّل {ocr} أولًا لتضمينها.',
    },
  },
  preview: {
    // Spreadsheet preview
    title: 'معاينة جدول البيانات',
    split: {
      // zero: {count} table rows split into columns
      zero: 'تم تقسيم {count} صف من الجدول إلى أعمدة',
      // one: {count} table row split into columns
      one: 'تم تقسيم صف واحد من الجدول إلى أعمدة',
      // two: {count} table rows split into columns
      two: 'تم تقسيم صفين من الجدول إلى أعمدة',
      // few: {count} table rows split into columns
      few: 'تم تقسيم {count} صفوف من الجدول إلى أعمدة',
      // many: {count} table rows split into columns
      many: 'تم تقسيم {count} صفًا من الجدول إلى أعمدة',
      // other: {count} table rows split into columns
      other: 'تم تقسيم {count} صف من الجدول إلى أعمدة',
    },
    // First sheet preview
    table: 'معاينة الورقة الأولى',
    // Converted by the server; open the workbook to review it.
    server: 'حوّله الخادم؛ افتح المصنَّف لمراجعته.',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty: 'بعد التحويل، تُعرض هنا الصفوف الأولى من المصنَّف لتتحقق من الأعمدة.',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: 'جارٍ قراءة الجداول في الصفحة {page} من {total}…',
  },
};

export default pdfToExcel;
