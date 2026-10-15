import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-image.ts). Missing or '' keys fall back to English. */
const pdfToImage: DeepPartial<WorkspaceMessages['pdf-to-image']> = {
  // Select all ({count})
  selectAll: 'تحديد الكل ({count})',
  // Convert {pages} to {format}
  convert: 'تحويل {pages} إلى {format}',
  settings: {
    // Image settings
    title: 'إعدادات الصور',
    // Image format
    formatLabel: 'صيغة الصورة',
    // Target image format
    formatHeading: 'صيغة الصورة المستهدفة',
    png: {
      // PNG Lossless
      title: 'PNG بلا فقد',
      // Sharp text and line art
      body: 'نص ورسومات خطية حادة',
      // LOSSLESS
      badge: 'بلا فقد',
    },
    jpeg: {
      // JPEG
      title: 'JPEG',
      // Smallest files for photos (quality 92%)
      body: 'أصغر الملفات للصور الفوتوغرافية (الجودة 92%)',
    },
    webp: {
      // WebP
      title: 'WebP',
      // Modern format, small and sharp
      body: 'صيغة حديثة، صغيرة وحادة',
      // ECO
      badge: 'اقتصادي',
    },
    // Resolution
    resolution: 'الدقة',
    // {dpi} DPI
    dpi: '{dpi} DPI',
    // Screen
    screen: 'الشاشة',
    // Documents
    documents: 'المستندات',
    // Print
    print: 'الطباعة',
    // High detail
    highDetail: 'تفاصيل عالية',
    // Pixel output (page {page})
    pixelOutput: 'ناتج البكسل (الصفحة {page})',
    // {width} × {height} px
    pixels: '{width} × {height} px',
    // Very large pages are capped at about 36 megapixels to stay within browser limits.
    capped: 'تُحدَّد الصفحات الكبيرة جدًا بنحو 36 ميغابكسل للبقاء ضمن حدود المتصفح.',
    // Transparent background
    transparent: 'خلفية شفافة',
    // Leave the page background transparent instead of white.
    transparentHint: 'اترك خلفية الصفحة شفافة بدلًا من البيضاء.',
    // Not available for JPEG.
    transparentJpeg: 'غير متاحة لصيغة JPEG.',
  },
  preview: {
    // Preview: Page {page}
    title: 'المعاينة: الصفحة {page}',
    // Click a page below to preview it
    hint: 'انقر على صفحة أدناه لمعاينتها',
    // Preview of page {page}
    alt: 'معاينة الصفحة {page}',
    // Select pages to convert
    selectPages: 'حدّد الصفحات المراد تحويلها',
    // {selected} of {total} selected
    selectedOf: 'تم تحديد {selected} من {total}',
  },
  export: {
    // Export
    title: 'التصدير',
    // Pages to export
    scopeLabel: 'الصفحات المراد تصديرها',
    // Export scope
    scopeHeading: 'نطاق التصدير',
    // Selected pages ({count})
    selected: 'الصفحات المحددة ({count})',
    // Selected pages
    selectedNoCount: 'الصفحات المحددة',
    // Custom page range
    custom: 'نطاق صفحات مخصص',
    // Pages
    rangeLabel: 'الصفحات',
    // e.g. 1-3, 5
    rangePlaceholder: 'مثل 1-3, 5',
    // File naming
    namingLabel: 'تسمية الملفات',
    // Tokens {tokenName} and {tokenN} — e.g. {example}
    namingHint: 'الرموز {tokenName} و{tokenN} — مثل {example}',
    // Download as one ZIP
    zip: 'تنزيل كملف ZIP واحد',
    // Recommended for more than one page. Otherwise each image downloads separately.
    zipHint: 'موصى به لأكثر من صفحة. وإلا تُنزَّل كل صورة على حدة.',
    // Images ready
    resultTitle: 'الصور جاهزة',
    // Total {size} • {images}
    total: 'الإجمالي {size} • {images}',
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
    // Convert & Download ZIP ({count})
    runZip: 'تحويل وتنزيل ZIP ({count})',
    // Convert & Download {format}
    run: 'تحويل وتنزيل {format}',
  },
  steps: {
    // Choose at least one page to convert.
    noPages: 'اختر صفحة واحدة على الأقل للتحويل.',
    // Rendering page {page} ({n} of {total})…
    rendering: 'جارٍ تحويل الصفحة {page} إلى صورة ({n} من {total})…',
    // Packing ZIP…
    packing: 'جارٍ تجميع ملف ZIP…',
    // Your browser could not create an image this large. Try a lower DPI.
    tooLarge: 'تعذّر على متصفحك إنشاء صورة بهذا الحجم الكبير. جرّب قيمة DPI أقل.',
  },
};

export default pdfToImage;
