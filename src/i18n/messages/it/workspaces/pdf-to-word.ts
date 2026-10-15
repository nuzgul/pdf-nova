import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: 'Converti {pages} in Word',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: 'Non viene caricato nulla. Ideale per i documenti di testo.',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote:
      'Carica il PDF sul nostro server di conversione per ottenere tabelle, colonne e layout esatto. Viene convertito l’intero documento.',
    // e.g. 1-{last}, {end}
    example: 'es. 1-{last}, {end}',
    // Include images
    images: 'Includi le immagini',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: 'Le immagini incorporate nel PDF vengono copiate nel documento nell’ordine di lettura.',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: 'Su questo dispositivo il testo viene ricostruito in paragrafi, titoli, elenchi e testo in grassetto/corsivo modificabili. Tabelle, colori del testo, layout a più colonne e posizioni esatte non vengono riprodotti. Le pagine scansionate richiedono prima {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText:
      'Non è stato trovato testo selezionabile: queste pagine sembrano scansioni. Esegui prima OCR PDF, poi converti il risultato in Word.',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid: 'Non è stato possibile verificare il file Word, quindi non è stato salvato. Riprova.',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: 'Ricostruzione della pagina {page} di {total}…',
    // Checking the Word file…
    checking: 'Verifica del file Word in corso…',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '{pages} • {paragraphs}',
    // {pages} • {paragraphs} • {images}
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: {
      // one: {count} paragraph
      one: '{count} paragrafo',
      // other: {count} paragraphs
      other: '{count} paragrafi',
    },
    images: {
      // one: {count} image
      one: '{count} immagine',
      // other: {count} images
      other: '{count} immagini',
    },
    scanned: {
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: 'La pagina {pages} non conteneva testo selezionabile. Esegui prima {ocr} per renderla modificabile.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other:
        'Le pagine {pages} non contenevano testo selezionabile. Esegui prima {ocr} per renderle modificabili.',
    },
    scannedPictures: {
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: 'La pagina {pages} non conteneva testo selezionabile (sono state copiate solo le sue immagini). Esegui prima {ocr} per renderla modificabile.',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other:
        'Le pagine {pages} non contenevano testo selezionabile (sono state copiate solo le loro immagini). Esegui prima {ocr} per renderle modificabili.',
    },
  },
  source: {
    // Source
    title: 'Origine',
    // Preview of page {page}
    alt: 'Anteprima della pagina {page}',
  },
  outline: {
    // Document structure
    title: 'Struttura del documento',
    // Rebuilt document structure
    list: 'Struttura del documento ricostruito',
    // H1
    heading1: 'H1',
    // H2
    heading2: 'H2',
    // ¶
    paragraph: '¶',
    // •
    bullet: '•',
    // IMG
    imageTag: 'IMG',
    // Image
    image: 'Immagine',
    // … and {count} more
    more: '… e altri {count}',
    // Converted by the server; open the DOCX to review it.
    server: 'Convertito dal server; apri il file DOCX per controllarlo.',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty:
      'Dopo la conversione, qui vengono elencati i titoli, i paragrafi, le voci di elenco e le immagini trovati nel PDF.',
  },
};

export default pdfToWord;
