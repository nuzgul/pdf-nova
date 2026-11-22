import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/scan.ts). Missing or '' keys fall back to English. */
const scan: DeepPartial<WorkspaceMessages['scan']> = {
  // scan
  defaultName: 'مسح ضوئي',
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
  // Nothing is uploaded: your photos are scanned on this device.
  privacy: 'لا يُرفع أي شيء: تُمسح صورك ضوئيًا على هذا الجهاز.',
  empty: {
    // Upload photos
    uploadTitle: 'رفع الصور',
    // Use your camera
    cameraTitle: 'استخدام الكاميرا',
    // Photograph pages one after another. Each one is cropped and flattened automatically.
    cameraHint: 'صوّر الصفحات واحدة تلو الأخرى. تُقتص كل صفحة وتُسوّى تلقائيًا.',
  },
  upload: {
    // Upload photos
    inputLabel: 'رفع الصور',
    // Upload photos
    choose: 'رفع الصور',
    // or drop them here. JPG, PNG, WebP or iPhone HEIC photos.
    hint: 'أو أفلتها هنا. صور JPG أو PNG أو WebP أو HEIC من iPhone.',
    // Add photos
    add: 'إضافة صور',
    // or drop photos here
    addHint: 'أو أفلت الصور هنا',
  },
  camera: {
    // Use camera
    use: 'استخدام الكاميرا',
    // Take photo
    takePhoto: 'التقاط صورة',
    // Camera
    title: 'الكاميرا',
    // Starting the camera…
    starting: 'جارٍ تشغيل الكاميرا…',
    // Capture page
    capture: 'التقاط الصفحة',
    // Stop camera
    stop: 'إيقاف الكاميرا',
    // Hold the phone above the page, in good light, and keep the whole page in view.
    tip: 'أمسك الهاتف فوق الصفحة في إضاءة جيدة، وأبقِ الصفحة كاملة داخل الإطار.',
    captured: {
      // zero: {count} pages captured
      zero: 'تم التقاط {count} صفحة',
      // one: {count} page captured
      one: 'تم التقاط صفحة واحدة',
      // two: {count} pages captured
      two: 'تم التقاط صفحتين',
      // few: {count} pages captured
      few: 'تم التقاط {count} صفحات',
      // many: {count} pages captured
      many: 'تم التقاط {count} صفحة',
      // other: {count} pages captured
      other: 'تم التقاط {count} صفحة',
    },
    // Camera view
    viewLabel: 'عرض الكاميرا',
    // Camera access was refused. Allow it in your browser settings, or upload photos instead.
    denied: 'تم رفض الوصول إلى الكاميرا. اسمح به من إعدادات المتصفح، أو ارفع الصور بدلًا من ذلك.',
    // No camera could be started on this device or in this browser. Upload photos instead.
    unavailable: 'تعذّر تشغيل أي كاميرا على هذا الجهاز أو في هذا المتصفح. ارفع الصور بدلًا من ذلك.',
    // The page could not be captured. Try again.
    captureFailed: 'تعذّر التقاط الصفحة. حاول مرة أخرى.',
  },
  queue: {
    // Detecting document
    detecting: 'جارٍ اكتشاف المستند',
    // Correcting perspective and enhancing
    correcting: 'جارٍ تصحيح المنظور والتحسين',
    // {step} · page {n} of {total}
    progress: '{step} · الصفحة {n} من {total}',
  },
  list: {
    // Pages
    title: 'الصفحات',
    items: {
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
    // Pages, in PDF order
    label: 'الصفحات بترتيب PDF',
    // Page {page}
    page: 'الصفحة {page}',
    // Move page {page}. Drag, or use the arrow keys.
    drag: 'انقل الصفحة {page}. اسحبها، أو استخدم مفاتيح الأسهم.',
    // Remove page {page}
    remove: 'إزالة الصفحة {page}',
    // Replace the photo of page {page}
    replace: 'استبدال صورة الصفحة {page}',
    // Remove all pages
    removeAll: 'إزالة جميع الصفحات',
    // Page {page}
    thumbAlt: 'الصفحة {page}',
    status: {
      // Waiting
      queued: 'قيد الانتظار',
      // Scanning…
      processing: 'جارٍ المسح…',
      // Ready
      ready: 'جاهزة',
      // Check corners
      check: 'تحقق من الزوايا',
      // Could not scan
      error: 'تعذّر المسح',
    },
  },
  errors: {
    // This browser cannot open this image format. Take the photo again as JPG or PNG, or use another browser.
    unreadable:
      'لا يستطيع هذا المتصفح فتح صيغة الصورة هذه. أعد التقاط الصورة بصيغة JPG أو PNG، أو استخدم متصفحًا آخر.',
    // This photo could not be scanned. The device may have run out of memory: try a smaller photo or fewer pages.
    failed: 'تعذّر مسح هذه الصورة ضوئيًا. ربما نفدت ذاكرة الجهاز: جرّب صورة أصغر أو عددًا أقل من الصفحات.',
    // Try again
    retry: 'حاول مرة أخرى',
  },
  notices: {
    // No page outline was found, so the whole photo is used. Adjust the corners to crop it to the page.
    notFound: 'لم يُعثر على حدود الصفحة، لذا استُخدمت الصورة كاملة. اضبط الزوايا لاقتصاصها على الصفحة.',
    // Check the corners: the page outline may be slightly off.
    check: 'تحقق من الزوايا',
    // Check corners
    fix: 'تحقق من الزوايا',
    lost: {
      // A reflection has burnt out about {percent}% of this page. The text there is not in the photo: take it again without the reflection.
      glare:
        'أتلف انعكاس الضوء نحو {percent}% من هذه الصفحة. النص هناك غير موجود في الصورة: أعد التقاطها دون الانعكاس.',
      // About {percent}% of this page is too dark for its text to show. Take the photo again with more light.
      dark: 'نحو {percent}% من هذه الصفحة أغمق من أن يظهر نصه. أعد التقاط الصورة بإضاءة أكثر.',
      // This photo is out of focus, so small text may not be readable. Take it again, holding the camera still.
      blur: 'هذه الصورة غير واضحة، لذا قد لا يكون النص الصغير مقروءًا. أعد التقاطها مع تثبيت الكاميرا.',
    },
  },
  preview: {
    // Scanned page {page}
    alt: 'الصفحة الممسوحة {page}',
    // Updating…
    updating: 'جارٍ التحديث…',
    // Preparing the preview…
    placeholder: 'جارٍ تحضير المعاينة…',
  },
  toolbar: {
    // Page tools
    label: 'الصفحات بترتيب PDF',
    // Adjust corners
    adjustCorners: 'ضبط الزوايا',
    // Rotate 90° clockwise
    rotate: 'تدوير 90° باتجاه عقارب الساعة',
    // Rotate
    rotateShort: 'تدوير',
    // Compare
    compare: 'مقارنة',
    // Re-scan automatically
    rescan: 'إعادة المسح تلقائيًا',
  },
  corners: {
    // Adjust corners
    title: 'ضبط الزوايا',
    // Drag each corner onto a corner of the page. With the keyboard, select a corner and use the arrow keys (Shift for bigger steps).
    help: 'اسحب كل زاوية إلى زاوية الصفحة. بلوحة المفاتيح، حدّد زاوية واستخدم مفاتيح الأسهم (مع Shift لخطوات أكبر).',
    // {name} corner
    handle: 'الزاوية: {name}',
    names: {
      // Top left
      tl: 'أعلى اليسار',
      // Top right
      tr: 'أعلى اليمين',
      // Bottom right
      br: 'أسفل اليمين',
      // Bottom left
      bl: 'أسفل اليسار',
    },
    // Original photo with the page outline
    photoLabel: 'الصورة الأصلية مع حدود الصفحة',
    // Auto
    auto: 'تلقائي',
    // Whole photo
    whole: 'الصورة كاملة',
    // Cancel
    cancel: 'إلغاء',
    // Apply
    apply: 'تطبيق',
  },
  compare: {
    // Original
    original: 'الأصل',
    // Scan
    scan: 'المسح',
    // Comparison divider: original on the left, scan on the right
    divider: 'فاصل المقارنة: الأصل على اليسار والمسح على اليمين',
    // Zoom
    zoom: 'التكبير',
    // 1×
    zoom1: '1×',
    // 2×
    zoom2: '2×',
    // Show original
    hold: 'عرض الأصل',
    // Original photo
    originalAlt: 'الصورة الأصلية',
    // Scanned page
    scanAlt: 'الصفحة الممسوحة',
  },
  filter: {
    // Filter
    title: 'المرشح',
    // Scan filters
    label: 'مرشحات المسح',
    // Auto
    auto: 'تلقائي',
    // Original
    original: 'الأصل',
    // Enhanced colour
    color: 'ألوان محسّنة',
    // Grayscale
    gray: 'تدرج رمادي',
    // Black & white
    bw: 'أبيض وأسود',
    // Clean paper
    clean: 'ورق نظيف',
    // Receipt
    receipt: 'إيصال',
  },
  adjust: {
    // Adjust
    title: 'الضبط',
    // Brightness
    brightness: 'السطوع',
    // Contrast
    contrast: 'التباين',
    // Sharpness
    sharpness: 'الحدّة',
    // Filter strength
    strength: 'قوة المرشح',
    // Reset
    reset: 'إعادة ضبط',
    // The Original filter keeps the photo as it is, so these sliders have no effect.
    originalNote: 'يُبقي مرشح «الأصل» الصورة كما هي، لذا لا تؤثر هذه المنزلقات.',
  },
  applyAll: {
    // Apply to all pages
    title: 'تطبيق على كل الصفحات',
    // Copies the filter and adjustments of this page to every page. Each page keeps its own corners.
    hint: 'ينسخ مرشح هذه الصفحة وتعديلاتها إلى كل الصفحات. تحتفظ كل صفحة بزواياها.',
    // Apply to all pages
    button: 'تطبيق على كل الصفحات',
  },
  pdf: {
    // PDF
    title: 'PDF',
    // File name
    fileName: 'اسم الملف',
    // PDF type
    type: 'نوع PDF',
    // Standard
    standard: 'عادي',
    // Searchable
    searchable: 'قابل للبحث',
    // Text languages (1 to 3)
    languages: 'لغات النص (من 1 إلى 3)',
    // Text recognition runs on this device and downloads the language data the first time. It is not perfect: check important text.
    ocrNote:
      'يعمل التعرّف على النص على هذا الجهاز وينزّل بيانات اللغة في أول مرة. وهو ليس دقيقًا تمامًا: تحقق من النصوص المهمة.',
    // Page size
    pageSize: 'حجم الصفحة',
    // Auto (keeps the page proportions)
    sizeAuto: 'تلقائي (يحافظ على أبعاد الصفحة)',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // US Legal
    sizeLegal: 'US Legal',
    // Quality
    quality: 'الجودة',
    // Small file
    qualitySmall: 'ملف صغير',
    // Balanced
    qualityBalanced: 'متوازنة',
    // High quality
    qualityHigh: 'جودة عالية',
    // Download PDF ({pages})
    run: 'تنزيل PDF ({pages})',
  },
  languages: {
    // English
    eng: 'الإنجليزية',
    // French
    fra: 'الفرنسية',
    // Arabic
    ara: 'العربية',
    // Spanish
    spa: 'الإسبانية',
    // German
    deu: 'الألمانية',
    // Italian
    ita: 'الإيطالية',
  },
  steps: {
    // Add at least one photo.
    noPages: 'أضف صورة واحدة على الأقل.',
    // Scanning page {page} of {total}
    page: 'جارٍ مسح الصفحة {page} من {total}',
    // Creating PDF
    pdf: 'جارٍ إنشاء PDF',
    // Loading text recognition {percent}%
    ocrEngine: 'جارٍ تحميل التعرّف على النص {percent}%',
    // Reading page {page} of {total}
    ocrPage: 'جارٍ قراءة الصفحة {page} من {total}',
    // Adding the text layer
    ocrLayer: 'جارٍ إضافة طبقة النص',
  },
  result: {
    reduced: {
      // zero: {count} pages were saved at a lower resolution because this device ran out of memory.
      zero: 'حُفظت {count} صفحة بدقة أقل لأن ذاكرة الجهاز نفدت.',
      // one: {count} page was saved at a lower resolution because this device ran out of memory.
      one: 'حُفظت صفحة واحدة بدقة أقل لأن ذاكرة الجهاز نفدت.',
      // two: {count} pages were saved at a lower resolution because this device ran out of memory.
      two: 'حُفظت صفحتان بدقة أقل لأن ذاكرة الجهاز نفدت.',
      // few: {count} pages were saved at a lower resolution because this device ran out of memory.
      few: 'حُفظت {count} صفحات بدقة أقل لأن ذاكرة الجهاز نفدت.',
      // many: {count} pages were saved at a lower resolution because this device ran out of memory.
      many: 'حُفظت {count} صفحة بدقة أقل لأن ذاكرة الجهاز نفدت.',
      // other: {count} pages were saved at a lower resolution because this device ran out of memory.
      other: 'حُفظت {count} صفحة بدقة أقل لأن ذاكرة الجهاز نفدت.',
    },
    // Text recognition could not run; the PDF was saved without a text layer.
    ocrFailed: 'تعذّر تشغيل التعرّف على النص؛ حُفظ ملف PDF بلا طبقة نص.',
    // No text was recognised, so the PDF has no text layer.
    ocrNone: 'لم يُتعرَّف على أي نص، لذا لا يحتوي ملف PDF على طبقة نص.',
    ocrDone: {
      // zero: Text layer added to {count} pages.
      zero: 'أُضيفت طبقة النص إلى {count} صفحة.',
      // one: Text layer added to {count} page.
      one: 'أُضيفت طبقة النص إلى صفحة واحدة.',
      // two: Text layer added to {count} pages.
      two: 'أُضيفت طبقة النص إلى صفحتين.',
      // few: Text layer added to {count} pages.
      few: 'أُضيفت طبقة النص إلى {count} صفحات.',
      // many: Text layer added to {count} pages.
      many: 'أُضيفت طبقة النص إلى {count} صفحة.',
      // other: Text layer added to {count} pages.
      other: 'أُضيفت طبقة النص إلى {count} صفحة.',
    },
    skipped: {
      // zero: {count} photos that could not be scanned were left out.
      zero: 'استُبعدت {count} صورة تعذّر مسحها ضوئيًا.',
      // one: {count} photo that could not be scanned was left out.
      one: 'استُبعدت صورة واحدة تعذّر مسحها ضوئيًا.',
      // two: {count} photos that could not be scanned were left out.
      two: 'استُبعدت صورتان تعذّر مسحهما ضوئيًا.',
      // few: {count} photos that could not be scanned were left out.
      few: 'استُبعدت {count} صور تعذّر مسحها ضوئيًا.',
      // many: {count} photos that could not be scanned were left out.
      many: 'استُبعدت {count} صورة تعذّر مسحها ضوئيًا.',
      // other: {count} photos that could not be scanned were left out.
      other: 'استُبعدت {count} صورة تعذّر مسحها ضوئيًا.',
    },
    // Share
    share: 'مشاركة',
    // Continue with
    continueWith: 'المتابعة مع',
    // Edit PDF
    edit: 'تحرير PDF',
    // Merge PDF
    merge: 'دمج PDF',
    // Compress PDF
    compress: 'ضغط PDF',
  },
};

export default scan;
