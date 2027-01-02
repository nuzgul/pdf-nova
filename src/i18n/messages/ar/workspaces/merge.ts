import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: 'ملف المخرجات',
    files: {
      // zero: {count} Files
      zero: '{count} ملف',
      // one: {count} File
      one: 'ملف واحد',
      // two: {count} Files
      two: 'ملفان',
      // few: {count} Files
      few: '{count} ملفات',
      // many: {count} Files
      many: '{count} ملفًا',
      // other: {count} Files
      other: '{count} ملف',
    },
    pages: {
      // zero: {count} Pages
      zero: '{count} صفحة',
      // one: {count} Page
      one: 'صفحة واحدة',
      // two: {count} Pages
      two: 'صفحتان',
      // few: {count} Pages
      few: '{count} صفحات',
      // many: {count} Pages
      many: '{count} صفحة',
      // other: {count} Pages
      other: '{count} صفحة',
    },
    // {size} input
    input: 'حجم المدخلات: {size}',
  },
  sources: {
    // Source Files
    title: 'الملفات المصدر',
    items: {
      // zero: {count} items
      zero: '{count} عنصر',
      // one: {count} item
      one: 'عنصر واحد',
      // two: {count} items
      two: 'عنصران',
      // few: {count} items
      few: '{count} عناصر',
      // many: {count} items
      many: '{count} عنصرًا',
      // other: {count} items
      other: '{count} عنصر',
    },
    // Sort & Organize
    sortHeading: 'الفرز والتنظيم',
    // Sort alphabetically
    sortByName: 'الفرز أبجديًا',
    // Sort by date modified
    sortByDate: 'الفرز حسب تاريخ التعديل',
    // Reverse order
    reverse: 'عكس الترتيب',
    // Remove all files
    removeAll: 'إزالة جميع الملفات',
    // Files to merge, in order
    listLabel: 'الملفات المراد دمجها بالترتيب',
    skipped: {
      // zero: {count} files can’t be merged and will be skipped.
      zero: 'يتعذّر دمج {count} ملف وسيتم تخطّيه.',
      // one: {count} file can’t be merged and will be skipped.
      one: 'يتعذّر دمج ملف واحد وسيتم تخطّيه.',
      // two: {count} files can’t be merged and will be skipped.
      two: 'يتعذّر دمج ملفين وسيتم تخطّيهما.',
      // few: {count} files can’t be merged and will be skipped.
      few: 'يتعذّر دمج {count} ملفات وسيتم تخطّيها.',
      // many: {count} files can’t be merged and will be skipped.
      many: 'يتعذّر دمج {count} ملفًا وسيتم تخطّيها.',
      // other: {count} files can’t be merged and will be skipped.
      other: 'يتعذّر دمج {count} ملف وسيتم تخطّيها.',
    },
    // Unlock PDF
    unlockLink: 'فتح قفل ملف PDF',
    // Memory footprint
    memory: 'استهلاك الذاكرة',
    // {size} in this tab
    inThisTab: '{size} في علامة التبويب هذه',
  },
  empty: {
    // Choose PDF files
    choose: 'اختيار ملفات PDF',
    // Reading your files…
    reading: 'جارٍ قراءة ملفاتك…',
    // or drop them here — they stay on your device
    hint: 'أو أفلتها هنا — تبقى على جهازك',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: 'تدمج مستندات ممسوحة ضوئيًا؟ نظّفها أولًا عبر {removeBlank} أو صحّح اتجاه الصفحات الجانبية عبر {rotate}.',
  // Remove Blank Pages
  tipRemoveBlank: 'إزالة الصفحات الفارغة',
  // Rotate PDF
  tipRotate: 'تدوير ملف PDF',
  collation: {
    // Visual Collation & Page Flow
    title: 'الترتيب المرئي وتسلسل الصفحات',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro: 'معاينة ترتيب الدمج، وضبط نطاقات الصفحات، وتدوير الصفحات أو استبعادها.',
    // Merge mode
    mode: 'وضع الدمج',
    // Sequential
    sequential: 'متتابع',
    // Duplex Interleave
    duplex: 'تداخل الصفحات (دوبلكس)',
    // PRO
    pro: 'PRO',
    // Displaying {pages} across {documents}
    displaying: 'عرض {pages} من {documents}',
    pages: {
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
    documents: {
      // zero: {count} documents
      zero: '{count} مستند',
      // one: {count} document
      one: 'مستند واحد',
      // two: {count} documents
      two: 'مستندين',
      // few: {count} documents
      few: '{count} مستندات',
      // many: {count} documents
      many: '{count} مستندًا',
      // other: {count} documents
      other: '{count} مستند',
    },
    // Page {page} of {name}
    thumbnail: 'صفحة {page} من {name}',
    // Rotate page {page} of document {doc}
    rotate: 'تدوير الصفحة {page} من المستند {doc}',
    // Leave out page {page} of document {doc}
    leaveOut: 'استبعاد الصفحة {page} من المستند {doc}',
    // Page {page}
    outputPage: 'صفحة {page}',
    // Doc {doc} • P{page}
    source: 'مستند {doc} • ص {page}',
    // More pages in Doc {doc}
    morePages: 'صفحات أخرى في المستند {doc}',
    // Expand all
    expand: 'توسيع الكل',
    // Collapse
    collapse: 'طيّ',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: 'صفحة {end} ← صفحة {next} (مستند {doc} ← مستند {nextDoc})',
    // Document {doc}: {name}
    document: 'المستند {doc}: {name}',
    pageCount: {
      // zero: ({count} pages)
      zero: '({count} صفحة)',
      // one: ({count} page)
      one: '(صفحة واحدة)',
      // two: ({count} pages)
      two: '(صفحتان)',
      // few: ({count} pages)
      few: '({count} صفحات)',
      // many: ({count} pages)
      many: '({count} صفحة)',
      // other: ({count} pages)
      other: '({count} صفحة)',
    },
    // Range:
    range: 'النطاق:',
    // Reset document {doc}
    reset: 'إعادة تعيين المستند {doc}',
    // Reset range and rotation
    resetTitle: 'إعادة تعيين النطاق والتدوير',
    // All pages of this document are left out.
    allLeftOut: 'تم استبعاد جميع صفحات هذا المستند.',
  },
  settings: {
    // Assembly Settings
    title: 'إعدادات التجميع',
    // Local
    local: 'محلي',
    // Navigation
    navigation: 'التنقل',
    // Add bookmarks for each file
    bookmarks: 'إضافة إشارات مرجعية لكل ملف',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint: 'ينشئ إشارة مرجعية قابلة للنقر في بداية كل مستند مدموج، تحمل اسم الملف.',
    // Page normalization
    normalization: 'توحيد الصفحات',
    // Continuous page numbers
    pageNumbers: 'ترقيم متصل للصفحات',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: 'يضع الترقيم «X / {total}» في أسفل منتصف كل صفحة.',
    // Page {n} of {total}
    stamp: '{n} / {total}',
    // Page size
    pageSize: 'حجم الصفحة',
    // Keep original page sizes
    sizeOriginal: 'الإبقاء على أحجام الصفحات الأصلية',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: 'توحيد الحجم إلى A4 (210 × 297 mm)',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: 'توحيد الحجم إلى US Letter (8.5 × 11 in)',
    // Output
    output: 'المخرجات',
    // File name
    fileName: 'اسم الملف',
    // merged
    defaultName: 'مدموج',
    // Lossless page copy
    lossless: 'نسخ الصفحات دون فقد',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint: 'تُنسخ الصفحات كما هي تمامًا — يبقى النص قابلًا للتحديد وتحتفظ الصور بجودتها.',
    // Merge & Download PDF
    run: 'دمج وتنزيل PDF',
    // Merged PDF downloaded
    resultTitle: 'تم تنزيل ملف PDF المدموج',
    // Add PDF files to get started.
    addFiles: 'أضف ملفات PDF للبدء.',
    // Add another PDF to combine, or export this one with your settings.
    addAnother: 'أضف ملف PDF آخر للدمج، أو صدّر هذا الملف بإعداداتك.',
    // {pages} from {files} will be merged.
    willMerge: 'سيتم دمج {pages} من {files}.',
    pages: {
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
    files: {
      // zero: {count} files
      zero: '{count} ملف',
      // one: {count} file
      one: 'ملف واحد',
      // two: {count} files
      two: 'ملفين',
      // few: {count} files
      few: '{count} ملفات',
      // many: {count} files
      many: '{count} ملفًا',
      // other: {count} files
      other: '{count} ملف',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: 'أضف ملف PDF واحدًا على الأقل يحتوي على صفحات لدمجه.',
    // Reading files…
    reading: 'جارٍ قراءة الملفات…',
    // Merging {pages}…
    merging: 'جارٍ دمج {pages}…',
    // Standardising page size…
    resizing: 'جارٍ توحيد حجم الصفحات…',
    // Adding page numbers…
    numbering: 'جارٍ إضافة أرقام الصفحات…',
    // Finishing…
    finishing: 'جارٍ الإنهاء…',
  },
};

export default merge;
