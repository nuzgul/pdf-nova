import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: 'ملف PDF المصدر',
    // Choose a PDF
    choose: 'اختيار ملف PDF',
  },
  ocr: {
    // Recognize Text & Download
    run: 'التعرّف على النص والتنزيل',
    // Recognizing text…
    step: 'جارٍ التعرّف على النص…',
    // Options
    options: 'الخيارات',
    // Document languages (up to 3)
    languages: 'لغات المستند (حتى 3)',
    // Skip pages that already have text
    skipText: 'تخطّي الصفحات التي تحتوي على نص بالفعل',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint: 'يتم التعرّف على الصفحات الممسوحة ضوئيًا فقط؛ ويُترك النص الرقمي دون تغيير.',
  },
  repair: {
    // Repair & Download
    run: 'إصلاح وتنزيل',
    // Rebuilding the file…
    step: 'جارٍ إعادة بناء الملف…',
  },
  languages: {
    // English
    eng: 'الإنجليزية',
    // German
    deu: 'الألمانية',
    // French
    fra: 'الفرنسية',
    // Spanish
    spa: 'الإسبانية',
    // Italian
    ita: 'الإيطالية',
    // Portuguese
    por: 'البرتغالية',
    // Dutch
    nld: 'الهولندية',
    // Polish
    pol: 'البولندية',
    // Turkish
    tur: 'التركية',
    // Russian
    rus: 'الروسية',
    // Ukrainian
    ukr: 'الأوكرانية',
    // Arabic
    ara: 'العربية',
    // Hindi
    hin: 'الهندية',
    // Japanese
    jpn: 'اليابانية',
    // Korean
    kor: 'الكورية',
    // Chinese (Simplified)
    chi_sim: 'الصينية (المبسّطة)',
  },
};

export default cloudProcess;
