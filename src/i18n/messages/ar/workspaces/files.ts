import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: '',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description: '',
  },
  // Files
  heading: '',
  // Local session
  localSession: '',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro: '',
  // Storage
  storage: '',
  device: {
    // Your device
    title: '',
    // Downloads folder
    subtitle: '',
    // Always
    badge: '',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: '',
    // SHA-256 checksum shown for each result
    checksum: '',
  },
  cloud: {
    // Cloud storage
    title: '',
    // Saved files & sync
    subtitle: '',
    // Not set up
    badge: '',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: '',
    // See plans
    plans: '',
  },
  local: {
    // In-browser processing
    title: '',
    // Local tools only
    subtitle: '',
    // On-device
    badge: '',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: '',
    // Privacy details
    privacy: '',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '',
  // Work with several files
  batchStrong: '',
  tab: {
    // This tab
    title: '',
    // Memory only
    subtitle: '',
    // Active
    active: '',
    // {used} of {total}
    usage: '',
    // Cleared when the tab closes
    cleared: '',
    // Clear
    clear: '',
  },
  add: {
    // Add files
    button: '',
    skipped: {
      // zero: Skipped {count} files: only PDFs and images up to {max} MB.
      zero: '',
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: '',
      // two: Skipped {count} files: only PDFs and images up to {max} MB.
      two: '',
      // few: Skipped {count} files: only PDFs and images up to {max} MB.
      few: '',
      // many: Skipped {count} files: only PDFs and images up to {max} MB.
      many: '',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: '',
    },
  },
  // Open in…
  openIn: '',
  // No in-browser tool accepts this selection
  noTarget: '',
  table: {
    // Files in this tab
    heading: '',
    // Filter files
    filterLabel: '',
    // All files ({count})
    all: '',
    // Opened ({count})
    opened: '',
    // Created ({count})
    created: '',
    // Filter by name
    nameFilter: '',
    // Filter by name…
    namePlaceholder: '',
    // Oldest
    oldest: '',
    // Newest
    newest: '',
    selected: {
      // zero: {count} files selected
      zero: '',
      // one: {count} file selected
      one: '',
      // two: {count} files selected
      two: '',
      // few: {count} files selected
      few: '',
      // many: {count} files selected
      many: '',
      // other: {count} files selected
      other: '',
    },
    // Download
    download: '',
    // Remove from list
    removeFromList: '',
    // Session file list is turned off
    off: '',
    // No files match this filter
    noMatch: '',
    // No files in this tab yet
    empty: '',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: '',
    // Settings
    settingsLink: '',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint: '',
    // Select all visible files
    selectAll: '',
    // Document
    document: '',
    // Details
    details: '',
    // Added
    added: '',
    // Source
    source: '',
    // Stored
    stored: '',
    // Actions
    actions: '',
    // Select {name}
    select: '',
    // Created by {tool}
    createdBy: '',
    // Opened in {tool}
    openedIn: '',
    places: {
      // Dashboard
      dashboard: '',
      // Files
      files: '',
    },
    pages: {
      // zero: {count} pages
      zero: '',
      // one: {count} page
      one: '',
      // two: {count} pages
      two: '',
      // few: {count} pages
      few: '',
      // many: {count} pages
      many: '',
      // other: {count} pages
      other: '',
    },
    // File
    file: '',
    // Created
    createdBadge: '',
    // Opened
    openedBadge: '',
    // This tab only
    tabOnly: '',
    // Download {name}
    downloadFile: '',
    // Remove {name} from this list
    removeFile: '',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '',
    // Showing {shown} of {total} files
    showing: '',
    count: {
      // zero: {count} files
      zero: '',
      // one: {count} file
      one: '',
      // two: {count} files
      two: '',
      // few: {count} files
      few: '',
      // many: {count} files
      many: '',
      // other: {count} files
      other: '',
    },
    // Manage files
    manage: '',
  },
};

export default files;
