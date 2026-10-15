import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: 'تحويل {pages} إلى PowerPoint',
  settings: {
    // Slides
    slides: 'الشرائح',
    // Slide content
    content: 'محتوى الشريحة',
    // Editable text
    editable: 'نص قابل للتحرير',
    // Exact look
    exact: 'المظهر الدقيق',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint:
      'يتحول النص إلى مربعات نص يمكنك تحريرها، بالحجم والسماكة واللون الأصليين. تبقى الصور والأشكال والخلفيات صورة واحدة خلفها.',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint: 'تتحول كل صفحة إلى صورة على شريحتها. تبدو مطابقة تمامًا لملف PDF لكن لا يمكن تحرير النص.',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: 'تأخذ الشرائح حجم الصفحة الأولى. تُستبدل الخطوط المضمّنة في PDF بأقرب خط مثبّت مع PowerPoint، لذلك قد تختلف عروض الأسطر قليلًا. لا تُعاد بناء المخططات والجداول ككائنات PowerPoint. تحتاج الصفحات الممسوحة ضوئيًا إلى {ocr} قبل أن يمكن تحرير نصها.',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: 'تعذّر التحقق من العرض التقديمي، لذلك لم يُحفظ.',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: 'جارٍ إنشاء الشريحة {slide} من {total}…',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '{slides} • {textBoxes}',
    slides: {
      // zero: {count} slides
      zero: '{count} شريحة',
      // one: {count} slide
      one: 'شريحة واحدة',
      // two: {count} slides
      two: 'شريحتان',
      // few: {count} slides
      few: '{count} شرائح',
      // many: {count} slides
      many: '{count} شريحة',
      // other: {count} slides
      other: '{count} شريحة',
    },
    textBoxes: {
      // zero: {count} text boxes
      zero: '{count} مربع نص',
      // one: {count} text box
      one: 'مربع نص واحد',
      // two: {count} text boxes
      two: 'مربعا نص',
      // few: {count} text boxes
      few: '{count} مربعات نص',
      // many: {count} text boxes
      many: '{count} مربع نص',
      // other: {count} text boxes
      other: '{count} مربع نص',
    },
    imageOnly: {
      // zero: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      zero: 'لا تحتوي الصفحات {pages} على نص قابل للتحرير وتم الاحتفاظ بها كصور. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: 'لا تحتوي الصفحة {pages} على نص قابل للتحرير وتم الاحتفاظ بها كصورة. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
      // two: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      two: 'لا تحتوي الصفحتان {pages} على نص قابل للتحرير وتم الاحتفاظ بهما كصورتين. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
      // few: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      few: 'لا تحتوي الصفحات {pages} على نص قابل للتحرير وتم الاحتفاظ بها كصور. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
      // many: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      many: 'لا تحتوي الصفحات {pages} على نص قابل للتحرير وتم الاحتفاظ بها كصور. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other:
        'لا تحتوي الصفحات {pages} على نص قابل للتحرير وتم الاحتفاظ بها كصور. للصفحات الممسوحة ضوئيًا، شغّل {ocr} أولًا.',
    },
  },
  outline: {
    // Slide outline
    title: 'مخطط الشرائح',
    // {width} × {height} slides
    size: 'شرائح {width} × {height}',
    // Slide {slide}
    slide: 'الشريحة {slide}',
    // Picture only
    pictureOnly: 'صورة فقط',
    // Converted by the server; open the presentation to review it.
    server: 'حوّله الخادم؛ افتح العرض التقديمي لمراجعته.',
    // Every slide is a picture of its page.
    exactDone: 'كل شريحة هي صورة لصفحتها.',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty: 'بعد التحويل، تُعرض هنا مربعات النص في الشرائح الأولى لتتحقق منها.',
  },
};

export default pdfToPowerpoint;
