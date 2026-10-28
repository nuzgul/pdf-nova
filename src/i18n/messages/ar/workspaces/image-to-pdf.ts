import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/image-to-pdf.ts). Missing or '' keys fall back to English. */
const imageToPdf: DeepPartial<WorkspaceMessages['image-to-pdf']> = {
  // images
  defaultName: 'صور',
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
  images: {
    // Images
    title: 'الصور',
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
    // + Add Images
    add: '+ إضافة صور',
    // JPG, PNG, WebP, GIF or BMP
    formats: 'JPG أو PNG أو WebP أو GIF أو BMP',
    // Order
    order: 'الترتيب',
    // Sort by name
    sortByName: 'الفرز حسب الاسم',
    // Reverse order
    reverse: 'عكس الترتيب',
    // Remove all images
    removeAll: 'إزالة جميع الصور',
    // Remove all
    removeAllTitle: 'إزالة الكل',
    // Images, in page order
    listLabel: 'الصور بترتيب الصفحات',
    // Page {page} • {size}
    rowMeta: 'الصفحة {page} • {size}',
    // Total size
    totalSize: 'الحجم الإجمالي',
    // {size} in this tab
    inThisTab: '{size} في علامة التبويب هذه',
  },
  empty: {
    // Choose images
    choose: 'اختيار الصور',
    // or drop them here — they stay on your device
    hint: 'أو أفلتها هنا — تبقى على جهازك',
  },
  preview: {
    // Page preview
    title: 'معاينة الصفحة',
    // Each image becomes one page. Drag images in the list to reorder.
    intro: 'تصبح كل صورة صفحة واحدة. اسحب الصور في القائمة لإعادة ترتيبها.',
    // Page {page}: {name}
    alt: 'الصفحة {page}: {name}',
    // Rotate page {page} clockwise
    rotate: 'تدوير الصفحة {page} باتجاه عقارب الساعة',
    // Rotate 90°
    rotateTitle: 'تدوير 90°',
    // Page {page}
    page: 'الصفحة {page}',
    // {degrees}°
    rotation: '{degrees}°',
  },
  settings: {
    // Page Settings
    title: 'إعدادات الصفحة',
    // Page size
    pageSize: 'حجم الصفحة',
    // Fit to image size
    fit: 'ملاءمة حجم الصورة',
    // A4 (210 × 297 mm)
    a4: 'A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    letter: 'US Letter (8.5 × 11 in)',
    // US Legal (8.5 × 14 in)
    legal: 'US Legal (8.5 × 14 in)',
    // A3 (297 × 420 mm)
    a3: 'A3 (297 × 420 mm)',
    // A5 (148 × 210 mm)
    a5: 'A5 (148 × 210 mm)',
    // Orientation
    orientation: 'الاتجاه',
    // Auto
    auto: 'تلقائي',
    // Portrait
    portrait: 'عمودي',
    // Landscape
    landscape: 'أفقي',
    // Image placement
    placement: 'موضع الصورة',
    // Fit whole image
    contain: 'ملاءمة الصورة كاملة',
    // Fill page
    cover: 'ملء الصفحة',
    // Edges that don’t fit are cropped.
    coverNote: 'تُقتص الحواف التي لا تتسع.',
    // Margin
    margin: 'الهامش',
    // None
    marginNone: 'بلا',
    // Small
    marginSmall: 'صغير',
    // Large
    marginLarge: 'كبير',
    // File name
    fileName: 'اسم الملف',
    // JPG and PNG images are embedded without recompression. Phone photos are rotated upright automatically.
    note: 'تُضمَّن صور JPG وPNG دون إعادة ضغط. تُدوَّر صور الهاتف تلقائيًا لتصبح مستقيمة.',
    // Create PDF ({pages})
    run: 'إنشاء PDF ({pages})',
  },
  steps: {
    // Add at least one image.
    noImages: 'أضف صورة واحدة على الأقل.',
    // Preparing image {n} of {total}…
    preparing: 'جارٍ تحضير الصورة {n} من {total}…',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    unreadable: 'تعذّرت قراءة «{name}». جرّب إعادة حفظها بصيغة JPG أو PNG.',
    // Creating PDF…
    creating: 'جارٍ إنشاء PDF…',
  },
  scan: {
    // Capture and review
    title: 'الالتقاط والمراجعة',
    // Scan crop preview
    previewAlt: 'معاينة اقتصاص المسح',
    // Start your camera or import a photo. Pages stay on your device.
    idle: 'شغّل الكاميرا أو استورد صورة. تبقى الصفحات على جهازك.',
    // Start camera
    start: 'تشغيل الكاميرا',
    // Stop camera
    stop: 'إيقاف الكاميرا',
    // Import photo
    importPhoto: 'استيراد صورة',
    // Import scan photo
    importLabel: 'استيراد صورة مسح ضوئي',
    // Crop top
    cropTop: 'اقتصاص الأعلى',
    // Crop right
    cropRight: 'اقتصاص اليمين',
    // Crop bottom
    cropBottom: 'اقتصاص الأسفل',
    // Crop left
    cropLeft: 'اقتصاص اليسار',
    // Contrast
    contrast: 'التباين',
    // {label}: {value}
    labelValue: '{label}: {value}',
    // {value}%
    percent: '{value}%',
    // {value}×
    times: '{value}×',
    // Scan contrast
    contrastLabel: 'تباين المسح',
    // Grayscale scan
    grayscale: 'مسح بتدرج رمادي',
    // Add scanned page
    capture: 'إضافة الصفحة الممسوحة',
    // Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured pages below.
    note: 'اقتصاص يدوي للحواف وضبط للتباين. لا يتم تطبيق تصحيح المنظور. دوّر الصفحات الملتقطة وأعد ترتيبها أدناه.',
    // Camera access is unavailable. Allow camera access or import a photo below.
    cameraUnavailable: 'الوصول إلى الكاميرا غير متاح. اسمح بالوصول إلى الكاميرا أو استورد صورة أدناه.',
    // The page could not be captured. Try another image.
    captureFailed: 'تعذّر التقاط الصفحة. جرّب صورة أخرى.',
    // This photo could not be decoded. Choose a JPG or PNG.
    photoUnreadable: 'تعذّر فك ترميز هذه الصورة. اختر ملف JPG أو PNG.',
  },
};

export default imageToPdf;
