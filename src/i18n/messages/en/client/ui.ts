/** Client-side shared UI outside the tool workspaces: header menus, tool finder, quick-start dropzone, tools directory. */
const ui = {
  /** Account menu (person icon) in the site and app headers. */
  account: {
    /** aria-label of the menu button when nobody is signed in. */
    menuLabel: 'Account menu',
    /** aria-label of the menu button when signed in. {name} is the user's display name. */
    menuLabelFor: 'Account menu for {name}',
    /** aria-label of the open menu itself. */
    menu: 'Account',
    /** Menu link to the workspace home (/dashboard). */
    dashboard: 'Dashboard',
    /** Menu link to the account page (signed in). */
    account: 'Account',
    /** Menu link to the billing section of the account page (signed in). */
    billing: 'Billing & subscription',
    signOut: 'Sign out',
    /** Shown when the server has no accounts backend configured. */
    notConfigured: 'Accounts are not set up on this site yet. Every free tool works without one.',
    /** Shown when the account service could not be reached. */
    unavailable: 'Accounts are unavailable right now. The free tools still work.',
    /** Menu button that just closes the menu: the visitor keeps using the site without signing in. */
    continueAsGuest: 'Continue as guest',
    signIn: 'Sign in',
    createAccount: 'Create account',
    /** Small reassurance under the signed-out menu items. */
    freeWithoutAccount: 'Free tools work without an account.',
  },

  /** Tool finder dialog (search box in the header, Ctrl/Cmd+K). */
  finder: {
    /** aria-label of the dialog. */
    dialogLabel: 'Find a tool',
    /** aria-label of the search field. */
    searchLabel: 'Search tools',
    /** Placeholder of the search field inside the dialog. */
    searchPlaceholder: 'Search tools, e.g. merge, compress, OCR',
    /** aria-label of the results list. */
    resultsLabel: 'Tools',
    loadFailed: 'Could not load tools. Please try again.',
    loading: 'Loading…',
    /** No result for the typed text. {query} is what the visitor typed. */
    noMatch: 'No tools match “{query}”.',
    /** Placeholder of the search field in the site header. */
    fieldPlaceholder: 'Search any PDF tool…',
    /** aria-label of the button that empties the search field. */
    clear: 'Clear search',
    /** Heading above the suggestions shown before anything is typed. */
    suggested: 'Popular tools',
    /** Link under the results and in the "nothing matches" state. {count} = number of tools. */
    browseAll: 'Browse all {count} tools',
    /** Keyboard hints under the results, each after its key: "↑↓ to navigate", "↵ to open", "esc to close". */
    hintNavigate: 'to navigate',
    hintOpen: 'to open',
    hintClose: 'to close',
    /** The Escape key as printed on keyboards (shown before hintClose). */
    hintEscape: 'esc',
    /** Tag on a result whose tool does not work yet. */
    notAvailable: 'Not available yet',
  },

  /** Sidebar "New / Upload" button and its dialog. */
  quickOpen: {
    /** Button label. */
    newUpload: 'New / Upload',
    /** aria-label of the dialog. */
    dialogLabel: 'Open a file',
    close: 'Close',
  },

  /** Button that shows or hides the app sidebar (desktop). */
  sidebar: {
    show: 'Expand sidebar',
    hide: 'Collapse sidebar',
  },

  /** Light/dark switch. */
  theme: {
    /** aria-label and tooltip. */
    toggle: 'Switch light or dark theme',
  },

  /** Dialog shown before leaving a tool or closing a document that has unsaved changes. */
  documentGuard: {
    title: 'Unsaved changes',
    /** Body when the visitor is closing the document. */
    closeAndRemove:
      'Close this document and remove its local recovery data? You have changes that have not been downloaded yet.',
    /** Body when the visitor is leaving the tool. */
    saveBeforeLeaving: 'Save your changes before leaving this tool?',
    saveFailed: 'The document could not be saved. Stay here to resolve the error, or discard your changes.',
    cancel: 'Cancel',
    discard: 'Discard Changes',
    /** Button label while saving. */
    saving: 'Saving…',
    saveAndContinue: 'Save & Continue',
    /** Banner when the browser cannot keep a recovery copy of the open document. */
    storageFull:
      'Browser storage is unavailable or full. This document is available in this tab only; keep a downloaded copy before closing.',
    recoveryUnavailable:
      'Document recovery is unavailable in this browser. Keep a downloaded copy before closing.',
  },

  /** Drop card on the homepage and in the "New / Upload" dialog: pick files, then a matching tool. */
  quickStart: {
    /** Error: nothing picked is a PDF or image. */
    unsupported: 'Please choose a PDF or an image file (JPG, PNG, WebP).',
    /** Error: file too big for in-browser processing. {max} is the limit in MB. */
    tooLarge: 'Files larger than {max} MB are not supported in the browser.',
    /** Button on the homepage variant. */
    chooseLocalFile: 'Choose Local File',
    /** Button on the default variant. */
    choosePdf: 'Choose a PDF',
    choosePdfOrImage: 'Choose a PDF or image',
    /** Link to the tools directory. {count} is the number of tools. */
    exploreAll: 'Explore all {count} tools',
    /** Hint under the buttons. {max} is the limit in MB. */
    dropHint: 'or drop files here (max {max} MB)',
    /** Summary of several picked files. {count} is the number of files (2 or more). */
    filesSelected: '{count} files selected',
    /** aria-label of the button that clears the picked files. */
    clearSelection: 'Clear selection',
    /** Prompt above the list of suggested tools. */
    whatToDo: 'What would you like to do?',
    /** No suggestion fits the files. {directory} is replaced by a link labelled with `toolsDirectory`. */
    pickFromDirectory: 'Pick a tool from the {directory} to continue.',
    /** Link text that replaces {directory} above. */
    toolsDirectory: 'tools directory',
    /** Reassurance bullets under the card. */
    instantInBrowser: 'Instant in-browser processing',
    staysOnDevice: 'Files stay on your device',
    multiFile: 'Multi-file support',
  },

  /** Search, plan filter and grid/list toggle of the tools directory. */
  directory: {
    /** Visually hidden label of the search field. */
    searchLabel: 'Search tools',
    /** Placeholder. {count} is the total number of tools. */
    searchPlaceholder: 'Search {count} tools, e.g. OCR, merge, redact',
    /** aria-label of the plan filter group. */
    filterLabel: 'Filter by plan',
    /** Filter buttons; {count} is the number of tools in the group. */
    filterAll: 'All',
    filterFree: 'Free',
    filterPro: 'Pro Features',
    /** aria-label of the grid/list toggle group. */
    layoutLabel: 'Layout',
    gridView: 'Grid view',
    listView: 'List view',
  },

  /** List view of the tools directory. */
  toolList: {
    loadFailed: 'Could not load the list view.',
    noMatch: 'No tools match your search.',
    /** Column headings. */
    columnTool: 'Tool & function',
    columnCategory: 'Category',
    columnProcessing: 'Processing',
    columnTier: 'Tier',
    columnAction: 'Action',
    /** Where the tool runs. */
    processingLocal: 'Runs in your browser',
    processingHybrid: 'Browser + secure cloud',
    processingCloud: 'Secure cloud processing',
    available: 'Available now',
    comingSoon: 'Coming soon',
    /** Plan badges. */
    free: 'Free',
    pro: 'Pro',
    /** Row buttons: Pro tools "Run", free tools "Launch". */
    run: 'Run',
    launch: 'Launch',
  },
};

export default ui;
