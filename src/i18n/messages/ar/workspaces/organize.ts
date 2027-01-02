import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: 'اختيار ملف PDF',
  header: {
    // {pages} • {files} • {size}
    summary: '{pages} • {files} • {size}',
    pages: {
      // zero: {count} pages in output
      zero: '{count} صفحة في المخرجات',
      // one: {count} page in output
      one: 'صفحة واحدة في المخرجات',
      // two: {count} pages in output
      two: 'صفحتان في المخرجات',
      // few: {count} pages in output
      few: '{count} صفحات في المخرجات',
      // many: {count} pages in output
      many: '{count} صفحة في المخرجات',
      // other: {count} pages in output
      other: '{count} صفحة في المخرجات',
    },
    files: {
      // zero: {count} source files
      zero: '{count} ملف مصدر',
      // one: {count} source file
      one: 'ملف مصدر واحد',
      // two: {count} source files
      two: 'ملفان مصدران',
      // few: {count} source files
      few: '{count} ملفات مصدر',
      // many: {count} source files
      many: '{count} ملفًا مصدرًا',
      // other: {count} source files
      other: '{count} ملف مصدر',
    },
    // Start over
    startOver: 'البدء من جديد',
    // Save PDF
    save: 'حفظ PDF',
  },
  toolbar: {
    // Page actions
    label: 'إجراءات الصفحات',
    // Select all ({count})
    selectAll: 'تحديد الكل ({count})',
    // Clear
    clear: 'مسح التحديد',
    // Invert
    invert: 'عكس التحديد',
    // Rotate selected pages left
    rotateLeftSelected: 'تدوير الصفحات المحددة إلى اليسار',
    // Rotate all pages left
    rotateLeftAll: 'تدوير جميع الصفحات إلى اليسار',
    // Rotate selected pages right
    rotateRightSelected: 'تدوير الصفحات المحددة إلى اليمين',
    // Rotate all pages right
    rotateRightAll: 'تدوير جميع الصفحات إلى اليمين',
    // Rotate left
    rotateLeftTitle: 'تدوير إلى اليسار',
    // Rotate right
    rotateRightTitle: 'تدوير إلى اليمين',
    // Duplicate selected pages
    duplicate: 'تكرار الصفحات المحددة',
    // Duplicate
    duplicateTitle: 'تكرار',
    // Delete ({count})
    delete: 'حذف ({count})',
    // Extract selected
    extractSelected: 'استخراج المحدد',
    // Insert PDF
    insert: 'إدراج ملف PDF',
    // Density:
    density: 'الكثافة:',
    // Thumbnail size
    thumbnailSize: 'حجم الصور المصغّرة',
    // Large
    large: 'كبير',
    // Medium
    medium: 'متوسط',
    // Small
    small: 'صغير',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: 'اسحب المقبض على الصفحة لإعادة ترتيبها (أو ركّز عليها واستخدم مفاتيح الأسهم). انقر مع الضغط على Shift لتحديد نطاق.',
    // Pages in output order
    listLabel: 'الصفحات بترتيب المخرجات',
    // Select page {n}
    select: 'تحديد الصفحة {n}',
    // P. {n}
    position: 'ص. {n}',
    // Move page {n}. Use arrow keys to reorder.
    move: 'نقل الصفحة {n}. استخدم مفاتيح الأسهم لإعادة الترتيب.',
    // Page {n} (source page {source})
    thumbnail: 'الصفحة {n} (الصفحة المصدر {source})',
    // Rotate page {n} left
    rotateLeft: 'تدوير الصفحة {n} إلى اليسار',
    // Rotate page {n} right
    rotateRight: 'تدوير الصفحة {n} إلى اليمين',
    // Delete page {n}
    delete: 'حذف الصفحة {n}',
    // p. {page}
    sourcePage: 'ص. {page}',
    // {degrees}°
    rotation: '{degrees}°',
    // Append pages
    appendLabel: 'إلحاق صفحات',
    // Add another PDF
    appendHint: 'إضافة ملف PDF آخر',
  },
  rotate: {
    // Rotate
    title: 'تدوير',
    appliesSelected: {
      // zero: Applies to {count} selected pages.
      zero: 'ينطبق على {count} صفحة محددة.',
      // one: Applies to {count} selected page.
      one: 'ينطبق على صفحة واحدة محددة.',
      // two: Applies to {count} selected pages.
      two: 'ينطبق على صفحتين محددتين.',
      // few: Applies to {count} selected pages.
      few: 'ينطبق على {count} صفحات محددة.',
      // many: Applies to {count} selected pages.
      many: 'ينطبق على {count} صفحة محددة.',
      // other: Applies to {count} selected pages.
      other: 'ينطبق على {count} صفحة محددة.',
    },
    // Applies to all pages.
    appliesAll: 'ينطبق على جميع الصفحات.',
    // Left
    left: 'لليسار',
    // 180°
    half: '180°',
    // Right
    right: 'لليمين',
  },
  deletePages: {
    // Delete pages
    title: 'حذف الصفحات',
    // Pages to delete
    label: 'الصفحات المراد حذفها',
    // e.g. 2, 5-7
    placeholder: 'مثل 2, 5-7',
    // Uses the page numbers of the original file.
    hint: 'يستخدم أرقام صفحات الملف الأصلي.',
    // Delete these pages
    run: 'حذف هذه الصفحات',
  },
  settings: {
    // Assembly Settings
    title: 'إعدادات التجميع',
    selected: {
      // zero: {count} selected
      zero: '{count} محددة',
      // one: {count} selected
      one: 'واحدة محددة',
      // two: {count} selected
      two: 'اثنتان محددتان',
      // few: {count} selected
      few: '{count} محددة',
      // many: {count} selected
      many: '{count} محددة',
      // other: {count} selected
      other: '{count} محددة',
    },
    // Pages: {list}
    pages: 'الصفحات: {list}',
    // To first
    toFirst: 'إلى البداية',
    // To last
    toLast: 'إلى النهاية',
    // Reverse selected
    reverseSelected: 'عكس ترتيب المحدد',
    // Reverse all
    reverseAll: 'عكس ترتيب الكل',
    // Page size
    pageSize: 'حجم الصفحة',
    // Page standard
    pageStandard: 'معيار الصفحة',
    // Keep original sizes
    sizeOriginal: 'الإبقاء على الأحجام الأصلية',
    // ISO A4 (210 × 297 mm)
    sizeA4: 'ISO A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    sizeLetter: 'US Letter (8.5 × 11 in)',
    // Export
    export: 'التصدير',
    // Remove metadata
    removeMetadata: 'إزالة البيانات الوصفية',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: 'يمسح المؤلف والعنوان والبرنامج والتواريخ من الملف المحفوظ.',
    // Source files
    sourceFiles: 'الملفات المصدر',
    // Remove
    removeSource: 'إزالة',
    save: {
      // zero: Save {count} pages as PDF
      zero: 'حفظ {count} صفحة بصيغة PDF',
      // one: Save {count} page as PDF
      one: 'حفظ صفحة واحدة بصيغة PDF',
      // two: Save {count} pages as PDF
      two: 'حفظ صفحتين بصيغة PDF',
      // few: Save {count} pages as PDF
      few: 'حفظ {count} صفحات بصيغة PDF',
      // many: Save {count} pages as PDF
      many: 'حفظ {count} صفحة بصيغة PDF',
      // other: Save {count} pages as PDF
      other: 'حفظ {count} صفحة بصيغة PDF',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: 'لا توجد صفحات للحفظ.',
    // Reading files…
    reading: 'جارٍ قراءة الملفات…',
    assembling: {
      // zero: Assembling {count} pages…
      zero: 'جارٍ تجميع {count} صفحة…',
      // one: Assembling {count} page…
      one: 'جارٍ تجميع صفحة واحدة…',
      // two: Assembling {count} pages…
      two: 'جارٍ تجميع صفحتين…',
      // few: Assembling {count} pages…
      few: 'جارٍ تجميع {count} صفحات…',
      // many: Assembling {count} pages…
      many: 'جارٍ تجميع {count} صفحة…',
      // other: Assembling {count} pages…
      other: 'جارٍ تجميع {count} صفحة…',
    },
    // Standardising page size…
    resizing: 'جارٍ توحيد حجم الصفحات…',
    // Removing metadata…
    removingMetadata: 'جارٍ إزالة البيانات الوصفية…',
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
    // extract
    suffixExtract: 'استخراج',
    // rotated
    suffixRotated: 'مدور',
    // edited
    suffixEdited: 'معدل',
    // organized
    suffixOrganized: 'منظم',
    // document
    defaultName: 'مستند',
  },
};

export default organize;
