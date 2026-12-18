import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/page-numbers.ts). Missing or '' keys fall back to English. */
const pageNumbers: DeepPartial<WorkspaceMessages['page-numbers']> = {
  empty: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
  },
  modes: {
    // Page Numbers
    pageNumbers: 'ترقيم الصفحات',
    // Header & Footer
    headerFooter: 'الرأس والتذييل',
  },
  placement: {
    // Placement
    title: 'الموضع',
    // Position
    label: 'المكان',
    // Top left
    topLeft: 'أعلى اليسار',
    // Top centre
    topCenter: 'أعلى الوسط',
    // Top right
    topRight: 'أعلى اليمين',
    // Bottom left
    bottomLeft: 'أسفل اليسار',
    // Bottom centre
    bottomCenter: 'أسفل الوسط',
    // Bottom right
    bottomRight: 'أسفل اليمين',
    // T left
    shortTopLeft: 'أعلى يسار',
    // T centre
    shortTopCenter: 'أعلى وسط',
    // T right
    shortTopRight: 'أعلى يمين',
    // B left
    shortBottomLeft: 'أسفل يسار',
    // B centre
    shortBottomCenter: 'أسفل وسط',
    // B right
    shortBottomRight: 'أسفل يمين',
  },
  numbering: {
    // Numbering
    title: 'الترقيم',
    // Numbering pattern
    label: 'نمط الترقيم',
    // Pattern
    pattern: 'النمط',
    // Page {n} of {total}
    patternPageOfTotal: 'Page {n} of {total}',
    // {n} / {total}
    patternSlash: '{n} / {total}',
    // — {n} —
    patternDashes: '— {n} —',
    // Page {n}
    patternPage: 'Page {n}',
    // {n}
    patternPlain: '{n}',
    // Custom pattern
    custom: 'نمط مخصص',
    // Tokens: {n}, {total}, {date}
    customHint: 'الرموز: {n}, {total}, {date}',
    // Start counter at
    startAt: 'بدء العدّاد من',
    // Start on page
    startOnPage: 'البدء من الصفحة',
    // Pages 1–{first} are left without numbers.
    leftBlank: 'تُترك الصفحات 1–{first} بلا أرقام.',
  },
  typography: {
    // Typography
    title: 'تنسيق النص',
    // Font size
    fontSize: 'حجم الخط',
    // Margin
    margin: 'الهامش',
    // Colour
    color: 'اللون',
    // Graphite
    graphite: 'رمادي فحمي',
    // Black
    black: 'أسود',
    // Indigo
    indigo: 'نيلي',
    // Grey
    grey: 'رمادي',
  },
  headerText: {
    // Header text
    title: 'نص الرأس',
    // Top left
    topLeft: 'أعلى اليسار',
    // Top right
    topRight: 'أعلى اليمين',
    // e.g. Q4 Financial Report
    topLeftPlaceholder: 'مثل Q4 Financial Report',
    // e.g. Confidential — {date}
    topRightPlaceholder: 'مثل Confidential — {date}',
    // Also supports {n}, {total} and {date}.
    topRightHint: 'يدعم أيضًا {n} و{total} و{date}.',
  },
  export: {
    // Export
    title: 'التصدير',
    // Numbers are added as real text on top of your pages. The original content is not changed.
    note: 'تُضاف الأرقام كنص حقيقي فوق صفحاتك. لا يتغيّر المحتوى الأصلي.',
    // Add Page Numbers & Download
    run: 'إضافة أرقام الصفحات والتنزيل',
    // Apply Header & Footer & Download
    runHeaderFooter: 'تطبيق الرأس والتذييل والتنزيل',
  },
  steps: {
    // The numbering pattern must include {n}.
    needsToken: 'يجب أن يتضمّن نمط الترقيم {n}.',
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Adding page numbers…
    numbering: 'جارٍ إضافة أرقام الصفحات…',
    // Exporting PDF: {done} / {total} pages
    exporting: 'جارٍ تصدير PDF: {done} / {total} صفحة',
  },
  headerFooter: {
    // Layout preset
    preset: 'قالب التخطيط',
    // Custom layout
    presetCustom: 'تخطيط مخصص',
    // Simple Page Number
    presetSimple: 'رقم صفحة بسيط',
    // Corporate
    presetCorporate: 'مؤسسي',
    // Confidential
    presetConfidential: 'سري',
    // Report
    presetReport: 'تقرير',
    // Signed Document
    presetSigned: 'مستند موقّع',
    // CONFIDENTIAL
    confidentialText: 'CONFIDENTIAL',
    // Header
    header: 'الرأس',
    // Footer
    footer: 'التذييل',
    // Left
    left: 'اليسار',
    // Center
    center: 'الوسط',
    // Right
    right: 'اليمين',
    // Zone content
    content: 'محتوى المنطقة',
    // Empty
    contentEmpty: 'فارغ',
    // Text
    contentText: 'نص',
    // Page Number
    contentPage: 'رقم الصفحة',
    // Total Pages
    contentTotal: 'إجمالي الصفحات',
    // Date
    contentDate: 'التاريخ',
    // Time
    contentTime: 'الوقت',
    // Filename
    contentFilename: 'اسم الملف',
    // Document title
    contentTitle: 'عنوان المستند',
    // Image
    contentImage: 'صورة',
    // Logo
    contentLogo: 'شعار',
    // Signature
    contentSignature: 'توقيع',
    // Zone text
    text: 'نص المنطقة',
    // Tokens: {n}, {total}, {date}, {filename}, {title}
    textHint: 'الرموز: {n}, {total}, {date}, {filename}, {title}',
    // Document title
    title: 'عنوان المستند',
    // Upload image
    upload: 'رفع صورة',
    // Header/footer image
    uploadLabel: 'صورة الرأس/التذييل',
    // This image could not be read. Try a PNG or JPEG.
    imageError: 'تعذّرت قراءة هذه الصورة. جرّب PNG أو JPEG.',
    // Choose / Create Signature
    signature: 'اختيار / إنشاء توقيع',
    // Choose an image or signature to include this zone in the output.
    imageHint: 'اختر صورة أو توقيعًا لتضمين هذه المنطقة في المخرجات.',
    // Image width (pt)
    imageWidth: 'عرض الصورة (pt)',
    // Image width
    imageWidthLabel: 'عرض الصورة',
    // Font size
    fontSize: 'حجم الخط',
    // Zone font size
    fontSizeLabel: 'حجم خط المنطقة',
    // Bold
    bold: 'غامق',
    // Italic
    italic: 'مائل',
    // Color
    color: 'اللون',
    // Zone color
    colorLabel: 'لون المنطقة',
    // Upload the matching font style; synthetic styles are not exported.
    syntheticStyle: 'ارفع نمط الخط المطابق؛ لا تُصدَّر الأنماط الاصطناعية.',
    // Alignment
    alignment: 'المحاذاة',
    // Zone alignment
    alignmentLabel: 'محاذاة المنطقة',
    // left
    alignLeft: 'يسار',
    // center
    alignCenter: 'وسط',
    // right
    alignRight: 'يمين',
    // Opacity
    opacity: 'العتامة',
    // Zone opacity
    opacityLabel: 'عتامة المنطقة',
    // Margin (pt)
    margin: 'الهامش (pt)',
    // Zone margin
    marginLabel: 'هامش المنطقة',
    // Page range
    range: 'نطاق الصفحات',
    // Header/footer page range
    rangeLabel: 'نطاق صفحات الرأس/التذييل',
    // All pages, or 1-3, 5
    rangePlaceholder: 'جميع الصفحات، أو 1-3, 5',
    // Odd/even pages
    parityLabel: 'الصفحات الفردية/الزوجية',
    // All pages
    parityAll: 'جميع الصفحات',
    // Odd pages
    parityOdd: 'الصفحات الفردية',
    // Even pages
    parityEven: 'الصفحات الزوجية',
    // Divider lines
    divider: 'خطوط فاصلة',
    // Different first page
    differentFirst: 'صفحة أولى مختلفة',
    // Edit first-page zones
    editFirst: 'تعديل مناطق الصفحة الأولى',
  },
};

export default pageNumbers;
