import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: 'File di output',
    files: {
      // one: {count} File
      one: '{count} file',
      // other: {count} Files
      other: '{count} file',
    },
    pages: {
      // one: {count} Page
      one: '{count} pagina',
      // other: {count} Pages
      other: '{count} pagine',
    },
    // {size} input
    input: '{size} in ingresso',
  },
  sources: {
    // Source Files
    title: 'File di origine',
    items: {
      // one: {count} item
      one: '{count} elemento',
      // other: {count} items
      other: '{count} elementi',
    },
    // Sort & Organize
    sortHeading: 'Ordina e organizza',
    // Sort alphabetically
    sortByName: 'Ordina alfabeticamente',
    // Sort by date modified
    sortByDate: 'Ordina per data di modifica',
    // Reverse order
    reverse: 'Inverti l’ordine',
    // Remove all files
    removeAll: 'Rimuovi tutti i file',
    // Files to merge, in order
    listLabel: 'File da unire, in ordine',
    skipped: {
      // one: {count} file can’t be merged and will be skipped.
      one: '{count} file non può essere unito e verrà saltato.',
      // other: {count} files can’t be merged and will be skipped.
      other: '{count} file non possono essere uniti e verranno saltati.',
    },
    // Unlock PDF
    unlockLink: 'Sblocca PDF',
    // Memory footprint
    memory: 'Memoria utilizzata',
    // {size} in this tab
    inThisTab: '{size} in questa scheda',
  },
  empty: {
    // Choose PDF files
    choose: 'Scegli i file PDF',
    // Reading your files…
    reading: 'Lettura dei file in corso…',
    // or drop them here — they stay on your device
    hint: 'oppure trascinali qui — restano sul tuo dispositivo',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: 'Stai unendo delle scansioni? Ripuliscile prima con {removeBlank} oppure correggi le pagine ruotate di lato con {rotate}.',
  // Remove Blank Pages
  tipRemoveBlank: 'Rimuovi pagine vuote',
  // Rotate PDF
  tipRotate: 'Ruota PDF',
  collation: {
    // Visual Collation & Page Flow
    title: 'Collazione visiva e flusso delle pagine',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro: 'Visualizza l’ordine unito, regola gli intervalli di pagine, ruota o escludi pagine.',
    // Merge mode
    mode: 'Modalità di unione',
    // Sequential
    sequential: 'Sequenziale',
    // Duplex Interleave
    duplex: 'Alternanza duplex',
    // PRO
    pro: 'PRO',
    // Displaying {pages} across {documents}
    displaying: 'Visualizzazione di {pages} in {documents}',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    documents: {
      // one: {count} document
      one: '{count} documento',
      // other: {count} documents
      other: '{count} documenti',
    },
    // Page {page} of {name}
    thumbnail: 'Pagina {page} di {name}',
    // Rotate page {page} of document {doc}
    rotate: 'Ruota la pagina {page} del documento {doc}',
    // Leave out page {page} of document {doc}
    leaveOut: 'Escludi la pagina {page} del documento {doc}',
    // Page {page}
    outputPage: 'Pagina {page}',
    // Doc {doc} • P{page}
    source: 'Doc {doc} • P{page}',
    // More pages in Doc {doc}
    morePages: 'Altre pagine nel Doc {doc}',
    // Expand all
    expand: 'Espandi tutto',
    // Collapse
    collapse: 'Riduci',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: 'Pagina {end} → Pagina {next} (Doc {doc} → Doc {nextDoc})',
    // Document {doc}: {name}
    document: 'Documento {doc}: {name}',
    pageCount: {
      // one: ({count} page)
      one: '({count} pagina)',
      // other: ({count} pages)
      other: '({count} pagine)',
    },
    // Range:
    range: 'Intervallo:',
    // Reset document {doc}
    reset: 'Reimposta il documento {doc}',
    // Reset range and rotation
    resetTitle: 'Reimposta intervallo e rotazione',
    // All pages of this document are left out.
    allLeftOut: 'Tutte le pagine di questo documento sono escluse.',
  },
  settings: {
    // Assembly Settings
    title: 'Impostazioni di assemblaggio',
    // Local
    local: 'Locale',
    // Navigation
    navigation: 'Navigazione',
    // Add bookmarks for each file
    bookmarks: 'Aggiungi segnalibri per ogni file',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint: 'Crea un segnalibro cliccabile all’inizio di ogni documento unito, con il nome del file.',
    // Page normalization
    normalization: 'Normalizzazione delle pagine',
    // Continuous page numbers
    pageNumbers: 'Numeri di pagina continui',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: 'Applica “Pagina X di {total}” in basso al centro di ogni pagina.',
    // Page {n} of {total}
    stamp: 'Pagina {n} di {total}',
    // Page size
    pageSize: 'Formato pagina',
    // Keep original page sizes
    sizeOriginal: 'Mantieni i formati di pagina originali',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: 'Uniforma ad A4 (210 × 297 mm)',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: 'Uniforma a US Letter (8,5 × 11 in)',
    // Output
    output: 'Output',
    // File name
    fileName: 'Nome del file',
    // merged
    defaultName: 'unito',
    // Lossless page copy
    lossless: 'Copia delle pagine senza perdita',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint:
      'Le pagine vengono copiate esattamente: il testo resta selezionabile e le immagini mantengono la loro qualità.',
    // Merge & Download PDF
    run: 'Unisci e scarica PDF',
    // Merged PDF downloaded
    resultTitle: 'PDF unito scaricato',
    // Add PDF files to get started.
    addFiles: 'Aggiungi dei file PDF per iniziare.',
    // Add another PDF to combine, or export this one with your settings.
    addAnother: 'Aggiungi un altro PDF da combinare, oppure esporta questo con le tue impostazioni.',
    // {pages} from {files} will be merged.
    willMerge: 'Unione prevista: {pages} da {files}.',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    files: {
      // one: {count} file
      one: '{count} file',
      // other: {count} files
      other: '{count} file',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: 'Aggiungi almeno un PDF con pagine da unire.',
    // Reading files…
    reading: 'Lettura dei file in corso…',
    // Merging {pages}…
    merging: 'Unione di {pages} in corso…',
    // Standardising page size…
    resizing: 'Uniformazione del formato delle pagine in corso…',
    // Adding page numbers…
    numbering: 'Aggiunta dei numeri di pagina in corso…',
    // Finishing…
    finishing: 'Completamento in corso…',
  },
};

export default merge;
