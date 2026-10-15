import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: 'PDF di origine',
    // Choose a PDF
    choose: 'Scegli un PDF',
  },
  ocr: {
    // Recognize Text & Download
    run: 'Riconosci il testo e scarica',
    // Recognizing text…
    step: 'Riconoscimento del testo in corso…',
    // Options
    options: 'Opzioni',
    // Document languages (up to 3)
    languages: 'Lingue del documento (fino a 3)',
    // Skip pages that already have text
    skipText: 'Salta le pagine che contengono già testo',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint:
      'Viene riconosciuto solo il testo delle pagine scansionate; il testo digitale non viene toccato.',
  },
  repair: {
    // Repair & Download
    run: 'Ripara e scarica',
    // Rebuilding the file…
    step: 'Ricostruzione del file in corso…',
  },
  languages: {
    // English
    eng: 'Inglese',
    // German
    deu: 'Tedesco',
    // French
    fra: 'Francese',
    // Spanish
    spa: 'Spagnolo',
    // Italian
    ita: 'Italiano',
    // Portuguese
    por: 'Portoghese',
    // Dutch
    nld: 'Olandese',
    // Polish
    pol: 'Polacco',
    // Turkish
    tur: 'Turco',
    // Russian
    rus: 'Russo',
    // Ukrainian
    ukr: 'Ucraino',
    // Arabic
    ara: 'Arabo',
    // Hindi
    hin: 'Hindi',
    // Japanese
    jpn: 'Giapponese',
    // Korean
    kor: 'Coreano',
    // Chinese (Simplified)
    chi_sim: 'Cinese (semplificato)',
  },
};

export default cloudProcess;
