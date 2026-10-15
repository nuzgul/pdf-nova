import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-process.ts). Missing or '' keys fall back to English. */
const cloudProcess: DeepPartial<WorkspaceMessages['cloud-process']> = {
  source: {
    // Source PDF
    title: 'PDF de origen',
    // Choose a PDF
    choose: 'Elegir un PDF',
  },
  ocr: {
    // Recognize Text & Download
    run: 'Reconocer texto y descargar',
    // Recognizing text…
    step: 'Reconociendo el texto…',
    // Options
    options: 'Opciones',
    // Document languages (up to 3)
    languages: 'Idiomas del documento (hasta 3)',
    // Skip pages that already have text
    skipText: 'Omitir las páginas que ya tienen texto',
    // Only scanned pages are recognized; digital text is left untouched.
    skipTextHint: 'Solo se reconocen las páginas escaneadas; el texto digital no se modifica.',
  },
  repair: {
    // Repair & Download
    run: 'Reparar y descargar',
    // Rebuilding the file…
    step: 'Reconstruyendo el archivo…',
  },
  languages: {
    // English
    eng: 'Inglés',
    // German
    deu: 'Alemán',
    // French
    fra: 'Francés',
    // Spanish
    spa: 'Español',
    // Italian
    ita: 'Italiano',
    // Portuguese
    por: 'Portugués',
    // Dutch
    nld: 'Neerlandés',
    // Polish
    pol: 'Polaco',
    // Turkish
    tur: 'Turco',
    // Russian
    rus: 'Ruso',
    // Ukrainian
    ukr: 'Ucraniano',
    // Arabic
    ara: 'Árabe',
    // Hindi
    hin: 'Hindi',
    // Japanese
    jpn: 'Japonés',
    // Korean
    kor: 'Coreano',
    // Chinese (Simplified)
    chi_sim: 'Chino (simplificado)',
  },
};

export default cloudProcess;
