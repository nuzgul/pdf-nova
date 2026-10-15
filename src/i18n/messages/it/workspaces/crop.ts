import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: 'Unità di misura',
    // Unit
    unitLabel: 'Unità',
    // mm
    unitMm: 'mm',
    // in
    unitIn: 'in',
    // pt
    unitPt: 'pt',
    // Presets
    presets: 'Preimpostazioni',
    // Auto-detect content
    autoDetect: 'Rileva automaticamente il contenuto',
    // Detecting…
    detecting: 'Rilevamento in corso…',
    // Trim {mm} mm from every edge
    trim: 'Rimuovi {mm} mm da ogni bordo',
    // No content found on this page to crop around.
    nothingFound: 'Su questa pagina non è stato trovato alcun contenuto attorno a cui ritagliare.',
    // Margins
    heading: 'Margini',
    // Linked
    linked: 'Collegati',
    // Independent
    independent: 'Indipendenti',
    // Top
    top: 'Alto',
    // Bottom
    bottom: 'Basso',
    // Left
    left: 'Sinistra',
    // Right
    right: 'Destra',
  },
  preview: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Reset bounds
    reset: 'Reimposta i limiti',
  },
  scope: {
    // Application scope
    title: 'Ambito di applicazione',
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // Pages to crop
    label: 'Pagine da ritagliare',
    // Current page only (page {page})
    current: 'Solo la pagina corrente (pagina {page})',
    // All pages
    all: 'Tutte le pagine',
    // All pages ({count})
    allCount: 'Tutte le pagine ({count})',
    // Odd pages only
    odd: 'Solo le pagine dispari',
    // Even pages only
    even: 'Solo le pagine pari',
    // Custom range
    custom: 'Intervallo personalizzato',
    // Pages
    pagesField: 'Pagine',
    // e.g. 1-8, 12
    placeholder: 'es. 1-8, 12',
    // Sets the PDF crop box — lossless and reversible
    lossless: 'Imposta il riquadro di ritaglio del PDF: senza perdita e reversibile',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: 'Il contenuto nascosto non viene eliminato (per questo usa Oscura PDF)',
    // Apply Crop & Download
    run: 'Applica il ritaglio e scarica',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: 'Scegli almeno una pagina da ritagliare.',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin:
      'Imposta prima un margine di ritaglio: trascina i bordi del riquadro oppure inserisci i valori.',
    // Reading file…
    reading: 'Lettura del file in corso…',
    cropping: {
      // one: Cropping {count} page…
      one: 'Ritaglio di {count} pagina in corso…',
      // other: Cropping {count} pages…
      other: 'Ritaglio di {count} pagine in corso…',
    },
    // cropped
    suffixCropped: 'ritagliato',
  },
};

export default crop;
