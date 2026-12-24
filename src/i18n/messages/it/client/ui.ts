import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/client/ui.ts). Missing or '' keys fall back to English. */
const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    // Account menu
    menuLabel: 'Menu dell’account',
    // Account menu for {name}
    menuLabelFor: 'Menu dell’account di {name}',
    // Account
    menu: 'Account',
    // Account
    dashboard: 'Dashboard',
    account: 'Account',
    // Billing & subscription
    billing: 'Fatturazione e abbonamento',
    // Sign out
    signOut: 'Esci',
    // Accounts are not set up on this site yet. Every free tool works without one.
    notConfigured:
      'Gli account non sono ancora configurati su questo sito. Ogni strumento gratuito funziona senza account.',
    // Accounts are unavailable right now. The free tools still work.
    unavailable: 'Gli account non sono disponibili al momento. Gli strumenti gratuiti funzionano comunque.',
    // Continue as guest
    continueAsGuest: 'Continua come ospite',
    // Sign in
    signIn: 'Accedi',
    // Create account
    createAccount: 'Crea account',
    // Free tools work without an account.
    freeWithoutAccount: 'Gli strumenti gratuiti funzionano senza account.',
  },
  finder: {
    // Find a tool
    dialogLabel: 'Trova uno strumento',
    // Search tools
    searchLabel: 'Cerca strumenti',
    // Search tools, e.g. merge, compress, OCR
    searchPlaceholder: 'Cerca strumenti, ad es. unisci, comprimi, OCR',
    // Tools
    resultsLabel: 'Strumenti',
    // Could not load tools. Please try again.
    loadFailed: 'Impossibile caricare gli strumenti. Riprova.',
    // Loading…
    loading: 'Caricamento…',
    // No tools match “{query}”.
    noMatch: 'Nessuno strumento corrisponde a “{query}”.',
    fieldPlaceholder: 'Cerca uno strumento PDF…',
    clear: 'Cancella ricerca',
    suggested: 'Strumenti più usati',
    browseAll: 'Sfoglia tutti i {count} strumenti',
    hintNavigate: 'navigare',
    hintOpen: 'aprire',
    hintClose: 'chiudere',
    hintEscape: 'esc',
    notAvailable: 'Non ancora disponibile',
  },
  quickOpen: {
    // New / Upload
    newUpload: 'Nuovo / Carica',
    // Open a file
    dialogLabel: 'Apri un file',
    // Close
    close: 'Chiudi',
  },
  sidebar: {
    // Show sidebar
    show: 'Espandi la barra laterale',
    // Hide sidebar
    hide: 'Comprimi la barra laterale',
  },
  theme: {
    // Switch light or dark theme
    toggle: 'Passa al tema chiaro o scuro',
  },
  documentGuard: {
    // Unsaved changes
    title: 'Modifiche non salvate',
    // Close this document and remove its local recovery data? You have changes that have not been saved.
    closeAndRemove:
      'Vuoi chiudere questo documento e rimuovere i relativi dati di ripristino locali? Hai modifiche non ancora scaricate.',
    // Save your changes before leaving this tool?
    saveBeforeLeaving: 'Vuoi salvare le modifiche prima di lasciare questo strumento?',
    // The document could not be saved. Stay here to resolve the error, or discard your changes.
    saveFailed:
      'Non è stato possibile salvare il documento. Resta qui per risolvere l’errore, oppure scarta le modifiche.',
    // Cancel
    cancel: 'Annulla',
    // Discard Changes
    discard: 'Scarta le modifiche',
    // Saving…
    saving: 'Salvataggio in corso…',
    // Browser storage is unavailable or full. This document is available in this tab only; keep a downloaded copy before closing.
    storageFull:
      'L’archiviazione del browser non è disponibile o è piena. Questo documento è disponibile solo in questa scheda; conservane una copia scaricata prima di chiudere.',
    // Document recovery is unavailable in this browser. Keep a downloaded copy before closing.
    recoveryUnavailable:
      'Il recupero dei documenti non è disponibile in questo browser. Conserva una copia scaricata prima di chiudere.',
    // Save & Continue
    saveAndContinue: 'Salva e continua',
  },
  quickStart: {
    // Please choose a PDF or an image file (JPG, PNG, WebP).
    unsupported: 'Scegli un file PDF o un’immagine (JPG, PNG, WebP).',
    // Files larger than {max} MB are not supported in the browser.
    tooLarge: 'I file più grandi di {max} MB non sono supportati nel browser.',
    // Choose Local File
    chooseLocalFile: 'Scegli un file locale',
    // Choose a PDF
    choosePdf: 'Scegli un PDF',
    choosePdfOrImage: 'Scegli un PDF o un’immagine',
    // Explore all {count} tools
    exploreAll: 'Esplora tutti i {count} strumenti',
    // or drop files here (max {max} MB)
    dropHint: 'oppure trascina qui i file (max {max} MB)',
    // {count} files selected
    filesSelected: '{count} file selezionati',
    // Clear selection
    clearSelection: 'Cancella la selezione',
    // What would you like to do?
    whatToDo: 'Cosa vuoi fare?',
    // Pick a tool from the {directory} to continue.
    pickFromDirectory: 'Per continuare, scegli uno strumento dalla {directory}.',
    // tools directory
    toolsDirectory: 'directory degli strumenti',
    // Instant in-browser processing
    instantInBrowser: 'Elaborazione immediata nel browser',
    // Files stay on your device
    staysOnDevice: 'I file restano sul tuo dispositivo',
    // Multi-file support
    multiFile: 'Supporto di più file',
  },
  directory: {
    // Search tools
    searchLabel: 'Cerca strumenti',
    // Search {count} tools, e.g. OCR, merge, redact
    searchPlaceholder: 'Cerca tra {count} strumenti, ad es. OCR, unisci, oscura',
    // Filter by plan
    filterLabel: 'Filtra per piano',
    // All ({count})
    filterAll: 'Tutti',
    // Free ({count})
    filterFree: 'Gratuiti',
    // Pro Features ({count})
    filterPro: 'Funzioni Pro',
    // Layout
    layoutLabel: 'Layout',
    // Grid view
    gridView: 'Vista a griglia',
    // List view
    listView: 'Vista a elenco',
  },
  toolList: {
    // Could not load the list view.
    loadFailed: 'Impossibile caricare la vista a elenco.',
    // No tools match your search.
    noMatch: 'Nessuno strumento corrisponde alla ricerca.',
    // Tool & function
    columnTool: 'Strumento e funzione',
    // Category
    columnCategory: 'Categoria',
    // Processing
    columnProcessing: 'Elaborazione',
    // Tier
    columnTier: 'Piano',
    // Action
    columnAction: 'Azione',
    // Runs in your browser
    processingLocal: 'Funziona nel tuo browser',
    // Browser + secure cloud
    processingHybrid: 'Browser + cloud sicuro',
    // Secure cloud processing
    processingCloud: 'Elaborazione nel cloud sicuro',
    // Available now
    available: 'Disponibile ora',
    // Coming soon
    comingSoon: 'In arrivo',
    // Free
    free: 'Gratis',
    // Pro
    pro: 'Pro',
    // Run
    run: 'Esegui',
    // Launch
    launch: 'Avvia',
  },
};

export default ui;
