import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: 'Quell-PDF',
    // Choose a PDF
    choose: 'PDF auswählen',
  },
  ocr: {
    // Recognize Text & Download
    run: 'Text erkennen & herunterladen',
    // Recognizing text…
    step: 'Text wird erkannt …',
    // Options
    options: 'Optionen',
    // Document languages (up to 3)
    languages: 'Dokumentsprachen (bis zu 3)',
    // Skip pages that already have text
    skipText: 'Seiten mit vorhandenem Text überspringen',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint: 'Nur gescannte Seiten werden erkannt; digitaler Text bleibt unverändert.',
  },
  repair: {
    // Repair & Download
    run: 'Reparieren & herunterladen',
    // Rebuilding the file…
    step: 'Datei wird neu aufgebaut …',
  },
  languages: {
    // English
    eng: 'Englisch',
    // German
    deu: 'Deutsch',
    // French
    fra: 'Französisch',
    // Spanish
    spa: 'Spanisch',
    // Italian
    ita: 'Italienisch',
    // Portuguese
    por: 'Portugiesisch',
    // Dutch
    nld: 'Niederländisch',
    // Polish
    pol: 'Polnisch',
    // Turkish
    tur: 'Türkisch',
    // Russian
    rus: 'Russisch',
    // Ukrainian
    ukr: 'Ukrainisch',
    // Arabic
    ara: 'Arabisch',
    // Hindi
    hin: 'Hindi',
    // Japanese
    jpn: 'Japanisch',
    // Korean
    kor: 'Koreanisch',
    // Chinese (Simplified)
    chi_sim: 'Chinesisch (vereinfacht)',
  },
};

export default cloudProcess;
