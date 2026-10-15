import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: '',
    // Choose a PDF
    choose: '',
  },
  ocr: {
    // Recognize Text & Download
    run: '',
    // Recognizing text…
    step: '',
    // Options
    options: '',
    // Document languages (up to 3)
    languages: '',
    // Skip pages that already have text
    skipText: '',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint: '',
  },
  repair: {
    // Repair & Download
    run: '',
    // Rebuilding the file…
    step: '',
  },
  languages: {
    // English
    eng: '',
    // German
    deu: '',
    // French
    fra: '',
    // Spanish
    spa: '',
    // Italian
    ita: '',
    // Portuguese
    por: '',
    // Dutch
    nld: '',
    // Polish
    pol: '',
    // Turkish
    tur: '',
    // Russian
    rus: '',
    // Ukrainian
    ukr: '',
    // Arabic
    ara: '',
    // Hindi
    hin: '',
    // Japanese
    jpn: '',
    // Korean
    kor: '',
    // Chinese (Simplified)
    chi_sim: '',
  },
};

export default cloudProcess;
