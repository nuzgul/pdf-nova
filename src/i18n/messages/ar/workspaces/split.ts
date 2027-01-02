import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: 'الصفحات المحددة',
    // {selected} of {total}
    selectedOfTotal: '{selected} من {total}',
    // Output files
    outputFiles: 'ملفات المخرجات',
    // Reset selection
    resetSelection: 'إعادة تعيين التحديد',
  },
  strategy: {
    // Pages to Extract
    titleExtract: 'الصفحات المراد استخراجها',
    // Split Strategy
    titleSplit: 'استراتيجية التقسيم',
    // Split mode
    modeLabel: 'وضع التقسيم',
    // Ranges
    modeRanges: 'النطاقات',
    // Every N
    modeEvery: 'كل N',
    // Burst
    modeBurst: 'كل صفحة',
    // Odd / Even
    modeOddEven: 'فردي / زوجي',
    // Pages
    pages: 'الصفحات',
    // Ranges (one file per range)
    ranges: 'النطاقات (ملف لكل نطاق)',
    // e.g. 1-3, 5, 8-{last}
    placeholder: 'مثل 1-3, 5, 8-{last}',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: 'مثل 1-3, 5, 8-10',
    // Selected pages are saved into one new PDF.
    hintExtract: 'تُحفظ الصفحات المحددة في ملف PDF جديد واحد.',
    // Separate ranges with commas.
    hintSplit: 'افصل بين النطاقات بفواصل (,).',
    // {documents} • {pages}.
    summary: '{documents} • {pages}.',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: {
      // zero: {count} output documents
      zero: '{count} مستند ناتج',
      // one: {count} output document
      one: 'مستند ناتج واحد',
      // two: {count} output documents
      two: 'مستندان ناتجان',
      // few: {count} output documents
      few: '{count} مستندات ناتجة',
      // many: {count} output documents
      many: '{count} مستندًا ناتجًا',
      // other: {count} output documents
      other: '{count} مستند ناتج',
    },
    pagesSelected: {
      // zero: {count} pages selected
      zero: '{count} صفحة محددة',
      // one: {count} page selected
      one: 'صفحة واحدة محددة',
      // two: {count} pages selected
      two: 'صفحتان محددتان',
      // few: {count} pages selected
      few: '{count} صفحات محددة',
      // many: {count} pages selected
      many: '{count} صفحة محددة',
      // other: {count} pages selected
      other: '{count} صفحة محددة',
    },
    leftOut: {
      // zero: {count} left out
      zero: '{count} مستبعدة',
      // one: {count} left out
      one: 'واحدة مستبعدة',
      // two: {count} left out
      two: 'اثنتان مستبعدتان',
      // few: {count} left out
      few: '{count} مستبعدة',
      // many: {count} left out
      many: '{count} مستبعدة',
      // other: {count} left out
      other: '{count} مستبعدة',
    },
    // Quick presets
    presets: 'إعدادات سريعة مسبقة',
    // All pages
    presetAll: 'جميع الصفحات',
    // Odd pages
    presetOdd: 'الصفحات الفردية',
    // Even pages
    presetEven: 'الصفحات الزوجية',
    // First page
    presetFirst: 'الصفحة الأولى',
    // Last page
    presetLast: 'الصفحة الأخيرة',
    // Pages per file
    pagesPerFile: 'عدد الصفحات في كل ملف',
    createsFiles: {
      // zero: Creates {count} files.
      zero: 'ينشئ {count} ملف.',
      // one: Creates {count} file.
      one: 'ينشئ ملفًا واحدًا.',
      // two: Creates {count} files.
      two: 'ينشئ ملفين.',
      // few: Creates {count} files.
      few: 'ينشئ {count} ملفات.',
      // many: Creates {count} files.
      many: 'ينشئ {count} ملفًا.',
      // other: Creates {count} files.
      other: 'ينشئ {count} ملف.',
    },
    // Every page becomes its own PDF.
    burst: 'تصبح كل صفحة ملف PDF مستقلًا.',
    // Every page becomes its own PDF — {files}.
    burstCount: 'تصبح كل صفحة ملف PDF مستقلًا — {files}.',
    burstFiles: {
      // zero: {count} files
      zero: '{count} ملف',
      // one: {count} file
      one: 'ملف واحد',
      // two: {count} files
      two: 'ملفان',
      // few: {count} files
      few: '{count} ملفات',
      // many: {count} files
      many: '{count} ملفًا',
      // other: {count} files
      other: '{count} ملف',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven:
      'ينشئ ملفين بصيغة PDF: أحدهما للصفحات الفردية والآخر للصفحات الزوجية — مفيد لتصحيح المسح الضوئي على الوجهين.',
    // File naming
    naming: 'تسمية الملفات',
    // Tokens: {tokens} — e.g. {example}
    namingHint: 'الرموز: {tokens} — مثل {example}',
    // {name}_part_{n}
    patternSplit: '{name}_جزء_{n}',
    // {name}_pages_{pages}
    patternExtract: '{name}_صفحات_{pages}',
    // document
    defaultName: 'مستند',
    // split
    suffixZip: 'مقسم',
    // Lossless extraction
    lossless: 'استخراج دون فقد',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint: 'تُنسخ الصفحات كما هي — تُحفظ الخطوط والصور وملفات تعريف الألوان.',
  },
  inspector: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Page Layout Inspector
    title: 'فاحص تخطيط الصفحات',
    // Click pages to include or exclude them.
    hintEditable: 'انقر على الصفحات لتضمينها أو استبعادها.',
    // Preview of the files that will be created.
    hintPreview: 'معاينة للملفات التي سيتم إنشاؤها.',
    // Select all
    selectAll: 'تحديد الكل',
    // Invert
    invert: 'عكس التحديد',
    // Part {n} ({pages})
    partRange: 'الجزء {n} ({pages})',
    // Part {n}
    part: 'الجزء {n}',
    moreParts: {
      // zero: +{count} more
      zero: '+{count} جزء إضافي',
      // one: +{count} more
      one: '+جزء إضافي واحد',
      // two: +{count} more
      two: '+جزءان إضافيان',
      // few: +{count} more
      few: '+{count} أجزاء إضافية',
      // many: +{count} more
      many: '+{count} جزءًا إضافيًا',
      // other: +{count} more
      other: '+{count} جزء إضافي',
    },
  },
  manifest: {
    // Output
    titleExtract: 'المخرجات',
    // Extraction Manifest
    titleSplit: 'بيان الاستخراج',
    // Ready
    ready: 'جاهز',
    // Choose pages to see the files that will be created.
    emptyWithFile: 'اختر الصفحات لعرض الملفات التي سيتم إنشاؤها.',
    // Open a PDF to plan your split.
    emptyNoFile: 'افتح ملف PDF لتخطيط التقسيم.',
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
    // {pages} ({list})
    pagesList: '{pages} ({list})',
    moreFiles: {
      // zero: …and {count} more files
      zero: '…و{count} ملف إضافي',
      // one: …and {count} more file
      one: '…وملف إضافي واحد',
      // two: …and {count} more files
      two: '…وملفان إضافيان',
      // few: …and {count} more files
      few: '…و{count} ملفات إضافية',
      // many: …and {count} more files
      many: '…و{count} ملفًا إضافيًا',
      // other: …and {count} more files
      other: '…و{count} ملف إضافي',
    },
    // Split complete — ZIP downloaded
    resultZip: 'اكتمل التقسيم — تم تنزيل ملف ZIP',
    // Your PDF is ready
    resultPdf: 'ملف PDF جاهز',
    runZip: {
      // zero: Split & Download ZIP ({count} PDFs)
      zero: 'تقسيم وتنزيل ZIP ({count} ملف PDF)',
      // one: Split & Download ZIP ({count} PDF)
      one: 'تقسيم وتنزيل ZIP (ملف PDF واحد)',
      // two: Split & Download ZIP ({count} PDFs)
      two: 'تقسيم وتنزيل ZIP (ملفا PDF)',
      // few: Split & Download ZIP ({count} PDFs)
      few: 'تقسيم وتنزيل ZIP ({count} ملفات PDF)',
      // many: Split & Download ZIP ({count} PDFs)
      many: 'تقسيم وتنزيل ZIP ({count} ملف PDF)',
      // other: Split & Download ZIP ({count} PDFs)
      other: 'تقسيم وتنزيل ZIP ({count} ملف PDF)',
    },
    // Extract & Download PDF
    runExtract: 'استخراج وتنزيل PDF',
    // Split & Download PDF
    runSplit: 'تقسيم وتنزيل PDF',
  },
  steps: {
    // Select at least one page.
    noPages: 'حدّد صفحة واحدة على الأقل.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Extracting pages…
    extracting: 'جارٍ استخراج الصفحات…',
    creating: {
      // zero: Creating {count} documents…
      zero: 'جارٍ إنشاء {count} مستند…',
      // one: Creating {count} document…
      one: 'جارٍ إنشاء مستند واحد…',
      // two: Creating {count} documents…
      two: 'جارٍ إنشاء مستندين…',
      // few: Creating {count} documents…
      few: 'جارٍ إنشاء {count} مستندات…',
      // many: Creating {count} documents…
      many: 'جارٍ إنشاء {count} مستندًا…',
      // other: Creating {count} documents…
      other: 'جارٍ إنشاء {count} مستند…',
    },
    // Packing ZIP…
    packing: 'جارٍ تجميع ملف ZIP…',
    zipDetail: {
      // zero: {count} PDFs
      zero: '{count} ملف PDF',
      // one: {count} PDF
      one: 'ملف PDF واحد',
      // two: {count} PDFs
      two: 'ملفا PDF',
      // few: {count} PDFs
      few: '{count} ملفات PDF',
      // many: {count} PDFs
      many: '{count} ملف PDF',
      // other: {count} PDFs
      other: '{count} ملف PDF',
    },
  },
};

export default split;
