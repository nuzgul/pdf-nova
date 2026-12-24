import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: 'اختيار ملف PDF',
  voice: {
    // Voice and speed
    title: 'الصوت والسرعة',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported:
      'لا يستطيع هذا المتصفح قراءة النص بصوت عالٍ. جرّب إصدارًا حديثًا من Chrome أو Edge أو Safari أو Firefox.',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices:
      'لم يُعثر على أصوات نطق على هذا الجهاز. ثبّت صوتًا لتحويل النص إلى كلام من إعدادات النظام (أو استخدم متصفحًا يتضمن واحدًا)، ثم أعد تحميل هذه الصفحة.',
    // Language
    language: 'اللغة',
    // Voice
    voice: 'الصوت',
    // {name} ({lang})
    option: '{name} ({lang})',
    // {name} ({lang}) — online
    optionOnline: '{name} ({lang}) — عبر الإنترنت',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning:
      'يوفّر متصفحك هذا الصوت عبر الإنترنت. قد يُرسل نص كل جملة إلى مزوّده لنطقه. اختر صوتًا لا يحمل وصف «عبر الإنترنت» لإبقاء ذلك على هذا الجهاز.',
    // Speed
    speed: 'السرعة',
    // {rate}×
    rate: '{rate}×',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: 'يُؤخذ النص من ملف PDF بترتيب القراءة وتنطقه الأصوات المدمجة في متصفحك وجهازك. لا يرفع PDF NOVA مستندك. الصفحات الممسوحة ضوئيًا لا تحتوي على نص — شغّل {ocr} أولًا. عند الاستئناف بعد الإيقاف المؤقت تبدأ الجملة الحالية من جديد.',
  // OCR PDF
  noteOcr: 'OCR لملف PDF',
  // Opening PDF…
  opening: 'جارٍ فتح PDF…',
  // Reading page {done} of {total}…
  progress: 'جارٍ قراءة الصفحة {done} من {total}…',
  // The text could not be extracted from this PDF.
  failed: 'تعذّر استخراج النص من ملف PDF هذا.',
  noText: {
    // No text found
    title: 'لم يُعثر على نص',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: 'يبدو أن ملف PDF هذا مسح ضوئي — صفحاته عبارة عن صور، فلا يوجد ما يمكن قراءته. استخدم «OCR لملف PDF» للتعرّف على النص أولًا.',
    // Go to OCR PDF
    link: 'الانتقال إلى OCR لملف PDF',
  },
  reading: {
    // Reading
    title: 'القراءة',
    // Sentence {index} of {total}
    sentence: 'الجملة {index} من {total}',
    // Playback
    playback: 'التشغيل',
    // Previous sentence
    previousSentence: 'الجملة السابقة',
    // Next sentence
    nextSentence: 'الجملة التالية',
    // Play
    play: 'تشغيل',
    // Pause
    pause: 'إيقاف مؤقت',
    // Resume
    resume: 'استئناف',
    // Stop
    stop: 'إيقاف',
    // Previous page
    previousPage: 'الصفحة السابقة',
    // Next page
    nextPage: 'الصفحة التالية',
    // Page {page} of {count}
    pageOf: 'الصفحة {page} من {count}',
    // Text of page {page}
    textLabel: 'نص الصفحة {page}',
    sentences: {
      // zero: {count} sentences on this page. Select a sentence to continue from there.
      zero: '{count} جملة في هذه الصفحة. اختر جملة لمتابعة القراءة منها.',
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: 'جملة واحدة في هذه الصفحة. اختر الجملة لمتابعة القراءة منها.',
      // two: {count} sentences on this page. Select a sentence to continue from there.
      two: 'جملتان في هذه الصفحة. اختر جملة لمتابعة القراءة منها.',
      // few: {count} sentences on this page. Select a sentence to continue from there.
      few: '{count} جمل في هذه الصفحة. اختر جملة لمتابعة القراءة منها.',
      // many: {count} sentences on this page. Select a sentence to continue from there.
      many: '{count} جملة في هذه الصفحة. اختر جملة لمتابعة القراءة منها.',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '{count} جملة في هذه الصفحة. اختر جملة لمتابعة القراءة منها.',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: 'تعذّر على المتصفح نطق هذا النص. جرّب صوتًا آخر.',
  },
};

export default readAloud;
