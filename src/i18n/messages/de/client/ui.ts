import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/client/ui.ts). Missing or '' keys fall back to English. */
const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    // Account menu
    menuLabel: 'Kontomenü',
    // Account menu for {name}
    menuLabelFor: 'Kontomenü für {name}',
    // Account
    menu: 'Konto',
    // Account
    dashboard: 'Dashboard',
    account: 'Konto',
    // Billing & subscription
    billing: 'Abrechnung & Abonnement',
    // Sign out
    signOut: 'Abmelden',
    // Accounts are not set up on this site yet. Every free tool works without one.
    notConfigured:
      'Konten sind auf dieser Website noch nicht eingerichtet. Jedes kostenlose Werkzeug funktioniert auch ohne eines.',
    // Accounts are unavailable right now. The free tools still work.
    unavailable: 'Konten sind derzeit nicht verfügbar. Die kostenlosen Werkzeuge funktionieren weiterhin.',
    // Continue as guest
    continueAsGuest: 'Als Gast fortfahren',
    // Sign in
    signIn: 'Anmelden',
    // Create account
    createAccount: 'Konto erstellen',
    // Free tools work without an account.
    freeWithoutAccount: 'Kostenlose Werkzeuge funktionieren ohne Konto.',
  },
  finder: {
    // Find a tool
    dialogLabel: 'Werkzeug finden',
    // Search tools
    searchLabel: 'Werkzeuge suchen',
    // Search tools, e.g. merge, compress, OCR
    searchPlaceholder: 'Werkzeuge suchen, z. B. zusammenfügen, komprimieren, OCR',
    // Tools
    resultsLabel: 'Werkzeuge',
    // Could not load tools. Please try again.
    loadFailed: 'Die Werkzeuge konnten nicht geladen werden. Bitte versuchen Sie es erneut.',
    // Loading…
    loading: 'Wird geladen …',
    // No tools match “{query}”.
    noMatch: 'Kein Werkzeug entspricht „{query}“.',
    fieldPlaceholder: 'Beliebiges PDF-Werkzeug suchen…',
    clear: 'Suche löschen',
    suggested: 'Beliebte Werkzeuge',
    browseAll: 'Alle {count} Werkzeuge ansehen',
    hintNavigate: 'navigieren',
    hintOpen: 'öffnen',
    hintClose: 'schließen',
    hintEscape: 'esc',
    notAvailable: 'Noch nicht verfügbar',
  },
  quickOpen: {
    // New / Upload
    newUpload: 'Neu / Hochladen',
    // Open a file
    dialogLabel: 'Datei öffnen',
    // Close
    close: 'Schließen',
  },
  sidebar: {
    // Show sidebar
    show: 'Seitenleiste erweitern',
    // Hide sidebar
    hide: 'Seitenleiste verkleinern',
  },
  theme: {
    // Switch light or dark theme
    toggle: 'Zwischen hellem und dunklem Design wechseln',
  },
  documentGuard: {
    // Unsaved changes
    title: 'Nicht gespeicherte Änderungen',
    // Close this document and remove its local recovery data? You have changes that have not been saved.
    closeAndRemove:
      'Dieses Dokument schließen und seine lokalen Wiederherstellungsdaten entfernen? Sie haben Änderungen, die noch nicht heruntergeladen wurden.',
    // Save your changes before leaving this tool?
    saveBeforeLeaving: 'Änderungen speichern, bevor Sie dieses Werkzeug verlassen?',
    // The document could not be saved. Stay here to resolve the error, or discard your changes.
    saveFailed:
      'Das Dokument konnte nicht gespeichert werden. Bleiben Sie hier, um den Fehler zu beheben, oder verwerfen Sie Ihre Änderungen.',
    // Cancel
    cancel: 'Abbrechen',
    // Discard Changes
    discard: 'Änderungen verwerfen',
    // Saving…
    saving: 'Wird gespeichert …',
    // Browser storage is unavailable or full. This document is available in this tab only; keep a downloaded copy before closing.
    storageFull:
      'Der Browserspeicher ist nicht verfügbar oder voll. Dieses Dokument ist nur in diesem Tab verfügbar; behalten Sie vor dem Schließen eine heruntergeladene Kopie.',
    // Document recovery is unavailable in this browser. Keep a downloaded copy before closing.
    recoveryUnavailable:
      'Die Dokumentwiederherstellung ist in diesem Browser nicht verfügbar. Behalten Sie vor dem Schließen eine heruntergeladene Kopie.',
    // Save & Continue
    saveAndContinue: 'Speichern & fortfahren',
  },
  quickStart: {
    // Please choose a PDF or an image file (JPG, PNG, WebP).
    unsupported: 'Bitte wählen Sie ein PDF oder eine Bilddatei (JPG, PNG, WebP).',
    // Files larger than {max} MB are not supported in the browser.
    tooLarge: 'Dateien über {max} MB werden im Browser nicht unterstützt.',
    // Choose Local File
    chooseLocalFile: 'Lokale Datei auswählen',
    // Choose a PDF
    choosePdf: 'PDF auswählen',
    choosePdfOrImage: 'PDF oder Bild auswählen',
    // Explore all {count} tools
    exploreAll: 'Alle {count} Werkzeuge entdecken',
    // or drop files here (max {max} MB)
    dropHint: 'oder Dateien hier ablegen (max. {max} MB)',
    // {count} files selected
    filesSelected: '{count} Dateien ausgewählt',
    // Clear selection
    clearSelection: 'Auswahl aufheben',
    // What would you like to do?
    whatToDo: 'Was möchten Sie tun?',
    // Pick a tool from the {directory} to continue.
    pickFromDirectory: 'Wählen Sie im {directory} ein Werkzeug aus, um fortzufahren.',
    // tools directory
    toolsDirectory: 'Werkzeugverzeichnis',
    // Instant in-browser processing
    instantInBrowser: 'Sofortige Verarbeitung im Browser',
    // Files stay on your device
    staysOnDevice: 'Dateien bleiben auf Ihrem Gerät',
    // Multi-file support
    multiFile: 'Mehrere Dateien gleichzeitig',
  },
  directory: {
    // Search tools
    searchLabel: 'Werkzeuge suchen',
    // Search {count} tools, e.g. OCR, merge, redact
    searchPlaceholder: '{count} Werkzeuge durchsuchen, z. B. OCR, zusammenfügen, schwärzen',
    // Filter by plan
    filterLabel: 'Nach Tarif filtern',
    // All ({count})
    filterAll: 'Alle',
    // Free ({count})
    filterFree: 'Kostenlos',
    // Pro Features ({count})
    filterPro: 'Pro-Funktionen',
    // Layout
    layoutLabel: 'Layout',
    // Grid view
    gridView: 'Rasteransicht',
    // List view
    listView: 'Listenansicht',
  },
  toolList: {
    // Could not load the list view.
    loadFailed: 'Die Listenansicht konnte nicht geladen werden.',
    // No tools match your search.
    noMatch: 'Kein Werkzeug entspricht Ihrer Suche.',
    // Tool & function
    columnTool: 'Werkzeug & Funktion',
    // Category
    columnCategory: 'Kategorie',
    // Processing
    columnProcessing: 'Verarbeitung',
    // Tier
    columnTier: 'Tarif',
    // Action
    columnAction: 'Aktion',
    // Runs in your browser
    processingLocal: 'Läuft in Ihrem Browser',
    // Browser + secure cloud
    processingHybrid: 'Browser + sichere Cloud',
    // Secure cloud processing
    processingCloud: 'Sichere Cloud-Verarbeitung',
    // Available now
    available: 'Jetzt verfügbar',
    // Coming soon
    comingSoon: 'Bald verfügbar',
    // Free
    free: 'Kostenlos',
    // Pro
    pro: 'Pro',
    // Run
    run: 'Ausführen',
    // Launch
    launch: 'Starten',
  },
};

export default ui;
