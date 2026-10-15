import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: 'Elegir un PDF',
  run: {
    translate: {
      // one: Translate {count} page into {language}
      one: 'Traducir {count} página a {language}',
      // other: Translate {count} pages into {language}
      other: 'Traducir {count} páginas a {language}',
    },
    // Translate again
    again: 'Traducir de nuevo',
    // Continue translating
    continue: 'Continuar la traducción',
    progress: {
      // one: Translated {done} of {count} page…
      one: 'Traducida {done} de {count} página…',
      // other: Translated {done} of {count} pages…
      other: 'Traducidas {done} de {count} páginas…',
    },
  },
  settings: {
    // Translation settings
    title: 'Ajustes de traducción',
    // Translate into
    into: 'Traducir a',
    // Translate from
    from: 'Traducir desde',
    // Detect automatically
    auto: 'Detectar automáticamente',
    // Pages
    pages: 'Páginas',
    // Pages to translate
    pagesToTranslate: 'Páginas que traducir',
    // All pages ({count})
    allPages: 'Todas las páginas ({count})',
    // All pages
    allPagesNoCount: 'Todas las páginas',
    // Custom range
    range: 'Intervalo personalizado',
    // Page range
    rangeLabel: 'Intervalo de páginas',
    // e.g. 1-{end}
    rangeExample: 'p. ej., 1-{end}',
    // e.g. 1
    rangeExampleOne: 'p. ej., 1',
    // Pages {pages}
    rangeHint: 'Páginas {pages}',
    // {pages} with text • {characters}
    withText: '{pages} con texto • {characters}',
    pagesWithText: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    characters: {
      // one: {count} character
      one: '{count} carácter',
      // other: {count} characters
      other: '{count} caracteres',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy:
      'El texto se lee en su navegador. Solo ese texto —no el archivo— se envía a nuestro proveedor de IA (Anthropic) para traducirlo. Se conservan los encabezados, los párrafos y las listas; no se recrean el diseño de página, las imágenes ni las tablas. La traducción automática puede contener errores: haga revisar los documentos importantes por un traductor cualificado.',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial:
      '{message} Se conservan las páginas ya traducidas: seleccione «Continuar la traducción» para terminar.',
    // The text of this PDF could not be read.
    unreadable: 'No se ha podido leer el texto de este PDF.',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned:
      'No se ha encontrado texto seleccionable: estas páginas parecen escaneos. Ejecute antes {ocr} y luego traduzca el resultado.',
    // OCR PDF
    scannedLink: 'OCR de PDF',
  },
  done: {
    // Translated into {language}
    into: 'Traducido a {language}',
    // Translated from {source} into {language}
    fromInto: 'Traducido de {source} a {language}',
    // Download Word
    downloadWord: 'Descargar Word',
    // Download text
    downloadText: 'Descargar texto',
    // Copy
    copy: 'Copiar',
    // Copied
    copied: 'Copiado',
    // Translation ({language})
    docxTitle: 'Traducción ({language})',
  },
  review: {
    // Side-by-side review
    title: 'Revisión en paralelo',
    // Reading the text on this device… {percent}%
    reading: 'Leyendo el texto en este dispositivo… {percent}%',
    // Nothing to show.
    nothing: 'No hay nada que mostrar.',
    // Page {page}
    page: 'Página {page}',
    // Original
    original: 'Original',
    // No text on this page.
    noText: 'No hay texto en esta página.',
    // Translating…
    translating: 'Traduciendo…',
    // The translation appears here.
    waiting: 'La traducción aparece aquí.',
  },
};

export default translate;
