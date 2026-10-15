import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: 'Convertir {pages} en Word',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: 'Rien n’est envoyé. Idéal pour les documents textuels.',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote:
      'Envoie le PDF à notre serveur de conversion pour conserver tableaux, colonnes et mise en page exacte. Le document entier est converti.',
    // e.g. 1-{last}, {end}
    example: 'ex. 1-{last}, {end}',
    // Include images
    images: 'Inclure les images',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: 'Les images intégrées au PDF sont copiées dans le document, dans l’ordre de lecture.',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: 'Sur cet appareil, le texte est reconstruit en paragraphes, titres, listes et texte gras ou italique modifiables. Les tableaux, les couleurs du texte, les mises en page à plusieurs colonnes et les positions exactes ne sont pas reproduits. Les pages numérisées doivent d’abord passer par {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText:
      'Aucun texte sélectionnable n’a été trouvé : ces pages ressemblent à des scans. Lancez d’abord OCR PDF, puis convertissez le résultat en Word.',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid:
      'Le fichier Word n’a pas pu être vérifié ; il n’a donc pas été enregistré. Veuillez réessayer.',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: 'Reconstruction de la page {page} sur {total}…',
    // Checking the Word file…
    checking: 'Vérification du fichier Word…',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '{pages} • {paragraphs}',
    // {pages} • {paragraphs} • {images}
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: {
      // one: {count} paragraph
      one: '{count} paragraphe',
      // other: {count} paragraphs
      other: '{count} paragraphes',
    },
    images: {
      // one: {count} image
      one: '{count} image',
      // other: {count} images
      other: '{count} images',
    },
    scanned: {
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: 'La page {pages} ne contenait aucun texte sélectionnable. Lancez d’abord {ocr} pour la rendre modifiable.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other:
        'Les pages {pages} ne contenaient aucun texte sélectionnable. Lancez d’abord {ocr} pour les rendre modifiables.',
    },
    scannedPictures: {
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: 'La page {pages} ne contenait aucun texte sélectionnable (seules ses images ont été copiées). Lancez d’abord {ocr} pour la rendre modifiable.',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other:
        'Les pages {pages} ne contenaient aucun texte sélectionnable (seules leurs images ont été copiées). Lancez d’abord {ocr} pour les rendre modifiables.',
    },
  },
  source: {
    // Source
    title: 'Source',
    // Preview of page {page}
    alt: 'Aperçu de la page {page}',
  },
  outline: {
    // Document structure
    title: 'Structure du document',
    // Rebuilt document structure
    list: 'Structure reconstruite du document',
    // H1
    heading1: 'T1',
    // H2
    heading2: 'T2',
    // ¶
    paragraph: '¶',
    // •
    bullet: '•',
    // IMG
    imageTag: 'IMG',
    // Image
    image: 'Image',
    // … and {count} more
    more: '… et {count} autres',
    // Converted by the server; open the DOCX to review it.
    server: 'Converti par le serveur ; ouvrez le DOCX pour le vérifier.',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty:
      'Après la conversion, les titres, paragraphes, éléments de liste et images trouvés dans le PDF sont listés ici.',
  },
};

export default pdfToWord;
