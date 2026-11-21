import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/client/workspace.ts). Missing or '' keys fall back to English. */
const workspace: DeepPartial<Messages['client']['workspace']> = {
  skeleton: {
    // Loading tool
    loading: 'Caricamento dello strumento',
  },
  maintenance: {
    // Under maintenance — we’ll be back soon with cooler features
    title: 'In manutenzione: torneremo presto con funzioni ancora più belle',
  },

  addFiles: {
    // Choose files
    chooseFiles: 'Scegli i file',
    // Choose a file
    chooseFile: 'Scegli un file',
    // or drop files here — up to {max} MB each
    dropFilesHint: 'oppure trascina qui i file — fino a {max} MB ciascuno',
    // or drop a file here — up to {max} MB each
    dropFileHint: 'oppure trascina qui un file — fino a {max} MB',
    // + Add Files from Computer
    addFromComputer: '+ Aggiungi file dal computer',
    // or drop files directly here
    dropDirectlyHint: 'oppure trascina i file direttamente qui',
  },
  processing: {
    // On this device
    onDevice: 'Su questo dispositivo',
    // On our server
    onServer: 'Sul nostro server',
    // Cancel
    cancel: 'Annulla',
  },
  error: {
    // Dismiss
    dismiss: 'Chiudi',
    // Get help
    getHelp: 'Chiedi aiuto',
  },
  result: {
    // Your file is ready
    title: 'Il tuo file è pronto',
    // Download
    download: 'Scarica',
    // Download {name}
    downloadFile: 'Scarica {name}',
    // ({percent}% smaller)
    smaller: '({percent}% più piccolo)',
    // Use this file in another tool
    useFileElsewhere: 'Usa questo file in un altro strumento',
    // Use these files in another tool
    useFilesElsewhere: 'Usa questi file in un altro strumento',
    // SHA-256 checksum
    checksumLabel: 'Checksum SHA-256',
    // Copy full checksum
    copyChecksum: 'Copia il checksum completo',
    // Copied
    copied: 'Copiato',
    // Created on this device. Your files were not uploaded.
    checksumNote: 'Creato su questo dispositivo. I tuoi file non sono stati caricati.',
    // Start over
    startOver: 'Ricomincia',
  },
  fileRow: {
    // Reading… • {size}
    reading: 'Lettura in corso… • {size}',
    // Password-protected — unlock it first
    encrypted: 'Protetto da password — sbloccalo prima',
    // Not a readable PDF
    invalid: 'Non è un PDF leggibile',
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} pagina', other: '{count} pagine' },
    // Reorder {name} (position {position}). Use arrow keys to move.
    reorder: 'Riordina {name} (posizione {position}). Usa i tasti freccia per spostare.',
    // Remove {name}
    removeLabel: 'Rimuovi {name}',
    // Remove File
    remove: 'Rimuovi file',
  },
  sourceFile: {
    // one: {count} Page | other: {count} Pages
    pages: { one: '{count} pagina', other: '{count} pagine' },
    // Close Document: {name}
    closeLabel: 'Chiudi documento: {name}',
    // Close Document
    close: 'Chiudi documento',
    // This PDF is password-protected. Unlock it first, then open it here.
    encrypted: 'Questo PDF è protetto da password. Sbloccalo prima, poi aprilo qui.',
    // This file could not be read as a PDF. It may be damaged.
    invalid: 'Impossibile leggere questo file come PDF. Potrebbe essere danneggiato.',
  },
  pageGrid: {
    // Page {number}
    page: 'Pagina {number}',
    // p. {number}
    pageShort: 'p. {number}',
    // Excluded
    excluded: 'Escluso',
  },
  pageThumbnail: {
    // Preview unavailable
    previewUnavailable: 'Anteprima non disponibile',
  },
  stampPreview: {
    // Preview of page {number}
    previewOf: 'Anteprima della pagina {number}',
    // Previous page
    previousPage: 'Pagina precedente',
    // Next page
    nextPage: 'Pagina successiva',
    // Page {page} of {total}
    pageOf: 'Pagina {page} di {total}',
  },
  task: {
    // Preparing…
    preparing: 'Preparazione in corso…',
    // Something went wrong while processing your file. Please try again.
    genericError: 'Si è verificato un problema durante l’elaborazione del file. Riprova.',
  },
  files: {
    // Only PDF files can be added here.
    onlyPdf: 'Qui si possono aggiungere solo file PDF.',
    onlyPdfOrImage: 'Qui si possono aggiungere solo file PDF e immagini (JPG, PNG, WebP).',
    imageUnreadable: 'Impossibile leggere questa immagine. Prova con un file JPG o PNG.',
    // Only JPG, PNG, WebP, GIF and BMP images can be added here.
    onlyImages: 'Qui si possono aggiungere solo immagini JPG, PNG, WebP, GIF e BMP.',
    // Files over {max} MB can't be processed in the browser.
    tooLarge: 'I file oltre {max} MB non possono essere elaborati nel browser.',
  },
};

export default workspace;
