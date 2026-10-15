import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: 'PDF source',
    // Choose a PDF
    choose: 'Choisir un PDF',
  },
  ocr: {
    // Recognize Text & Download
    run: 'Reconnaître le texte et télécharger',
    // Recognizing text…
    step: 'Reconnaissance du texte…',
    // Options
    options: 'Options',
    // Document languages (up to 3)
    languages: 'Langues du document (3 maximum)',
    // Skip pages that already have text
    skipText: 'Ignorer les pages qui contiennent déjà du texte',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint: 'Seules les pages numérisées sont reconnues ; le texte numérique n’est pas modifié.',
  },
  repair: {
    // Repair & Download
    run: 'Réparer et télécharger',
    // Rebuilding the file…
    step: 'Reconstruction du fichier…',
  },
  languages: {
    // English
    eng: 'Anglais',
    // German
    deu: 'Allemand',
    // French
    fra: 'Français',
    // Spanish
    spa: 'Espagnol',
    // Italian
    ita: 'Italien',
    // Portuguese
    por: 'Portugais',
    // Dutch
    nld: 'Néerlandais',
    // Polish
    pol: 'Polonais',
    // Turkish
    tur: 'Turc',
    // Russian
    rus: 'Russe',
    // Ukrainian
    ukr: 'Ukrainien',
    // Arabic
    ara: 'Arabe',
    // Hindi
    hin: 'Hindi',
    // Japanese
    jpn: 'Japonais',
    // Korean
    kor: 'Coréen',
    // Chinese (Simplified)
    chi_sim: 'Chinois (simplifié)',
  },
};

export default cloudProcess;
