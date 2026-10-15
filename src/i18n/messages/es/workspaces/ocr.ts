import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: 'Elegir un PDF escaneado o imágenes',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: 'PDF, JPG, PNG o WebP de hasta {max} MB: se reconocen en su dispositivo',
  },
  settings: {
    // Recognition engine
    engine: 'Motor de reconocimiento',
    // Tesseract (LSTM) on this device
    engineValue: 'Tesseract (LSTM) en este dispositivo',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: 'Las páginas se renderizan a {dpi} ppp; no se sube nada.',
    // Document languages
    languagesLegend: 'Idiomas del documento',
    // Document languages (up to 3)
    languages: 'Idiomas del documento (hasta 3)',
    // Pages to recognise
    pages: 'Páginas que reconocer',
    // Skip pages with text
    skip: 'Omitir las páginas con texto',
    // OCR every page
    all: 'Aplicar OCR a todas las páginas',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: 'Este PDF está protegido con contraseña. Desbloquéelo primero.',
    // This file could not be read as a PDF.
    unreadable: 'No se ha podido leer este archivo como PDF.',
    // OCR works on one PDF at a time — using the first one.
    onePdf: 'El OCR funciona con un PDF a la vez: se usará el primero.',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: 'Elija un PDF o imágenes JPG, PNG o WebP de documentos.',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: 'Se han omitido algunos archivos: solo se admiten PDF e imágenes.',
  },
  header: {
    images: {
      // one: {count} image
      one: '{count} imagen',
      // other: {count} images
      other: '{count} imágenes',
    },
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    words: {
      // one: {count} word
      one: '{count} palabra',
      // other: {count} words
      other: '{count} palabras',
    },
    // {pages} • {size}
    summary: '{pages} • {size}',
    // {words} • {percent}% average confidence
    stats: '{words} • {percent}% de confianza media',
    // Copy all text
    copyAll: 'Copiar todo el texto',
    // Copied
    copied: 'Copiado',
    // Run OCR again
    runAgain: 'Ejecutar el OCR de nuevo',
    // Run OCR ({pages})
    run: 'Ejecutar OCR ({pages})',
  },
  steps: {
    // Choose at least one language.
    noLanguage: 'Elija al menos un idioma.',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'No se ha podido leer «{name}». Pruebe a volver a guardarla como JPG o PNG.',
    // Preparing images…
    preparing: 'Preparando las imágenes…',
    // Loading the OCR engine…
    loadingEngine: 'Cargando el motor de OCR…',
    // Loading the OCR engine… {percent}%
    loadingCore: 'Cargando el motor de OCR… {percent}%',
    // Loading the language model… {percent}%
    loadingLanguage: 'Cargando el modelo de idioma… {percent}%',
    // Starting the OCR engine… {percent}%
    startingEngine: 'Iniciando el motor de OCR… {percent}%',
    // Recognizing page {page} of {total}…
    recognizing: 'Reconociendo la página {page} de {total}…',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText:
      'Todas las páginas ya tienen texto, así que no había nada que reconocer. Elija «Aplicar OCR a todas las páginas» para repetirlo.',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText:
      'No se ha podido reconocer ningún texto. Compruebe la selección de idioma y que las páginas estén derechas y no demasiado borrosas.',
    // Adding the searchable text layer…
    addingLayer: 'Añadiendo la capa de texto buscable…',
    recognisedDetail: {
      // one: {count} page recognised
      one: '{count} página reconocida',
      // other: {count} pages recognised
      other: '{count} páginas reconocidas',
    },
  },
  pages: {
    // Pages
    title: 'Páginas',
    // Page {page}
    page: 'Página {page}',
    // no text
    noText: 'sin texto',
    // has text
    hasText: 'con texto',
    // failed
    failed: 'fallida',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: 'La vista previa aparece cuando empieza el reconocimiento.',
    // ≥ 90% confident
    high: '≥ 90% de confianza',
    // 70–90%
    medium: '70–90%',
    // < 70% — check
    low: '< 70%: revisar',
    // {text} — {percent}%
    word: '{text} — {percent}%',
  },
  text: {
    // Recognised text
    title: 'Texto reconocido',
    // Text scope
    scope: 'Ámbito del texto',
    // Page {page}
    thisPage: 'Página {page}',
    // All pages
    allPages: 'Todas las páginas',
    // This page already has text.
    skippedPlaceholder: 'Esta página ya tiene texto.',
    // Run OCR to see the text here.
    emptyPlaceholder: 'Ejecute el OCR para ver aquí el texto.',
    // Download text (.txt)
    download: 'Descargar el texto (.txt)',
    // --- Page {page} ---
    pageMarker: '--- Página {page} ---',
  },
  result: {
    // Searchable PDF
    title: 'PDF con texto buscable',
    // Your searchable PDF is ready
    ready: 'Su PDF con texto buscable está listo',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary:
      '{words} en {seconds} s. Las páginas tienen el mismo aspecto; ahora el texto se puede buscar, seleccionar y copiar.',
  },
};

export default ocr;
