import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/watermark.ts). Missing or '' keys fall back to English. */
const watermark: DeepPartial<WorkspaceMessages['watermark']> = {
  empty: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
  },
  mark: {
    // Mark configuration
    title: 'إعداد العلامة',
    // Watermark type
    type: 'نوع العلامة المائية',
    // Text
    text: 'نص',
    // Image
    image: 'صورة',
  },
  text: {
    // Watermark text
    label: 'نص العلامة المائية',
    // Tokens: {n} (page number), {date}
    hint: 'الرموز: {n} (رقم الصفحة)، {date}',
    // Ink colour
    ink: 'لون الحبر',
    // Indigo
    indigo: 'نيلي',
    // Red
    red: 'أحمر',
    // Graphite
    graphite: 'رمادي فحمي',
    // Green
    green: 'أخضر',
  },
  presets: {
    // CONFIDENTIAL
    confidential: 'CONFIDENTIAL',
    // DRAFT
    draft: 'DRAFT',
    // DO NOT COPY
    doNotCopy: 'DO NOT COPY',
    // APPROVED
    approved: 'APPROVED',
    // SAMPLE
    sample: 'SAMPLE',
  },
  logo: {
    // Watermark image
    label: 'صورة العلامة المائية',
    // Chosen watermark image
    alt: 'صورة العلامة المائية المختارة',
    // Remove watermark image
    remove: 'إزالة صورة العلامة المائية',
    // Choose another image
    chooseAnother: 'اختيار صورة أخرى',
    // Choose image (PNG or JPG)
    choose: 'اختيار صورة (PNG أو JPG)',
    // Watermark image file
    file: 'ملف صورة العلامة المائية',
    // This image could not be read. Use a PNG or JPG file.
    error: 'تعذّرت قراءة هذه الصورة. استخدم ملف PNG أو JPG.',
    // PNG transparency is kept. The picture is embedded in the PDF; it is not uploaded anywhere.
    note: 'تُحفظ شفافية PNG. تُضمَّن الصورة في ملف PDF؛ ولا تُرفع إلى أي مكان.',
  },
  settings: {
    // Transparency
    transparency: 'الشفافية',
    // Size
    size: 'الحجم',
    // {value} pt
    points: '{value} pt',
    // {percent} of page width
    ofPageWidth: '{percent} من عرض الصفحة',
    // Image size
    imageSize: 'حجم الصورة',
    // Angle
    angle: 'الزاوية',
    // {label} ({angle}°)
    anglePreset: '{label} ({angle}°)',
    // Horizontal
    horizontal: 'أفقي',
    // Diagonal
    diagonal: 'قطري',
    // Subtle
    subtle: 'طفيف',
  },
  layout: {
    // Layout
    title: 'التخطيط',
    // Full repeat
    tile: 'تكرار كامل',
    // Center
    center: 'الوسط',
    // Footer band
    footer: 'شريط التذييل',
    // Top left
    topLeft: 'أعلى اليسار',
    // Top right
    topRight: 'أعلى اليمين',
    // Bottom left
    bottomLeft: 'أسفل اليسار',
    // Bottom right
    bottomRight: 'أسفل اليمين',
  },
  scope: {
    // Application scope
    title: 'نطاق التطبيق',
    // Pages
    label: 'الصفحات',
    // All pages
    all: 'جميع الصفحات',
    // All pages ({count})
    allWithCount: 'جميع الصفحات ({count})',
    // Same watermark on every page
    allBody: 'العلامة المائية نفسها على كل صفحة',
    // First page only
    first: 'الصفحة الأولى فقط',
    // Cover page
    firstBody: 'صفحة الغلاف',
    // Custom pages
    custom: 'صفحات مخصصة',
    // e.g. 2-17
    customBody: 'مثل 2-17',
    // Pages
    pages: 'الصفحات',
    // e.g. 1-5, 8
    pagesPlaceholder: 'مثل 1-5, 8',
  },
  export: {
    // Export
    title: 'التصدير',
    // The watermark is drawn into each page's content, so it prints and appears in every PDF reader.
    note: 'تُرسم العلامة المائية داخل محتوى كل صفحة، لذلك تُطبع وتظهر في كل برامج عرض PDF.',
    // A picture is stored once in the file and reused on every page.
    noteImage: 'تُخزَّن الصورة مرة واحدة في الملف وتُعاد استخدامها في كل صفحة.',
    // Add Watermark & Download
    run: 'إضافة علامة مائية والتنزيل',
  },
  steps: {
    // Enter the watermark text.
    needsText: 'أدخل نص العلامة المائية.',
    // Choose the watermark image.
    needsImage: 'اختر صورة العلامة المائية.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Stamping {pages}…
    stamping: 'جارٍ وضع العلامة المائية على {pages}…',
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
  },
};

export default watermark;
