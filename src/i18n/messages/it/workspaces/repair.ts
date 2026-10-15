import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: 'Scegli un PDF danneggiato',
  // Repair PDF
  button: 'Ripara PDF',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: 'Lettura del file e ricostruzione della sua struttura in corso…',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: 'Questo file non può essere aperto così com’è.',
    // This PDF is password-protected.
    encrypted: 'Questo PDF è protetto da password.',
    // This PDF opens, but it may still have structural problems.
    ready: 'Questo PDF si apre, ma potrebbe avere ancora problemi strutturali.',
    // Checking the file…
    checking: 'Verifica del file in corso…',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint: 'Sbloccalo prima con la sua password, poi ripara la copia sbloccata.',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: 'La riparazione ricostruisce la struttura del file e ti dice cosa ha trovato. Non viene caricato nulla.',
  },
  // Recovered pages
  recovered: 'Pagine recuperate',
  panel: {
    // Repair report
    title: 'Rapporto di riparazione',
    // Found
    found: 'Rilevato',
    // No structural problems. The file was rewritten cleanly.
    noProblems: 'Nessun problema strutturale. Il file è stato riscritto in modo pulito.',
    // Problems found
    problemsLabel: 'Problemi rilevati',
    // Done
    done: 'Eseguito',
    // Repairs made
    repairsLabel: 'Riparazioni effettuate',
    resultTitle: {
      // one: {count} page recovered
      one: '{count} pagina recuperata',
      // other: {count} pages recovered
      other: '{count} pagine recuperate',
    },
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: 'Corregge i dati di riferimento incrociato errati o mancanti, le terminazioni troncate, i dati spuri prima dell’intestazione e gli elenchi di pagine persi. Il contenuto mancante dal file non può essere recuperato.',
  },
  report: {
    // The PDF header is missing.
    headerMissing: 'Manca l’intestazione del PDF.',
    headerJunk: {
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: 'Ci sono {count} byte di dati imprevisti prima dell’intestazione del PDF.',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: 'Ci sono {count} byte di dati imprevisti prima dell’intestazione del PDF.',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: 'Manca la fine del file (potrebbe essere stato troncato).',
    // The cross-reference pointer is missing.
    xrefPointerMissing: 'Manca il puntatore ai riferimenti incrociati.',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace:
      'La tabella dei riferimenti incrociati punta alla posizione sbagliata, quindi i lettori non riescono a trovare gli oggetti.',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: 'Alcune voci dei riferimenti incrociati puntano alla posizione sbagliata.',
    // The end of the file is damaged.
    endDamaged: 'La fine del file è danneggiata.',
    // The list of pages is missing.
    pageListMissing: 'Manca l’elenco delle pagine.',
    // Removed the data before the header.
    removedHeaderData: 'Dati prima dell’intestazione rimossi.',
    removedEndData: {
      // one: Removed {count} bytes of damaged data at the end.
      one: 'Rimossi {count} byte di dati danneggiati alla fine.',
      // other: Removed {count} bytes of damaged data at the end.
      other: 'Rimossi {count} byte di dati danneggiati alla fine.',
    },
    foundPages: {
      // one: Found {count} page and put them back in file order (check the order).
      one: 'Trovata {count} pagina e rimessa nell’ordine del file (controlla l’ordine).',
      // other: Found {count} pages and put them back in file order (check the order).
      other: 'Trovate {count} pagine e rimesse nell’ordine del file (controlla l’ordine).',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages: 'Pagine copiate in un nuovo file (segnalibri e campi del modulo non sono stati mantenuti).',
    // Wrote a new cross-reference table and file trailer.
    newXref: 'Scritta una nuova tabella dei riferimenti incrociati e un nuovo trailer del file.',
  },
};

export default repair;
