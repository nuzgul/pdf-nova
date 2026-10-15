import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/compress.ts). Missing or '' keys fall back to English. */
const compress: DeepPartial<WorkspaceMessages['compress']> = {
  empty: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
  },
  // Compress & Download
  run: 'ضغط وتنزيل',
  // Compress PDF
  runPanel: 'ضغط ملف PDF',
  presets: {
    // Target optimization presets
    heading: 'إعدادات مسبقة لهدف التحسين',
    // Compression level
    label: 'مستوى الضغط',
    // Image size cap
    imageCap: 'الحد الأقصى لحجم الصورة',
    // JPEG quality
    jpegQuality: 'جودة JPEG',
    // {value} px
    px: '{value} px',
    max: {
      // Maximum Compression
      title: 'أقصى ضغط',
      // Smallest file for email and web uploads.
      body: 'أصغر ملف للبريد الإلكتروني ورفع الملفات على الويب.',
      // SMALLEST
      badge: 'الأصغر',
    },
    balanced: {
      // Recommended Balance
      title: 'التوازن الموصى به',
      // Clear text and good-looking images for sharing.
      body: 'نص واضح وصور جيدة المظهر للمشاركة.',
      // RECOMMENDED
      badge: 'موصى به',
    },
    high: {
      // High Quality (Print)
      title: 'جودة عالية (للطباعة)',
      // Keeps images crisp for printing.
      body: 'يحافظ على حدة الصور للطباعة.',
      // PRINT
      badge: 'للطباعة',
    },
    custom: {
      // Custom Fine-Tuning
      title: 'ضبط دقيق مخصص',
      // Choose image resolution and JPEG quality.
      body: 'اختر دقة الصور وجودة JPEG.',
      // EXPERT
      badge: 'للخبراء',
    },
  },
  images: {
    // Image optimisation
    title: 'تحسين الصور',
    // In browser
    local: 'في المتصفح',
    // Image resolution cap
    cap: 'الحد الأقصى لدقة الصورة',
    // 800 (smaller)
    capMin: '800 (أصغر)',
    // 4000 (sharper)
    capMax: '4000 (أوضح)',
    // Text and vector graphics are never rasterised.
    note: 'لا يتم تحويل النص والرسومات المتجهة إلى صور نقطية أبدًا.',
  },
  cleanup: {
    // Structural clean-up
    title: 'تنظيف البنية',
    // Remove embedded thumbnails
    thumbnails: 'إزالة الصور المصغّرة المضمّنة',
    // Readers generate previews on the fly.
    thumbnailsHint: 'تنشئ برامج العرض المعاينات عند الحاجة.',
    // Remove editor data
    editorData: 'إزالة بيانات المحرّر',
    // Drops private application data (PieceInfo) left by design tools.
    editorDataHint: 'يحذف بيانات التطبيق الخاصة (PieceInfo) التي تتركها أدوات التصميم.',
    // Remove metadata
    metadata: 'إزالة البيانات الوصفية',
    // Clears author, title and dates.
    metadataHint: 'يمسح المؤلف والعنوان والتواريخ.',
  },
  comparison: {
    // Visual comparison
    title: 'مقارنة مرئية',
    // Page {page}
    page: 'الصفحة {page}',
    // Compress to compare the result with the original.
    hint: 'اضغط الملف لمقارنة النتيجة بالأصل.',
    // Original page
    originalPage: 'الصفحة الأصلية',
    // Compressed page
    compressedPage: 'الصفحة المضغوطة',
    // Original
    original: 'الأصلي',
    // Compressed
    compressed: 'المضغوط',
    // Compare original and compressed
    slider: 'قارن بين الأصلي والمضغوط',
  },
  breakdown: {
    // Size breakdown
    title: 'تفصيل الحجم',
    // Before → after
    after: 'قبل ← بعد',
    // Current
    current: 'الحالي',
    // Analysing…
    analysing: 'جارٍ التحليل…',
    // Open a PDF to see what takes up space.
    empty: 'افتح ملف PDF لمعرفة ما الذي يشغل المساحة.',
    // Images
    images: 'الصور',
    // Fonts
    fonts: 'الخطوط',
    // Text, vectors & structure
    other: 'النص والمتجهات والبنية',
    // {label} ({percent})
    row: '{label} ({percent})',
    // {images} across {pages}.
    contents: '{images} في {pages}.',
    imageCount: {
      // zero: {count} images
      zero: '{count} صورة',
      // one: {count} image
      one: 'صورة واحدة',
      // two: {count} images
      two: 'صورتين',
      // few: {count} images
      few: '{count} صور',
      // many: {count} images
      many: '{count} صورة',
      // other: {count} images
      other: '{count} صورة',
    },
    pageCount: {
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
  result: {
    // Result
    title: 'النتيجة',
    // {percent} smaller
    smaller: 'أصغر بنسبة {percent}',
    optimised: {
      // zero: {done} of {count} images optimised.
      zero: 'تم تحسين {done} من أصل {count} صورة.',
      // one: {done} of {count} image optimised.
      one: 'تم تحسين {done} من أصل صورة واحدة.',
      // two: {done} of {count} images optimised.
      two: 'تم تحسين {done} من أصل صورتين.',
      // few: {done} of {count} images optimised.
      few: 'تم تحسين {done} من أصل {count} صور.',
      // many: {done} of {count} images optimised.
      many: 'تم تحسين {done} من أصل {count} صورة.',
      // other: {done} of {count} images optimised.
      other: 'تم تحسين {done} من أصل {count} صورة.',
    },
    // This PDF is already well optimised
    notSmaller: 'ملف PDF هذا محسَّن بشكل جيد بالفعل',
    // We couldn't make it smaller with these settings, so we didn't create a new file. Try {max} or a lower resolution cap.
    notSmallerBody:
      'لم نتمكن من تصغيره بهذه الإعدادات، لذلك لم ننشئ ملفًا جديدًا. جرّب {max} أو خفّض حد دقة الصور.',
    // Try other settings
    tryOther: 'جرّب إعدادات أخرى',
    // Size reduction
    sizeReduction: 'مقدار التصغير',
    // Original {size}
    original: 'الأصلي {size}',
    // Result {size}
    resultSize: 'النتيجة {size}',
    // unchanged
    unchanged: 'دون تغيير',
  },
  steps: {
    // Reading file…
    reading: 'جارٍ قراءة الملف…',
    // Optimising images and structure…
    optimising: 'جارٍ تحسين الصور والبنية…',
    // Checking result…
    checking: 'جارٍ فحص النتيجة…',
  },
};

export default compress;
