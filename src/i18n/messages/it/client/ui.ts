import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/client/ui.ts). Missing or '' keys fall back to English. */
const ui: DeepPartial<Messages['client']['ui']> = {
  account: {
    // Account menu
    menuLabel: '',
    // Account menu for {name}
    menuLabelFor: '',
    // Account
    menu: '',
    // Account
    account: '',
    // Sign out
    signOut: '',
    // Accounts are not set up on this site yet. Every free tool works without one.
    notConfigured: '',
    // Accounts are unavailable right now. The free tools still work.
    unavailable: '',
    // Continue as guest
    continueAsGuest: '',
    // Sign in
    signIn: '',
    // Create account
    createAccount: '',
    // Free tools work without an account.
    freeWithoutAccount: '',
  },
  finder: {
    // Find a tool
    dialogLabel: '',
    // Search tools
    searchLabel: '',
    // Search tools, e.g. merge, compress, OCR
    searchPlaceholder: '',
    // Tools
    resultsLabel: '',
    // Could not load tools. Please try again.
    loadFailed: '',
    // Loading…
    loading: '',
    // No tools match “{query}”.
    noMatch: '',
  },
  quickOpen: {
    // New / Upload
    newUpload: '',
    // Open a file
    dialogLabel: '',
    // Close
    close: '',
  },
  sidebar: {
    // Show sidebar
    show: '',
    // Hide sidebar
    hide: '',
  },
  theme: {
    // Switch light or dark theme
    toggle: '',
  },
  documentGuard: {
    // Unsaved changes
    title: '',
    // Close this document and remove its local recovery data? You have changes that have not been saved.
    closeAndRemove: '',
    // Save your changes before leaving this tool?
    saveBeforeLeaving: '',
    // The document could not be saved. Stay here to resolve the error, or discard your changes.
    saveFailed: '',
    // Cancel
    cancel: '',
    // Discard Changes
    discard: '',
    // Saving…
    saving: '',
    // Save & Continue
    saveAndContinue: '',
  },
  quickStart: {
    // Please choose a PDF or an image file (JPG, PNG, WebP).
    unsupported: '',
    // Files larger than {max} MB are not supported in the browser.
    tooLarge: '',
    // Choose Local File
    chooseLocalFile: '',
    // Choose a PDF
    choosePdf: '',
    // Explore all {count} tools
    exploreAll: '',
    // or drop files here (max {max} MB)
    dropHint: '',
    // {count} files selected
    filesSelected: '',
    // Clear selection
    clearSelection: '',
    // What would you like to do?
    whatToDo: '',
    // Pick a tool from the {directory} to continue.
    pickFromDirectory: '',
    // tools directory
    toolsDirectory: '',
    // Instant in-browser processing
    instantInBrowser: '',
    // Files stay on your device
    staysOnDevice: '',
    // Multi-file support
    multiFile: '',
  },
  directory: {
    // Search tools
    searchLabel: '',
    // Search {count} tools, e.g. OCR, merge, redact
    searchPlaceholder: '',
    // Filter by plan
    filterLabel: '',
    // All ({count})
    filterAll: '',
    // Free ({count})
    filterFree: '',
    // Pro Features ({count})
    filterPro: '',
    // Layout
    layoutLabel: '',
    // Grid view
    gridView: '',
    // List view
    listView: '',
  },
  toolList: {
    // Could not load the list view.
    loadFailed: '',
    // No tools match your search.
    noMatch: '',
    // Tool & function
    columnTool: '',
    // Category
    columnCategory: '',
    // Processing
    columnProcessing: '',
    // Tier
    columnTier: '',
    // Action
    columnAction: '',
    // Runs in your browser
    processingLocal: '',
    // Browser + secure cloud
    processingHybrid: '',
    // Secure cloud processing
    processingCloud: '',
    // Available now
    available: '',
    // Coming soon
    comingSoon: '',
    // Free
    free: '',
    // Pro
    pro: '',
    // Run
    run: '',
    // Launch
    launch: '',
  },
};

export default ui;
