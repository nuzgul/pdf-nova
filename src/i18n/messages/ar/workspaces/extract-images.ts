import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/extract-images.ts). Missing or '' keys fall back to English. */
const extractImages: DeepPartial<WorkspaceMessages['extract-images']> = {
  // Extract images
  run: 'استخراج الصور',
  settings: {
    // Extraction settings
    title: 'إعدادات الاستخراج',
    // Pages to read
    pagesLabel: 'الصفحات المراد قراءتها',
    // Hide pictures smaller than
    minSize: 'إخفاء الصور الأصغر من',
    // px
    minSizeUnit: 'px',
    // Applies to the shorter side. Icons and bullets are often tiny pictures.
    minSizeHint: 'ينطبق على الضلع الأقصر. غالبًا ما تكون الأيقونات والنقاط صورًا صغيرة جدًا.',
    // JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss. Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved as PNG; transparency is kept. Pictures drawn inline in a page's content, and vector graphics, are not extracted.
    info: 'تُحفظ صور JPEG تمامًا كما هي مخزَّنة في ملف PDF — دون إعادة ترميز ودون أي فقد في الجودة. أما كل ما عداها (الممسوحات ضوئيًا والرسومات وCMYK والألوان المفهرسة والصور المقنَّعة) فيُفك ترميزه ويُحفظ بصيغة PNG؛ وتبقى الشفافية. لا تُستخرج الصور المرسومة مضمّنة في محتوى الصفحة، ولا الرسومات المتجهة.',
  },
  // Choose the pages and select {run}. Every picture stored in the PDF is listed here to preview and download.
  intro: 'اختر الصفحات ثم اضغط {run}. تُعرض هنا كل صورة مخزَّنة في ملف PDF للمعاينة والتنزيل.',
  found: {
    // Images found
    title: 'الصور التي عُثر عليها',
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
    withHidden: {
      // zero: {images} ({count} smaller than {min} px hidden)
      zero: '{images} (أُخفيت {count} صورة أصغر من {min} px)',
      // one: {images} ({count} smaller than {min} px hidden)
      one: '{images} (أُخفيت صورة واحدة أصغر من {min} px)',
      // two: {images} ({count} smaller than {min} px hidden)
      two: '{images} (أُخفيت صورتان أصغر من {min} px)',
      // few: {images} ({count} smaller than {min} px hidden)
      few: '{images} (أُخفيت {count} صور أصغر من {min} px)',
      // many: {images} ({count} smaller than {min} px hidden)
      many: '{images} (أُخفيت {count} صورة أصغر من {min} px)',
      // other: {images} ({count} smaller than {min} px hidden)
      other: '{images} (أُخفيت {count} صورة أصغر من {min} px)',
    },
    // The pictures of this PDF could not be copied as they are stored (the file is encrypted without an open password, or its structure is unusual). They were decoded and saved as PNG instead, so JPEGs are no longer byte for byte the originals.
    reencoded:
      'تعذّر نسخ صور ملف PDF هذا كما هي مخزَّنة (الملف مشفّر دون كلمة مرور للفتح، أو أن بنيته غير معتادة). فُكَّ ترميزها وحُفظت بصيغة PNG بدلًا من ذلك، لذلك لم تعد صور JPEG مطابقة للأصل بايتًا ببايت.',
    // Reading stopped early to stay within your browser's memory. Run it again for the remaining pages with a custom page range.
    truncated:
      'توقفت القراءة مبكرًا للبقاء ضمن ذاكرة متصفحك. شغّلها مرة أخرى للصفحات المتبقية بنطاق صفحات مخصص.',
    skipped: {
      // zero: {count} pictures could not be extracted:
      zero: 'تعذّر استخراج {count} صورة:',
      // one: {count} picture could not be extracted:
      one: 'تعذّر استخراج صورة واحدة:',
      // two: {count} pictures could not be extracted:
      two: 'تعذّر استخراج صورتين:',
      // few: {count} pictures could not be extracted:
      few: 'تعذّر استخراج {count} صور:',
      // many: {count} pictures could not be extracted:
      many: 'تعذّر استخراج {count} صورة:',
      // other: {count} pictures could not be extracted:
      other: 'تعذّر استخراج {count} صورة:',
    },
    // {width} × {height} px, {pages}: {reason}
    skippedSized: '{width} × {height} px، {pages}: {reason}',
    // {pages}: {reason}
    skippedUnsized: '{pages}: {reason}',
    pages: {
      // zero: {count} pages {list}
      zero: '{count} صفحة {list}',
      // one: {count} page {list}
      one: 'صفحة واحدة {list}',
      // two: {count} pages {list}
      two: 'صفحتان {list}',
      // few: {count} pages {list}
      few: '{count} صفحات {list}',
      // many: {count} pages {list}
      many: '{count} صفحة {list}',
      // other: {count} pages {list}
      other: '{count} صفحة {list}',
    },
    // No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.
    none: 'لم يُعثر على صور في هذه الصفحات. لا تحتوي الصفحات المكوّنة من نص ورسومات متجهة فقط على أي صور؛ أما الصفحة الممسوحة ضوئيًا فتحتوي على صورة واحدة للصفحة كلها.',
    // Every picture found is smaller than {min} px. Lower the size limit to see them.
    allSmall: 'جميع الصور التي عُثر عليها أصغر من {min} px. خفّض حد الحجم لعرضها.',
    // Select all
    selectAll: 'تحديد الكل',
    // Select none
    selectNone: 'إلغاء تحديد الكل',
    // Download image
    downloadOne: 'تنزيل الصورة',
    downloadMany: {
      // zero: Download {count} images (ZIP)
      zero: 'تنزيل {count} صورة (ZIP)',
      // one: Download {count} image (ZIP)
      one: 'تنزيل صورة واحدة (ZIP)',
      // two: Download {count} images (ZIP)
      two: 'تنزيل صورتين (ZIP)',
      // few: Download {count} images (ZIP)
      few: 'تنزيل {count} صور (ZIP)',
      // many: Download {count} images (ZIP)
      many: 'تنزيل {count} صورة (ZIP)',
      // other: Download {count} images (ZIP)
      other: 'تنزيل {count} صورة (ZIP)',
    },
    // Show more ({count} left)
    showMore: 'عرض المزيد (متبقٍ {count})',
  },
  card: {
    // Image {number}, {width} by {height} pixels
    alt: 'الصورة {number}، بأبعاد {width} × {height} بكسل',
    // Select image {number}
    select: 'تحديد الصورة {number}',
    // Image {number}
    title: 'الصورة {number}',
    // {width} × {height} px • {size}
    size: '{width} × {height} px • {size}',
    pages: {
      // zero: {count} Pages {list}
      zero: '{count} صفحة {list}',
      // one: {count} Page {list}
      one: 'صفحة واحدة {list}',
      // two: {count} Pages {list}
      two: 'صفحتان {list}',
      // few: {count} Pages {list}
      few: '{count} صفحات {list}',
      // many: {count} Pages {list}
      many: '{count} صفحة {list}',
      // other: {count} Pages {list}
      other: '{count} صفحة {list}',
    },
    // JPG, as stored in the PDF
    original: 'JPG، كما هي مخزَّنة في ملف PDF',
    // PNG from {source}
    converted: 'PNG من {source}',
    // Download {name}
    download: 'تنزيل {name}',
  },
  colors: {
    // RGB
    rgb: 'RGB',
    // Black and white
    blackWhite: 'أبيض وأسود',
    // Grayscale
    grayscale: 'تدرّج رمادي',
    // CMYK → RGB
    cmyk: 'CMYK ← RGB',
    // Indexed colours → RGB
    indexed: 'ألوان مفهرسة ← RGB',
    // Spot colours → RGB
    spot: 'ألوان خاصة (Spot) ← RGB',
  },
  sources: {
    // Stencil mask
    stencil: 'قناع الاستنسل',
    // Uncompressed
    uncompressed: 'غير مضغوط',
    // Image
    image: 'صورة',
  },
  notes: {
    // Stencil mask: painted in the page colour, saved as black on white.
    stencil: 'قناع الاستنسل: يُرسم بلون الصفحة، ويُحفظ أسود على أبيض.',
    // Transparency is kept.
    transparency: 'تبقى الشفافية.',
  },
  reasons: {
    // Larger than {limit} megapixels, too big to decode in the browser.
    tooLarge: 'أكبر من {limit} ميغابكسل، وهي أكبر من أن تُفك في المتصفح.',
    // This picture could not be decoded.
    decode: 'تعذّر فك ترميز هذه الصورة.',
    // This picture format is not supported.
    unsupported: 'صيغة هذه الصورة غير مدعومة.',
  },
  steps: {
    // Looking for pictures…
    looking: 'جارٍ البحث عن الصور…',
    // Decoding pictures on page {page} of {total}…
    decoding: 'جارٍ فك ترميز الصور في الصفحة {page} من {total}…',
    // Saving pictures…
    saving: 'جارٍ حفظ الصور…',
  },
};

export default extractImages;
