import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: '{pages} in Word konvertieren',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: 'Es wird nichts hochgeladen. Am besten für Textdokumente.',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote:
      'Lädt das PDF auf unseren Konvertierungsserver hoch, für Tabellen, Spalten und ein exaktes Layout. Das gesamte Dokument wird konvertiert.',
    // e.g. 1-{last}, {end}
    example: 'z. B. 1-{last}, {end}',
    // Include images
    images: 'Bilder einbeziehen',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: 'Im PDF eingebettete Bilder werden in Lesereihenfolge in das Dokument kopiert.',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: 'Auf diesem Gerät wird der Text als bearbeitbare Absätze, Überschriften, Listen sowie fetter und kursiver Text neu aufgebaut. Tabellen, Textfarben, mehrspaltige Layouts und exakte Positionen werden nicht übernommen. Gescannte Seiten benötigen zuerst {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText:
      'Es wurde kein auswählbarer Text gefunden – diese Seiten sehen nach Scans aus. Führen Sie zuerst OCR PDF aus und konvertieren Sie das Ergebnis dann in Word.',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid:
      'Die Word-Datei konnte nicht überprüft werden und wurde daher nicht gespeichert. Bitte versuchen Sie es erneut.',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: 'Seite {page} von {total} wird neu aufgebaut …',
    // Checking the Word file…
    checking: 'Word-Datei wird überprüft …',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '{pages} • {paragraphs}',
    // {pages} • {paragraphs} • {images}
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: {
      // one: {count} paragraph
      one: '{count} Absatz',
      // other: {count} paragraphs
      other: '{count} Absätze',
    },
    images: {
      // one: {count} image
      one: '{count} Bild',
      // other: {count} images
      other: '{count} Bilder',
    },
    scanned: {
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: 'Seite {pages} enthielt keinen auswählbaren Text. Führen Sie zuerst {ocr} aus, um sie bearbeitbar zu machen.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other:
        'Die Seiten {pages} enthielten keinen auswählbaren Text. Führen Sie zuerst {ocr} aus, um sie bearbeitbar zu machen.',
    },
    scannedPictures: {
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: 'Seite {pages} enthielt keinen auswählbaren Text (nur ihre Bilder wurden kopiert). Führen Sie zuerst {ocr} aus, um sie bearbeitbar zu machen.',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other:
        'Die Seiten {pages} enthielten keinen auswählbaren Text (nur ihre Bilder wurden kopiert). Führen Sie zuerst {ocr} aus, um sie bearbeitbar zu machen.',
    },
  },
  source: {
    // Source
    title: 'Quelle',
    // Preview of page {page}
    alt: 'Vorschau von Seite {page}',
  },
  outline: {
    // Document structure
    title: 'Dokumentstruktur',
    // Rebuilt document structure
    list: 'Neu aufgebaute Dokumentstruktur',
    // H1
    heading1: 'H1',
    // H2
    heading2: 'H2',
    // ¶
    paragraph: '¶',
    // •
    bullet: '•',
    // IMG
    imageTag: 'BILD',
    // Image
    image: 'Bild',
    // … and {count} more
    more: '… und {count} weitere',
    // Converted by the server; open the DOCX to review it.
    server: 'Vom Server konvertiert; öffnen Sie die DOCX-Datei, um sie zu prüfen.',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty:
      'Nach der Konvertierung werden hier die im PDF gefundenen Überschriften, Absätze, Listenelemente und Bilder aufgelistet.',
  },
};

export default pdfToWord;
