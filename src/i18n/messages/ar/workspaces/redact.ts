import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: 'مسح جميع العلامات',
    // Redact & Download
    apply: 'تنقيح وتنزيل',
    applyPages: {
      // zero: Redact {count} pages & Download
      zero: 'تنقيح {count} صفحة والتنزيل',
      // one: Redact {count} page & Download
      one: 'تنقيح صفحة واحدة والتنزيل',
      // two: Redact {count} pages & Download
      two: 'تنقيح صفحتين والتنزيل',
      // few: Redact {count} pages & Download
      few: 'تنقيح {count} صفحات والتنزيل',
      // many: Redact {count} pages & Download
      many: 'تنقيح {count} صفحة والتنزيل',
      // other: Redact {count} pages & Download
      other: 'تنقيح {count} صفحة والتنزيل',
    },
  },
  find: {
    // Find & mark
    title: 'بحث ووضع علامات',
    // Text to find
    label: 'النص المراد البحث عنه',
    // Name, number, phrase…
    placeholder: 'اسم أو رقم أو عبارة…',
    // Find
    button: 'بحث',
    // Detect
    detect: 'اكتشاف',
    presets: {
      // Email addresses
      email: 'عناوين البريد الإلكتروني',
      // Phone numbers
      phone: 'أرقام الهواتف',
      // Card numbers
      card: 'أرقام البطاقات',
    },
    // “{text}”
    quoted: '«{text}»',
    // {label}: page {page} of {total}…
    searching: '{label}: الصفحة {page} من {total}…',
    matches: {
      // zero: {count} matches
      zero: '{count} تطابق',
      // one: {count} match
      one: 'تطابق واحد',
      // two: {count} matches
      two: 'تطابقان',
      // few: {count} matches
      few: '{count} تطابقات',
      // many: {count} matches
      many: '{count} تطابقًا',
      // other: {count} matches
      other: '{count} تطابق',
    },
    // Matches
    listLabel: 'التطابقات',
    // Select none
    selectNone: 'إلغاء تحديد الكل',
    // Select all
    selectAll: 'تحديد الكل',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound:
      'لم يُعثر على شيء في نص ملف PDF. لا تحتوي الصفحات الممسوحة ضوئيًا على نص: ارسم مربعات عليها بدلًا من ذلك.',
    // Page {page}
    matchPage: 'الصفحة {page}',
    markMatches: {
      // zero: Mark {count} matches
      zero: 'وضع علامة على {count} تطابق',
      // one: Mark {count} match
      one: 'وضع علامة على تطابق واحد',
      // two: Mark {count} matches
      two: 'وضع علامة على تطابقين',
      // few: Mark {count} matches
      few: 'وضع علامة على {count} تطابقات',
      // many: Mark {count} matches
      many: 'وضع علامة على {count} تطابقًا',
      // other: Mark {count} matches
      other: 'وضع علامة على {count} تطابق',
    },
    // Mark selected
    markSelected: 'وضع علامة على المحدد',
    // Dismiss
    dismiss: 'إغلاق',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: 'تحقق من كل تطابق في الصفحة قبل التنقيح. يمكنك أيضًا السحب على الصفحة لتحديد أي منطقة.',
  },
  page: {
    // Choose a PDF
    choose: 'اختيار ملف PDF',
    // Opening PDF…
    opening: 'جارٍ فتح PDF…',
    // Drag on the page to mark an area
    dragHint: 'اسحب على الصفحة لتحديد منطقة',
    // Page {page}: drag to mark an area for redaction
    stage: 'الصفحة {page}: اسحب لتحديد منطقة للتنقيح',
    // Remove mark {number}
    removeMark: 'إزالة العلامة {number}',
    // Remove mark {number} ({label})
    removeMarkNamed: 'إزالة العلامة {number} ({label})',
  },
  apply: {
    // Apply
    title: 'تطبيق',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain:
      'تُعاد بنية الصفحات التي عليها علامات كصور تُطلى فيها المناطق المحددة باللون الأسود، وبذلك تُحذف النصوص والصور والرسومات الموجودة تحتها من الملف. ويصبح النص المتبقي فيها غير قابل للتحديد (شغّل «OCR لملف PDF» بعد ذلك إذا احتجت إلى جعله قابلًا للبحث). أما الصفحات الأخرى فلا تتغير.',
    // Quality of redacted pages
    quality: 'جودة الصفحات المنقّحة',
    // Resolution
    resolution: 'الدقة',
    // {value} DPI
    dpi: '{value} DPI',
    // Remove title, author and other properties
    removeMetadata: 'إزالة العنوان والمؤلف وسائر الخصائص',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint: 'تُزال دائمًا الإشارات المرجعية والمرفقات وحقول النماذج والنصوص البرمجية.',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: 'حدّد منطقة واحدة على الأقل للتنقيح.',
    // Flattening page {page} ({index} of {total})…
    flattening: 'جارٍ تسطيح الصفحة {page} ({index} من {total})…',
    // Rebuilding the document…
    rebuilding: 'جارٍ إعادة بناء المستند…',
    // Checking that nothing is left…
    checking: 'جارٍ التحقق من عدم بقاء أي شيء…',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: 'تعذّر التحقق من الملف المنقّح، لذلك لم يُحفظ.',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft: 'ما زال النص موجودًا في إحدى الصفحات المنقّحة، لذلك لم يُحفظ الملف.',
    redactedDetail: {
      // zero: {count} pages redacted
      zero: '{count} صفحة منقّحة',
      // one: {count} page redacted
      one: 'صفحة واحدة منقّحة',
      // two: {count} pages redacted
      two: 'صفحتان منقّحتان',
      // few: {count} pages redacted
      few: '{count} صفحات منقّحة',
      // many: {count} pages redacted
      many: '{count} صفحة منقّحة',
      // other: {count} pages redacted
      other: '{count} صفحة منقّحة',
    },
  },
  result: {
    // Redacted and verified
    title: 'تم التنقيح والتحقق',
    verified: {
      // zero: No text remains on the redacted {count} pages.
      zero: 'لا يتبقى أي نص في {count} صفحة منقّحة.',
      // one: No text remains on the redacted {count} page.
      one: 'لا يتبقى أي نص في الصفحة المنقّحة.',
      // two: No text remains on the redacted {count} pages.
      two: 'لا يتبقى أي نص في الصفحتين المنقّحتين.',
      // few: No text remains on the redacted {count} pages.
      few: 'لا يتبقى أي نص في {count} صفحات منقّحة.',
      // many: No text remains on the redacted {count} pages.
      many: 'لا يتبقى أي نص في {count} صفحة منقّحة.',
      // other: No text remains on the redacted {count} pages.
      other: 'لا يتبقى أي نص في {count} صفحة منقّحة.',
    },
    leftover: {
      // zero: “{value}” still appears on pages {pages} (not marked).
      zero: 'ما زالت العبارة «{value}» تظهر في الصفحات {pages} (بلا علامات).',
      // one: “{value}” still appears on page {pages} (not marked).
      one: 'ما زالت العبارة «{value}» تظهر في الصفحة {pages} (بلا علامات).',
      // two: “{value}” still appears on pages {pages} (not marked).
      two: 'ما زالت العبارة «{value}» تظهر في الصفحتين {pages} (بلا علامات).',
      // few: “{value}” still appears on pages {pages} (not marked).
      few: 'ما زالت العبارة «{value}» تظهر في الصفحات {pages} (بلا علامات).',
      // many: “{value}” still appears on pages {pages} (not marked).
      many: 'ما زالت العبارة «{value}» تظهر في الصفحات {pages} (بلا علامات).',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: 'ما زالت العبارة «{value}» تظهر في الصفحات {pages} (بلا علامات).',
    },
  },
  marks: {
    // Marks ({count})
    title: 'العلامات ({count})',
    // No areas marked yet.
    empty: 'لم يتم تحديد أي مناطق بعد.',
    // Marked areas
    listLabel: 'المناطق المحددة',
    // Area {number}
    area: 'المنطقة {number}',
    // Page {page} · {label}
    row: 'الصفحة {page} · {label}',
    // Remove
    remove: 'إزالة',
    // Remove mark on page {page}
    removeOnPage: 'إزالة العلامة في الصفحة {page}',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: 'إزالة العلامة في الصفحة {page} ({label})',
  },
};

export default redact;
