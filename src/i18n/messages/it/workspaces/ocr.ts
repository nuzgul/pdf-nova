import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/ocr.ts). Missing or '' keys fall back to English. */
const ocr: DeepPartial<WorkspaceMessages['ocr']> = {
  empty: {
    // Choose a scanned PDF or images
    choose: 'Scegli un PDF scansionato o delle immagini',
    // PDF, JPG, PNG or WebP up to {max} MB — recognised on your device
    hint: 'PDF, JPG, PNG o WebP fino a {max} MB — riconosciuti sul tuo dispositivo',
  },
  settings: {
    // Recognition engine
    engine: 'Motore di riconoscimento',
    // Tesseract (LSTM) on this device
    engineValue: 'Tesseract (LSTM) su questo dispositivo',
    // Pages are rendered at {dpi} DPI; nothing is uploaded.
    engineHint: 'Le pagine vengono renderizzate a {dpi} DPI; non viene caricato nulla.',
    // Document languages
    languagesLegend: 'Lingue del documento',
    // Document languages (up to 3)
    languages: 'Lingue del documento (fino a 3)',
    // Pages to recognise
    pages: 'Pagine da riconoscere',
    // Skip pages with text
    skip: 'Salta le pagine con testo',
    // OCR every page
    all: 'Esegui l’OCR su ogni pagina',
  },
  add: {
    // This PDF is password-protected. Unlock it first.
    encrypted: 'Questo PDF è protetto da password. Sbloccalo prima.',
    // This file could not be read as a PDF.
    unreadable: 'Impossibile leggere questo file come PDF.',
    // OCR works on one PDF at a time — using the first one.
    onePdf: 'L’OCR funziona su un PDF alla volta: viene usato il primo.',
    // Choose a PDF, or JPG/PNG/WebP images of documents.
    nothingUsable: 'Scegli un PDF oppure immagini JPG/PNG/WebP di documenti.',
    // Some files were skipped — only PDFs and images are supported.
    someSkipped: 'Alcuni file sono stati saltati: sono supportati solo PDF e immagini.',
  },
  header: {
    images: {
      // one: {count} image
      one: '{count} immagine',
      // other: {count} images
      other: '{count} immagini',
    },
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    words: {
      // one: {count} word
      one: '{count} parola',
      // other: {count} words
      other: '{count} parole',
    },
    // {pages} • {size}
    summary: '{pages} • {size}',
    // {words} • {percent}% average confidence
    stats: '{words} • {percent}% di affidabilità media',
    // Copy all text
    copyAll: 'Copia tutto il testo',
    // Copied
    copied: 'Copiato',
    // Run OCR again
    runAgain: 'Esegui di nuovo l’OCR',
    // Run OCR ({pages})
    run: 'Esegui OCR ({pages})',
  },
  steps: {
    // Choose at least one language.
    noLanguage: 'Scegli almeno una lingua.',
    // “{name}” could not be read. Try re-saving it as JPG or PNG.
    imageUnreadable: 'Impossibile leggere “{name}”. Prova a salvarlo di nuovo come JPG o PNG.',
    // Preparing images…
    preparing: 'Preparazione delle immagini in corso…',
    // Loading the OCR engine…
    loadingEngine: 'Caricamento del motore OCR in corso…',
    // Loading the OCR engine… {percent}%
    loadingCore: 'Caricamento del motore OCR in corso… {percent}%',
    // Loading the language model… {percent}%
    loadingLanguage: 'Caricamento del modello linguistico in corso… {percent}%',
    // Starting the OCR engine… {percent}%
    startingEngine: 'Avvio del motore OCR in corso… {percent}%',
    // Recognizing page {page} of {total}…
    recognizing: 'Riconoscimento della pagina {page} di {total}…',
    // Every page already has text, so there was nothing to recognise. Choose “OCR every page” to redo it.
    allHaveText:
      'Ogni pagina contiene già testo, quindi non c’era nulla da riconoscere. Scegli “Esegui l’OCR su ogni pagina” per rifarlo.',
    // No text could be recognised. Check the language selection, and that pages are upright and not too blurry.
    noText:
      'Non è stato possibile riconoscere alcun testo. Controlla la selezione delle lingue e che le pagine siano dritte e non troppo sfocate.',
    // Adding the searchable text layer…
    addingLayer: 'Aggiunta del livello di testo ricercabile in corso…',
    recognisedDetail: {
      // one: {count} page recognised
      one: '{count} pagina riconosciuta',
      // other: {count} pages recognised
      other: '{count} pagine riconosciute',
    },
  },
  pages: {
    // Pages
    title: 'Pagine',
    // Page {page}
    page: 'Pagina {page}',
    // no text
    noText: 'nessun testo',
    // has text
    hasText: 'contiene testo',
    // failed
    failed: 'non riuscita',
  },
  preview: {
    // The preview appears when recognition starts.
    placeholder: 'L’anteprima compare quando inizia il riconoscimento.',
    // ≥ 90% confident
    high: 'affidabilità ≥ 90%',
    // 70–90%
    medium: '70–90%',
    // < 70% — check
    low: '< 70% — da controllare',
    // {text} — {percent}%
    word: '{text} — {percent}%',
  },
  text: {
    // Recognised text
    title: 'Testo riconosciuto',
    // Text scope
    scope: 'Ambito del testo',
    // Page {page}
    thisPage: 'Pagina {page}',
    // All pages
    allPages: 'Tutte le pagine',
    // This page already has text.
    skippedPlaceholder: 'Questa pagina contiene già testo.',
    // Run OCR to see the text here.
    emptyPlaceholder: 'Esegui l’OCR per vedere qui il testo.',
    // Download text (.txt)
    download: 'Scarica il testo (.txt)',
    // --- Page {page} ---
    pageMarker: '--- Pagina {page} ---',
  },
  result: {
    // Searchable PDF
    title: 'PDF ricercabile',
    // Your searchable PDF is ready
    ready: 'Il tuo PDF ricercabile è pronto',
    // {words} in {seconds} s. Pages look the same; the text can now be searched, selected and copied.
    summary:
      '{words} in {seconds} s. Le pagine hanno lo stesso aspetto; ora il testo può essere cercato, selezionato e copiato.',
  },
};

export default ocr;
