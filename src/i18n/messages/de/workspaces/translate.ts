import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/translate.ts). Missing or '' keys fall back to English. */
const translate: DeepPartial<WorkspaceMessages['translate']> = {
  // Choose a PDF
  choose: 'PDF auswählen',
  run: {
    translate: {
      // one: Translate {count} page into {language}
      one: '{count} Seite nach {language} übersetzen',
      // other: Translate {count} pages into {language}
      other: '{count} Seiten nach {language} übersetzen',
    },
    // Translate again
    again: 'Erneut übersetzen',
    // Continue translating
    continue: 'Übersetzung fortsetzen',
    progress: {
      // one: Translated {done} of {count} page…
      one: '{done} von {count} Seite übersetzt …',
      // other: Translated {done} of {count} pages…
      other: '{done} von {count} Seiten übersetzt …',
    },
  },
  settings: {
    // Translation settings
    title: 'Übersetzungseinstellungen',
    // Translate into
    into: 'Übersetzen nach',
    // Translate from
    from: 'Übersetzen von',
    // Detect automatically
    auto: 'Automatisch erkennen',
    // Pages
    pages: 'Seiten',
    // Pages to translate
    pagesToTranslate: 'Zu übersetzende Seiten',
    // All pages ({count})
    allPages: 'Alle Seiten ({count})',
    // All pages
    allPagesNoCount: 'Alle Seiten',
    // Custom range
    range: 'Eigener Bereich',
    // Page range
    rangeLabel: 'Seitenbereich',
    // e.g. 1-{end}
    rangeExample: 'z. B. 1-{end}',
    // e.g. 1
    rangeExampleOne: 'z. B. 1',
    // Pages {pages}
    rangeHint: 'Seiten {pages}',
    // {pages} with text • {characters}
    withText: '{pages} mit Text • {characters}',
    pagesWithText: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    characters: {
      // one: {count} character
      one: '{count} Zeichen',
      // other: {count} characters
      other: '{count} Zeichen',
    },
    // The text is read in your browser. Only that text — not the file — is sent to our AI provider (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures and tables are not recreated. Machine translation can be wrong: have important documents checked by a qualified translator.
    privacy:
      'Der Text wird in Ihrem Browser gelesen. Nur dieser Text – nicht die Datei – wird zur Übersetzung an unseren KI-Anbieter (Anthropic) gesendet. Überschriften, Absätze und Listen bleiben erhalten; das Seitenlayout, Bilder und Tabellen werden nicht nachgebildet. Maschinelle Übersetzungen können fehlerhaft sein: Lassen Sie wichtige Dokumente von einem qualifizierten Übersetzer prüfen.',
  },
  notices: {
    // {message} The pages already translated are kept — select “Continue translating” to finish.
    partial:
      '{message} Die bereits übersetzten Seiten bleiben erhalten – wählen Sie „Übersetzung fortsetzen“, um den Vorgang abzuschließen.',
    // The text of this PDF could not be read.
    unreadable: 'Der Text dieses PDFs konnte nicht gelesen werden.',
    // No selectable text was found — these pages look like scans. Run {ocr} first, then translate the result.
    scanned:
      'Es wurde kein auswählbarer Text gefunden – diese Seiten sehen nach Scans aus. Führen Sie zuerst {ocr} aus und übersetzen Sie dann das Ergebnis.',
    // OCR PDF
    scannedLink: 'OCR PDF',
  },
  done: {
    // Translated into {language}
    into: 'Nach {language} übersetzt',
    // Translated from {source} into {language}
    fromInto: 'Von {source} nach {language} übersetzt',
    // Download Word
    downloadWord: 'Word herunterladen',
    // Download text
    downloadText: 'Text herunterladen',
    // Copy
    copy: 'Kopieren',
    // Copied
    copied: 'Kopiert',
    // Translation ({language})
    docxTitle: 'Übersetzung ({language})',
  },
  review: {
    // Side-by-side review
    title: 'Gegenüberstellung',
    // Reading the text on this device… {percent}%
    reading: 'Text wird auf diesem Gerät gelesen … {percent} %',
    // Nothing to show.
    nothing: 'Nichts anzuzeigen.',
    // Page {page}
    page: 'Seite {page}',
    // Original
    original: 'Original',
    // No text on this page.
    noText: 'Kein Text auf dieser Seite.',
    // Translating…
    translating: 'Wird übersetzt …',
    // The translation appears here.
    waiting: 'Die Übersetzung erscheint hier.',
  },
};

export default translate;
