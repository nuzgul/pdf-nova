import type { Plural } from '@/i18n/format';

/**
 * Files page (/files) and the session file list shared with the dashboard: files opened or created in this
 * browser tab (memory only). Private page (noindex). "Close Document" is a button name in the tools.
 */
const files = {
  meta: {
    title: 'Files',
    description: 'Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.',
  },
  heading: 'Files',
  localSession: 'Local session',
  intro:
    'Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.',
  /** aria-label of the storage cards. */
  storage: 'Storage',
  device: {
    title: 'Your device',
    subtitle: 'Downloads folder',
    badge: 'Always',
    body: 'Results are saved where your browser puts downloads. Keep anything you need before closing the tab.',
    checksum: 'SHA-256 checksum shown for each result',
  },
  cloud: {
    title: 'Cloud storage',
    subtitle: 'Saved files & sync',
    badge: 'Not set up',
    body: 'Saving files to an account needs a storage service, which isn’t enabled in this deployment.',
    plans: 'See plans',
  },
  /** Card shown instead of "cloud" when Google Drive, Dropbox or OneDrive is set up on the site. */
  drives: {
    title: 'Cloud drives',
    subtitle: 'Google Drive, Dropbox, OneDrive',
    badge: 'Connected per tab',
    body: 'Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.',
  },
  local: {
    title: 'In-browser processing',
    subtitle: 'Local tools only',
    badge: 'On-device',
    /** “Runs in your browser” is the label tools show (tools directory). */
    body: 'Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.',
    privacy: 'Privacy details',
  },
  /** {several} is the bold text `batchStrong`, {openIn} the emphasised button name `openIn`. */
  batch: '{several} — select them below and choose {openIn}, or start a tool:',
  batchStrong: 'Work with several files',

  /** "This tab" storage card (client). */
  tab: {
    title: 'This tab',
    subtitle: 'Memory only',
    active: 'Active',
    /** {used} and {total} are formatted sizes. */
    usage: '{used} of {total}',
    cleared: 'Cleared when the tab closes',
    clear: 'Clear',
  },

  /** "Add files" button (client). */
  add: {
    button: 'Add files',
    /** {count} files were not added; {max} is a size in MB. */
    skipped: {
      one: 'Skipped {count} file: only PDFs and images up to {max} MB.',
      other: 'Skipped {count} files: only PDFs and images up to {max} MB.',
    } as Plural,
  },

  /** "Open in…" menu (client). */
  openIn: 'Open in…',
  noTarget: 'No in-browser tool accepts this selection',

  /** File list (client). */
  table: {
    /** Visually hidden heading. */
    heading: 'Files in this tab',
    filterLabel: 'Filter files',
    /** Filter tabs; {count} is a number. */
    all: 'All files ({count})',
    opened: 'Opened ({count})',
    created: 'Created ({count})',
    nameFilter: 'Filter by name',
    namePlaceholder: 'Filter by name…',
    oldest: 'Oldest',
    newest: 'Newest',
    selected: { one: '{count} file selected', other: '{count} files selected' } as Plural,
    download: 'Download',
    removeFromList: 'Remove from list',
    off: 'Session file list is turned off',
    noMatch: 'No files match this filter',
    empty: 'No files in this tab yet',
    /** {settings} is a link labelled `settingsLink`. */
    offHint: 'Turn it back on in {settings} to reuse files across tools.',
    settingsLink: 'Settings',
    emptyHint:
      'Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.',
    selectAll: 'Select all visible files',
    /** Column headings. */
    document: 'Document',
    details: 'Details',
    added: 'Added',
    source: 'Source',
    stored: 'Stored',
    actions: 'Actions',
    /** {name} is a file name. */
    select: 'Select {name}',
    /** {tool} is a tool or page name. */
    createdBy: 'Created by {tool}',
    openedIn: 'Opened in {tool}',
    /** Where a file came from when it was not a tool. */
    places: { dashboard: 'Dashboard', files: 'Files' },
    pages: { one: '{count} page', other: '{count} pages' } as Plural,
    /** File type when it is not a PDF and the browser gives none. */
    file: 'File',
    createdBadge: 'Created',
    openedBadge: 'Opened',
    tabOnly: 'This tab only',
    downloadFile: 'Download {name}',
    removeFile: 'Remove {name} from this list',
    /** Footer: {list} is `showing` or `count`, {size} a formatted size. */
    footer: '{list} • {size} in this tab’s memory • nothing uploaded',
    showing: 'Showing {shown} of {total} files',
    count: { one: '{count} file', other: '{count} files' } as Plural,
    manage: 'Manage files',
  },
};

export default files;
