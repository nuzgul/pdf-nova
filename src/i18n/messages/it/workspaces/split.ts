import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: 'Pagine selezionate',
    // {selected} of {total}
    selectedOfTotal: '{selected} di {total}',
    // Output files
    outputFiles: 'File di output',
    // Reset selection
    resetSelection: 'Reimposta la selezione',
  },
  strategy: {
    // Pages to Extract
    titleExtract: 'Pagine da estrarre',
    // Split Strategy
    titleSplit: 'Strategia di divisione',
    // Split mode
    modeLabel: 'Modalità di divisione',
    // Ranges
    modeRanges: 'Intervalli',
    // Every N
    modeEvery: 'Ogni N',
    // Burst
    modeBurst: 'Singole',
    // Odd / Even
    modeOddEven: 'Pari / dispari',
    // Pages
    pages: 'Pagine',
    // Ranges (one file per range)
    ranges: 'Intervalli (un file per intervallo)',
    // e.g. 1-3, 5, 8-{last}
    placeholder: 'es. 1-3, 5, 8-{last}',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: 'es. 1-3, 5, 8-10',
    // Selected pages are saved into one new PDF.
    hintExtract: 'Le pagine selezionate vengono salvate in un unico nuovo PDF.',
    // Separate ranges with commas.
    hintSplit: 'Separa gli intervalli con virgole.',
    // {documents} • {pages}.
    summary: '{documents} • {pages}.',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: {
      // one: {count} output document
      one: '{count} documento di output',
      // other: {count} output documents
      other: '{count} documenti di output',
    },
    pagesSelected: {
      // one: {count} page selected
      one: '{count} pagina selezionata',
      // other: {count} pages selected
      other: '{count} pagine selezionate',
    },
    leftOut: {
      // one: {count} left out
      one: '{count} esclusa',
      // other: {count} left out
      other: '{count} escluse',
    },
    // Quick presets
    presets: 'Preimpostazioni rapide',
    // All pages
    presetAll: 'Tutte le pagine',
    // Odd pages
    presetOdd: 'Pagine dispari',
    // Even pages
    presetEven: 'Pagine pari',
    // First page
    presetFirst: 'Prima pagina',
    // Last page
    presetLast: 'Ultima pagina',
    // Pages per file
    pagesPerFile: 'Pagine per file',
    createsFiles: {
      // one: Creates {count} file.
      one: 'Crea {count} file.',
      // other: Creates {count} files.
      other: 'Crea {count} file.',
    },
    // Every page becomes its own PDF.
    burst: 'Ogni pagina diventa un PDF a sé.',
    // Every page becomes its own PDF — {files}.
    burstCount: 'Ogni pagina diventa un PDF a sé — {files}.',
    burstFiles: {
      // one: {count} file
      one: '{count} file',
      // other: {count} files
      other: '{count} file',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven:
      'Crea due PDF: uno con le pagine dispari e uno con le pagine pari — utile per correggere le scansioni fronte-retro.',
    // File naming
    naming: 'Nome dei file',
    // Tokens: {tokens} — e.g. {example}
    namingHint: 'Segnaposto: {tokens} — es. {example}',
    // {name}_part_{n}
    patternSplit: '{name}_parte_{n}',
    // {name}_pages_{pages}
    patternExtract: '{name}_pagine_{pages}',
    // document
    defaultName: 'documento',
    // split
    suffixZip: 'diviso',
    // Lossless extraction
    lossless: 'Estrazione senza perdita',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint:
      'Le pagine vengono copiate così come sono: font, immagini e profili colore vengono preservati.',
  },
  inspector: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Page Layout Inspector
    title: 'Ispettore del layout delle pagine',
    // Click pages to include or exclude them.
    hintEditable: 'Clicca sulle pagine per includerle o escluderle.',
    // Preview of the files that will be created.
    hintPreview: 'Anteprima dei file che verranno creati.',
    // Select all
    selectAll: 'Seleziona tutte',
    // Invert
    invert: 'Inverti',
    // Part {n} ({pages})
    partRange: 'Parte {n} ({pages})',
    // Part {n}
    part: 'Parte {n}',
    moreParts: {
      // one: +{count} more
      one: '+{count} altra',
      // other: +{count} more
      other: '+{count} altre',
    },
  },
  manifest: {
    // Output
    titleExtract: 'Output',
    // Extraction Manifest
    titleSplit: 'Riepilogo dell’estrazione',
    // Ready
    ready: 'Pronto',
    // Choose pages to see the files that will be created.
    emptyWithFile: 'Scegli le pagine per vedere i file che verranno creati.',
    // Open a PDF to plan your split.
    emptyNoFile: 'Apri un PDF per pianificare la divisione.',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // {pages} ({list})
    pagesList: '{pages} ({list})',
    moreFiles: {
      // one: …and {count} more file
      one: '…e {count} altro file',
      // other: …and {count} more files
      other: '…e altri {count} file',
    },
    // Split complete — ZIP downloaded
    resultZip: 'Divisione completata — ZIP scaricato',
    // Your PDF is ready
    resultPdf: 'Il tuo PDF è pronto',
    runZip: {
      // one: Split & Download ZIP ({count} PDF)
      one: 'Dividi e scarica ZIP ({count} PDF)',
      // other: Split & Download ZIP ({count} PDFs)
      other: 'Dividi e scarica ZIP ({count} PDF)',
    },
    // Extract & Download PDF
    runExtract: 'Estrai e scarica PDF',
    // Split & Download PDF
    runSplit: 'Dividi e scarica PDF',
  },
  steps: {
    // Select at least one page.
    noPages: 'Seleziona almeno una pagina.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Extracting pages…
    extracting: 'Estrazione delle pagine in corso…',
    creating: {
      // one: Creating {count} document…
      one: 'Creazione di {count} documento in corso…',
      // other: Creating {count} documents…
      other: 'Creazione di {count} documenti in corso…',
    },
    // Packing ZIP…
    packing: 'Creazione dello ZIP in corso…',
    zipDetail: {
      // one: {count} PDF
      one: '{count} PDF',
      // other: {count} PDFs
      other: '{count} PDF',
    },
  },
};

export default split;
