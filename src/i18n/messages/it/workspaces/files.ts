import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: 'File',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description:
      'File aperti o creati in questa scheda del browser — riutilizzali in qualsiasi strumento PDF NOVA nel browser.',
  },
  // Files
  heading: 'File',
  // Local session
  localSession: 'Sessione locale',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro:
    'I file che apri o crei in questa scheda, pronti per essere usati in un altro strumento. Restano nella memoria del tuo browser — non viene caricato nulla e l’elenco si svuota quando chiudi la scheda.',
  // Storage
  storage: 'Archiviazione',
  device: {
    // Your device
    title: 'Il tuo dispositivo',
    // Downloads folder
    subtitle: 'Cartella Download',
    // Always
    badge: 'Sempre',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: 'I risultati vengono salvati dove il tuo browser salva i download. Conserva ciò che ti serve prima di chiudere la scheda.',
    // SHA-256 checksum shown for each result
    checksum: 'Checksum SHA-256 mostrato per ogni risultato',
  },
  cloud: {
    // Cloud storage
    title: 'Archiviazione cloud',
    // Saved files & sync
    subtitle: 'File salvati e sincronizzazione',
    // Not set up
    badge: 'Non configurata',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: 'Salvare i file in un account richiede un servizio di archiviazione, che non è attivo in questa installazione.',
    // See plans
    plans: 'Vedi i piani',
  },
  drives: {
    // Cloud drives
    title: 'Cloud drive',
    // Google Drive, Dropbox, OneDrive
    subtitle: 'Google Drive, Dropbox, OneDrive',
    // Connected per tab
    badge: 'Connesso per scheda',
    // Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.
    body: 'Apri file dal tuo drive in questo elenco, oppure seleziona i file qui sotto e salvali nel tuo drive. I file passano direttamente tra questa scheda e il tuo drive.',
  },
  local: {
    // In-browser processing
    title: 'Elaborazione nel browser',
    // Local tools only
    subtitle: 'Solo strumenti locali',
    // On-device
    badge: 'Sul dispositivo',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: 'Gli strumenti contrassegnati con “Funziona nel tuo browser” elaborano i file con la CPU del tuo dispositivo. Gli strumenti cloud lo dichiarano prima di caricare qualsiasi cosa.',
    // Privacy details
    privacy: 'Dettagli sulla privacy',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '{several} — selezionali qui sotto e scegli {openIn}, oppure avvia uno strumento:',
  // Work with several files
  batchStrong: 'Lavora con più file',
  tab: {
    // This tab
    title: 'Questa scheda',
    // Memory only
    subtitle: 'Solo memoria',
    // Active
    active: 'Attiva',
    // {used} of {total}
    usage: '{used} di {total}',
    // Cleared when the tab closes
    cleared: 'Si svuota alla chiusura della scheda',
    // Clear
    clear: 'Svuota',
  },
  add: {
    // Add files
    button: 'Aggiungi file',
    skipped: {
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: '{count} file saltato: solo PDF e immagini fino a {max} MB.',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: '{count} file saltati: solo PDF e immagini fino a {max} MB.',
    },
  },
  // Open in…
  openIn: 'Apri in…',
  // No in-browser tool accepts this selection
  noTarget: 'Nessuno strumento nel browser accetta questa selezione',
  table: {
    // Files in this tab
    heading: 'File in questa scheda',
    // Filter files
    filterLabel: 'Filtra i file',
    // All files ({count})
    all: 'Tutti i file ({count})',
    // Opened ({count})
    opened: 'Aperti ({count})',
    // Created ({count})
    created: 'Creati ({count})',
    // Filter by name
    nameFilter: 'Filtra per nome',
    // Filter by name…
    namePlaceholder: 'Filtra per nome…',
    // Oldest
    oldest: 'Meno recenti',
    // Newest
    newest: 'Più recenti',
    selected: {
      // one: {count} file selected
      one: '{count} file selezionato',
      // other: {count} files selected
      other: '{count} file selezionati',
    },
    // Download
    download: 'Scarica',
    // Remove from list
    removeFromList: 'Rimuovi dall’elenco',
    // Session file list is turned off
    off: 'L’elenco dei file della sessione è disattivato',
    // No files match this filter
    noMatch: 'Nessun file corrisponde a questo filtro',
    // No files in this tab yet
    empty: 'Nessun file in questa scheda per ora',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: 'Riattivalo in {settings} per riutilizzare i file tra gli strumenti.',
    // Settings
    settingsLink: 'Impostazioni',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint:
      'I file che apri o crei con gli strumenti nel browser compaiono qui così puoi usarli in un altro strumento. Questo elenco dei file recenti è conservato nella memoria della scheda e si svuota quando la chiudi. Separatamente, il PDF attivo viene salvato in locale per il ripristino dopo un aggiornamento della pagina; usa Chiudi documento per rimuoverlo.',
    // Select all visible files
    selectAll: 'Seleziona tutti i file visibili',
    // Document
    document: 'Documento',
    // Details
    details: 'Dettagli',
    // Added
    added: 'Aggiunto',
    // Source
    source: 'Origine',
    // Stored
    stored: 'Memorizzato',
    // Actions
    actions: 'Azioni',
    // Select {name}
    select: 'Seleziona {name}',
    // Created by {tool}
    createdBy: 'Creato da {tool}',
    // Opened in {tool}
    openedIn: 'Aperto in {tool}',
    places: {
      // Dashboard
      dashboard: 'Dashboard',
      // Files
      files: 'File',
    },
    pages: {
      // one: {count} page
      one: '{count} pagina',
      // other: {count} pages
      other: '{count} pagine',
    },
    // File
    file: 'File',
    // Created
    createdBadge: 'Creato',
    // Opened
    openedBadge: 'Aperto',
    // This tab only
    tabOnly: 'Solo questa scheda',
    // Download {name}
    downloadFile: 'Scarica {name}',
    // Remove {name} from this list
    removeFile: 'Rimuovi {name} da questo elenco',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '{list} • {size} nella memoria di questa scheda • nulla caricato',
    // Showing {shown} of {total} files
    showing: 'Mostrati {shown} file su {total}',
    count: {
      // one: {count} file
      one: '{count} file',
      // other: {count} files
      other: '{count} file',
    },
    // Manage files
    manage: 'Gestisci i file',
  },
};

export default files;
