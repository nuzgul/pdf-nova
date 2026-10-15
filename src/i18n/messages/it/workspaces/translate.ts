import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: 'Scegli un PDF',
  run: {
    translate: {
      // one: Translate {count} page into {language}
      one: 'Traduci {count} pagina in {language}',
      // other: Translate {count} pages into {language}
      other: 'Traduci {count} pagine in {language}',
    },
    // Translate again
    again: 'Traduci di nuovo',
    // Continue translating
    continue: 'Continua la traduzione',
    progress: {
      // one: Translated {done} of {count} page…
      one: 'Pagine tradotte: {done} di {count}…',
      // other: Translated {done} of {count} pages…
      other: 'Pagine tradotte: {done} di {count}…',
    },
  },
  settings: {
    // Translation settings
    title: 'Impostazioni di traduzione',
    // Translate into
    into: 'Traduci in',
    // Translate from
    from: 'Traduci da',
    // Detect automatically
    auto: 'Rileva automaticamente',
    // Pages
    pages: 'Pagine',
    // Pages to translate
    pagesToTranslate: 'Pagine da tradurre',
    // All pages ({count})
    allPages: 'Tutte le pagine ({count})',
    // All pages
    allPagesNoCount: 'Tutte le pagine',
    // Custom range
    range: 'Intervallo personalizzato',
    // Page range
    rangeLabel: 'Intervallo di pagine',
    // e.g. 1-{end}
    rangeExample: 'es. 1-{end}',
    // e.g. 1
    rangeExampleOne: 'es. 1',
    // Pages {pages}
    rangeHint: 'Pagine {pages}',
    // {pages} with text • {characters}
    withText: '{pages} con testo • {characters}',
    pagesWithText: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    characters: {
      // one: {count} character
      one: '{count} carattere',
      // other: {count} characters
      other: '{count} caratteri',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy:
      'Il testo viene letto nel tuo browser. Solo quel testo — non il file — viene inviato al nostro fornitore di IA (Anthropic) per tradurlo. Titoli, paragrafi ed elenchi vengono mantenuti; l’impaginazione, le immagini e le tabelle non vengono ricreate. La traduzione automatica può essere errata: fai verificare i documenti importanti da un traduttore qualificato.',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial:
      '{message} Le pagine già tradotte vengono mantenute — seleziona “Continua la traduzione” per completare.',
    // The text of this PDF could not be read.
    unreadable: 'Impossibile leggere il testo di questo PDF.',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned:
      'Non è stato trovato testo selezionabile: queste pagine sembrano scansioni. Esegui prima {ocr}, poi traduci il risultato.',
    // OCR PDF
    scannedLink: 'OCR PDF',
  },
  done: {
    // Translated into {language}
    into: 'Tradotto in {language}',
    // Translated from {source} into {language}
    fromInto: 'Tradotto da {source} in {language}',
    // Download Word
    downloadWord: 'Scarica Word',
    // Download text
    downloadText: 'Scarica il testo',
    // Copy
    copy: 'Copia',
    // Copied
    copied: 'Copiato',
    // Translation ({language})
    docxTitle: 'Traduzione ({language})',
  },
  review: {
    // Side-by-side review
    title: 'Revisione affiancata',
    // Reading the text on this device… {percent}%
    reading: 'Lettura del testo su questo dispositivo… {percent}%',
    // Nothing to show.
    nothing: 'Niente da mostrare.',
    // Page {page}
    page: 'Pagina {page}',
    // Original
    original: 'Originale',
    // No text on this page.
    noText: 'Nessun testo in questa pagina.',
    // Translating…
    translating: 'Traduzione in corso…',
    // The translation appears here.
    waiting: 'La traduzione compare qui.',
  },
};

export default translate;
