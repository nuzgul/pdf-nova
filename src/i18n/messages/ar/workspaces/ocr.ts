import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: 'اختيار ملف PDF ممسوح ضوئيًا أو صور',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: 'PDF أو JPG أو PNG أو WebP حتى {max} MB — يتم التعرّف على النص على جهازك',
  },
  settings: {
    // Recognition engine
    engine: 'محرّك التعرّف',
    // Tesseract (LSTM) on this device
    engineValue: 'Tesseract (LSTM) على هذا الجهاز',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: 'تُعرض الصفحات بدقة {dpi} DPI؛ ولا يُرفع أي شيء.',
    // Document languages
    languagesLegend: 'لغات المستند',
    // Document languages (up to 3)
    languages: 'لغات المستند (حتى 3)',
    // Pages to recognise
    pages: 'الصفحات المراد التعرّف عليها',
    // Skip pages with text
    skip: 'تخطّي الصفحات التي تحتوي على نص',
    // OCR every page
    all: 'تشغيل OCR على كل صفحة',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: 'ملف PDF هذا محمي بكلمة مرور. افتح قفله أولًا.',
    // This file could not be read as a PDF.
    unreadable: 'تعذّرت قراءة هذا الملف بصفته ملف PDF.',
    // OCR works on one PDF at a time — using the first one.
    onePdf: 'يعمل OCR على ملف PDF واحد في كل مرة — سيتم استخدام الأول.',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: 'اختر ملف PDF، أو صور JPG/PNG/WebP للمستندات.',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: 'تم تخطّي بعض الملفات — لا تُدعم إلا ملفات PDF والصور.',
  },
  header: {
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
    words: {
      // zero: {count} words
      zero: '{count} كلمة',
      // one: {count} word
      one: 'كلمة واحدة',
      // two: {count} words
      two: 'كلمتان',
      // few: {count} words
      few: '{count} كلمات',
      // many: {count} words
      many: '{count} كلمة',
      // other: {count} words
      other: '{count} كلمة',
    },
    // {pages} • {size}
    summary: '{pages} • {size}',
    // {words} • {percent}% average confidence
    stats: '{words} • متوسط الثقة {percent}%',
    // Copy all text
    copyAll: 'نسخ كل النص',
    // Copied
    copied: 'تم النسخ',
    // Run OCR again
    runAgain: 'إعادة تشغيل OCR',
    // Run OCR ({pages})
    run: 'تشغيل OCR ({pages})',
  },
  steps: {
    // Choose at least one language.
    noLanguage: 'اختر لغة واحدة على الأقل.',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'تعذّرت قراءة «{name}». جرّب إعادة حفظها بصيغة JPG أو PNG.',
    // Preparing images…
    preparing: 'جارٍ تحضير الصور…',
    // Loading the OCR engine…
    loadingEngine: 'جارٍ تحميل محرّك OCR…',
    // Loading the OCR engine… {percent}%
    loadingCore: 'جارٍ تحميل محرّك OCR… {percent}%',
    // Loading the language model… {percent}%
    loadingLanguage: 'جارٍ تحميل نموذج اللغة… {percent}%',
    // Starting the OCR engine… {percent}%
    startingEngine: 'جارٍ تشغيل محرّك OCR… {percent}%',
    // Recognizing page {page} of {total}…
    recognizing: 'جارٍ التعرّف على الصفحة {page} من {total}…',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText:
      'كل الصفحات تحتوي على نص بالفعل، فلم يكن هناك ما يُتعرَّف عليه. اختر «تشغيل OCR على كل صفحة» لإعادة التنفيذ.',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText:
      'تعذّر التعرّف على أي نص. تحقق من اختيار اللغة، ومن أن الصفحات مستقيمة وغير ضبابية أكثر من اللازم.',
    // Adding the searchable text layer…
    addingLayer: 'جارٍ إضافة طبقة النص القابلة للبحث…',
    recognisedDetail: {
      // zero: {count} pages recognised
      zero: 'تم التعرّف على {count} صفحة',
      // one: {count} page recognised
      one: 'تم التعرّف على صفحة واحدة',
      // two: {count} pages recognised
      two: 'تم التعرّف على صفحتين',
      // few: {count} pages recognised
      few: 'تم التعرّف على {count} صفحات',
      // many: {count} pages recognised
      many: 'تم التعرّف على {count} صفحة',
      // other: {count} pages recognised
      other: 'تم التعرّف على {count} صفحة',
    },
  },
  pages: {
    // Pages
    title: 'الصفحات',
    // Page {page}
    page: 'الصفحة {page}',
    // no text
    noText: 'بلا نص',
    // has text
    hasText: 'تحتوي على نص',
    // failed
    failed: 'فشلت',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: 'تظهر المعاينة عند بدء التعرّف.',
    // ≥ 90% confident
    high: 'ثقة 90% فأكثر',
    // 70–90%
    medium: '70–90%',
    // < 70% — check
    low: 'أقل من 70% — تحقق',
    // {text} — {percent}%
    word: '{text} — {percent}%',
  },
  text: {
    // Recognised text
    title: 'النص المُتعرَّف عليه',
    // Text scope
    scope: 'نطاق النص',
    // Page {page}
    thisPage: 'الصفحة {page}',
    // All pages
    allPages: 'جميع الصفحات',
    // This page already has text.
    skippedPlaceholder: 'تحتوي هذه الصفحة على نص بالفعل.',
    // Run OCR to see the text here.
    emptyPlaceholder: 'شغّل OCR لعرض النص هنا.',
    // Download text (.txt)
    download: 'تنزيل النص (.txt)',
    // --- Page {page} ---
    pageMarker: '--- الصفحة {page} ---',
  },
  result: {
    // Searchable PDF
    title: 'ملف PDF قابل للبحث',
    // Your searchable PDF is ready
    ready: 'ملف PDF القابل للبحث جاهز',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary: '{words} في {seconds} ث. تبدو الصفحات كما هي؛ ويمكن الآن البحث في النص وتحديده ونسخه.',
  },
};

export default ocr;
