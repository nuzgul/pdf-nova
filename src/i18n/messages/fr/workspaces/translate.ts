import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: 'Choisir un PDF',
  run: {
    translate: {
      // one: Translate {count} page into {language}
      one: 'Traduire {count} page en {language}',
      // other: Translate {count} pages into {language}
      other: 'Traduire {count} pages en {language}',
    },
    // Translate again
    again: 'Traduire à nouveau',
    // Continue translating
    continue: 'Poursuivre la traduction',
    progress: {
      // one: Translated {done} of {count} page…
      one: 'Traduit : {done} sur {count} page…',
      // other: Translated {done} of {count} pages…
      other: 'Traduit : {done} sur {count} pages…',
    },
  },
  settings: {
    // Translation settings
    title: 'Paramètres de traduction',
    // Translate into
    into: 'Traduire en',
    // Translate from
    from: 'Traduire depuis',
    // Detect automatically
    auto: 'Détection automatique',
    // Pages
    pages: 'Pages',
    // Pages to translate
    pagesToTranslate: 'Pages à traduire',
    // All pages ({count})
    allPages: 'Toutes les pages ({count})',
    // All pages
    allPagesNoCount: 'Toutes les pages',
    // Custom range
    range: 'Plage personnalisée',
    // Page range
    rangeLabel: 'Plage de pages',
    // e.g. 1-{end}
    rangeExample: 'p. ex. 1-{end}',
    // e.g. 1
    rangeExampleOne: 'p. ex. 1',
    // Pages {pages}
    rangeHint: 'Pages {pages}',
    // {pages} with text • {characters}
    withText: '{pages} avec texte • {characters}',
    pagesWithText: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    characters: {
      // one: {count} character
      one: '{count} caractère',
      // other: {count} characters
      other: '{count} caractères',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy:
      'Le texte est lu dans votre navigateur. Seul ce texte — et non le fichier — est envoyé à notre fournisseur d’IA (Anthropic) pour être traduit. Les titres, les paragraphes et les listes sont conservés ; la mise en page, les images et les tableaux ne sont pas recréés. Une traduction automatique peut comporter des erreurs : faites vérifier les documents importants par un traducteur qualifié.',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial:
      '{message} Les pages déjà traduites sont conservées : sélectionnez « Poursuivre la traduction » pour terminer.',
    // The text of this PDF could not be read.
    unreadable: 'Le texte de ce PDF n’a pas pu être lu.',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned:
      'Aucun texte sélectionnable n’a été trouvé : ces pages semblent être des scans. Lancez d’abord {ocr}, puis traduisez le résultat.',
    // OCR PDF
    scannedLink: 'OCR PDF',
  },
  done: {
    // Translated into {language}
    into: 'Traduit en {language}',
    // Translated from {source} into {language}
    fromInto: 'Traduit en {language} (langue source : {source})',
    // Download Word
    downloadWord: 'Télécharger en Word',
    // Download text
    downloadText: 'Télécharger en texte',
    // Copy
    copy: 'Copier',
    // Copied
    copied: 'Copié',
    // Translation ({language})
    docxTitle: 'Traduction ({language})',
  },
  review: {
    // Side-by-side review
    title: 'Comparaison côte à côte',
    // Reading the text on this device… {percent}%
    reading: 'Lecture du texte sur cet appareil… {percent} %',
    // Nothing to show.
    nothing: 'Rien à afficher.',
    // Page {page}
    page: 'Page {page}',
    // Original
    original: 'Original',
    // No text on this page.
    noText: 'Aucun texte sur cette page.',
    // Translating…
    translating: 'Traduction en cours…',
    // The translation appears here.
    waiting: 'La traduction apparaîtra ici.',
  },
};

export default translate;
