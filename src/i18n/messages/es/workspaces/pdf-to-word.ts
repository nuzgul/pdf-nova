import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-word.ts). Missing or '' keys fall back to English. */
const pdfToWord: DeepPartial<WorkspaceMessages['pdf-to-word']> = {
  // Convert {pages} to Word
  convert: 'Convertir {pages} a Word',
  settings: {
    // Nothing is uploaded. Best for text documents.
    deviceNote: 'No se sube nada. Ideal para documentos de texto.',
    // Uploads the PDF to our conversion server for tables, columns and exact layout. The whole document is converted.
    cloudNote:
      'El PDF se sube a nuestro servidor de conversión para conservar tablas, columnas y el diseño exacto. Se convierte el documento completo.',
    // e.g. 1-{last}, {end}
    example: 'p. ej., 1-{last}, {end}',
    // Include images
    images: 'Incluir imágenes',
    // Pictures embedded in the PDF are copied into the document in reading order.
    imagesHint: 'Las imágenes incrustadas en el PDF se copian en el documento en orden de lectura.',
    // On this device, text is rebuilt as editable paragraphs, headings, lists and bold/italic text. Tables, text colours, multi-column layouts and exact positions are not reproduced. Scanned pages need {ocr} first.
    info: 'En este dispositivo, el texto se reconstruye como párrafos, encabezados, listas y texto en negrita o cursiva editables. No se reproducen las tablas, los colores del texto, los diseños de varias columnas ni las posiciones exactas. Las páginas escaneadas necesitan {ocr} antes.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Word.
    noText:
      'No se ha encontrado texto seleccionable: estas páginas parecen escaneos. Ejecute antes OCR de PDF y luego convierta el resultado a Word.',
    // The Word file could not be verified, so it was not saved. Please try again.
    outputInvalid:
      'No se ha podido verificar el archivo de Word, así que no se ha guardado. Inténtelo de nuevo.',
  },
  steps: {
    // Rebuilding page {page} of {total}…
    rebuilding: 'Reconstruyendo la página {page} de {total}…',
    // Checking the Word file…
    checking: 'Comprobando el archivo de Word…',
  },
  result: {
    // {pages} • {paragraphs}
    detail: '{pages} • {paragraphs}',
    // {pages} • {paragraphs} • {images}
    detailImages: '{pages} • {paragraphs} • {images}',
    paragraphs: {
      // one: {count} paragraph
      one: '{count} párrafo',
      // other: {count} paragraphs
      other: '{count} párrafos',
    },
    images: {
      // one: {count} image
      one: '{count} imagen',
      // other: {count} images
      other: '{count} imágenes',
    },
    scanned: {
      // one: Page {pages} had no selectable text. Run {ocr} first to make them editable.
      one: 'La página {pages} no tenía texto seleccionable. Ejecute antes {ocr} para que se pueda editar.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to make them editable.
      other:
        'Las páginas {pages} no tenían texto seleccionable. Ejecute antes {ocr} para que se puedan editar.',
    },
    scannedPictures: {
      // one: Page {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      one: 'La página {pages} no tenía texto seleccionable (solo se copió su imagen). Ejecute antes {ocr} para que se pueda editar.',
      // other: Pages {pages} had no selectable text (only their pictures were copied). Run {ocr} first to make them editable.
      other:
        'Las páginas {pages} no tenían texto seleccionable (solo se copiaron sus imágenes). Ejecute antes {ocr} para que se puedan editar.',
    },
  },
  source: {
    // Source
    title: 'Origen',
    // Preview of page {page}
    alt: 'Vista previa de la página {page}',
  },
  outline: {
    // Document structure
    title: 'Estructura del documento',
    // Rebuilt document structure
    list: 'Estructura reconstruida del documento',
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
    image: 'Imagen',
    // … and {count} more
    more: '… y {count} más',
    // Converted by the server; open the DOCX to review it.
    server: 'Convertido por el servidor; abra el DOCX para revisarlo.',
    // After conversion, the headings, paragraphs, list items and images found in the PDF are listed here.
    empty:
      'Tras la conversión, aquí se enumeran los encabezados, los párrafos, los elementos de lista y las imágenes que se han encontrado en el PDF.',
  },
};

export default pdfToWord;
