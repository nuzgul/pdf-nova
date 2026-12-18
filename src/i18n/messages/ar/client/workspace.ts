import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../en/client/workspace.ts). Missing or '' keys fall back to English. */
const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    // Loading tool
    loading: 'جارٍ تحميل الأداة',
  },
  maintenance: {
    // Under maintenance — we’ll be back soon with cooler features
    title: 'قيد الصيانة — سنعود قريبًا بميزات أروع',
  },

  addFiles: {
    // Choose files
    chooseFiles: 'اختيار الملفات',
    // Choose a file
    chooseFile: 'اختيار ملف',
    // or drop files here — up to {max} MB each
    dropFilesHint: 'أو أفلت الملفات هنا — حتى {max} MB لكل ملف',
    // or drop a file here — up to {max} MB each
    dropFileHint: 'أو أفلت ملفًا هنا — حتى {max} MB لكل ملف',
    // + Add Files from Computer
    addFromComputer: '+ إضافة ملفات من الكمبيوتر',
    // or drop files directly here
    dropDirectlyHint: 'أو أفلت الملفات هنا مباشرةً',
  },
  processing: {
    // On this device
    onDevice: 'على هذا الجهاز',
    // On our server
    onServer: 'على خادمنا',
    // Cancel
    cancel: 'إلغاء',
  },
  error: {
    // Dismiss
    dismiss: 'إغلاق',
    // Get help
    getHelp: 'احصل على المساعدة',
  },
  result: {
    // Your file is ready
    title: 'ملفك جاهز',
    // Download
    download: 'تنزيل',
    // Download {name}
    downloadFile: 'تنزيل {name}',
    // ({percent}% smaller)
    smaller: '(أصغر بنسبة {percent}%)',
    // Use this file in another tool
    useFileElsewhere: 'استخدام هذا الملف في أداة أخرى',
    // Use these files in another tool
    useFilesElsewhere: 'استخدام هذه الملفات في أداة أخرى',
    // SHA-256 checksum
    checksumLabel: 'المجموع الاختباري SHA-256',
    // Copy full checksum
    copyChecksum: 'نسخ المجموع الاختباري كاملًا',
    // Copied
    copied: 'تم النسخ',
    // Created on this device. Your files were not uploaded.
    checksumNote: 'أُنشئ على هذا الجهاز. لم يتم رفع ملفاتك.',
    // Start over
    startOver: 'البدء من جديد',
  },
  fileRow: {
    // Reading… • {size}
    reading: 'جارٍ القراءة… • {size}',
    // Password-protected — unlock it first
    encrypted: 'محمي بكلمة مرور — افتح قفله أولًا',
    // Not a readable PDF
    invalid: 'ليس ملف PDF قابلًا للقراءة',
    // one: {count} Page | other: {count} Pages
    pages: {
      zero: '{count} صفحة',
      one: 'صفحة واحدة',
      two: 'صفحتان',
      few: '{count} صفحات',
      many: '{count} صفحة',
      other: '{count} صفحة',
    },
    // Reorder {name} (position {position}). Use arrow keys to move.
    reorder: 'إعادة ترتيب {name} (الموضع {position}). استخدم مفاتيح الأسهم للتحريك.',
    // Remove {name}
    removeLabel: 'إزالة {name}',
    // Remove File
    remove: 'إزالة الملف',
  },
  sourceFile: {
    // one: {count} Page | other: {count} Pages
    pages: {
      zero: '{count} صفحة',
      one: 'صفحة واحدة',
      two: 'صفحتان',
      few: '{count} صفحات',
      many: '{count} صفحة',
      other: '{count} صفحة',
    },
    // Close Document: {name}
    closeLabel: 'إغلاق المستند: {name}',
    // Close Document
    close: 'إغلاق المستند',
    // This PDF is password-protected. Unlock it first, then open it here.
    encrypted: 'ملف PDF هذا محمي بكلمة مرور. افتح قفله أولًا ثم افتحه هنا.',
    // This file could not be read as a PDF. It may be damaged.
    invalid: 'تعذّرت قراءة هذا الملف بصفته ملف PDF. قد يكون تالفًا.',
  },
  pageGrid: {
    // Page {number}
    page: 'صفحة {number}',
    // p. {number}
    pageShort: 'ص {number}',
    // Excluded
    excluded: 'مستبعدة',
  },
  pageThumbnail: {
    // Preview unavailable
    previewUnavailable: 'المعاينة غير متاحة',
  },
  stampPreview: {
    // Preview of page {number}
    previewOf: 'معاينة الصفحة {number}',
    // Previous page
    previousPage: 'الصفحة السابقة',
    // Next page
    nextPage: 'الصفحة التالية',
    // Page {page} of {total}
    pageOf: 'صفحة {page} من {total}',
  },
  task: {
    // Preparing…
    preparing: 'جارٍ التحضير…',
    // Something went wrong while processing your file. Please try again.
    genericError: 'حدث خطأ أثناء معالجة ملفك. يُرجى المحاولة مرة أخرى.',
  },
  files: {
    // Only PDF files can be added here.
    onlyPdf: 'يمكن إضافة ملفات PDF فقط هنا.',
    onlyPdfOrImage: 'يمكن إضافة ملفات PDF والصور (JPG وPNG وWebP) فقط هنا.',
    imageUnreadable: 'تعذرت قراءة هذه الصورة. جرّب ملف JPG أو PNG.',
    // Only JPG, PNG, WebP, GIF and BMP images can be added here.
    onlyImages: 'يمكن إضافة صور JPG وPNG وWebP وGIF وBMP فقط هنا.',
    // Files over {max} MB can't be processed in the browser.
    tooLarge: 'لا يمكن معالجة الملفات التي يزيد حجمها على {max} MB في المتصفح.',
  },
};

export default workspace;
