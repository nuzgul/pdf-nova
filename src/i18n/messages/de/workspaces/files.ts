import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: 'Dateien',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description:
      'In diesem Browser-Tab geöffnete oder erstellte Dateien – in jedem Browser-Werkzeug von PDF NOVA wiederverwendbar.',
  },
  // Files
  heading: 'Dateien',
  // Local session
  localSession: 'Lokale Sitzung',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro:
    'Dateien, die Sie in diesem Tab öffnen oder erstellen, bereit zur Verwendung in einem anderen Werkzeug. Sie bleiben im Arbeitsspeicher Ihres Browsers – nichts wird hochgeladen, und die Liste wird geleert, wenn Sie den Tab schließen.',
  // Storage
  storage: 'Speicher',
  device: {
    // Your device
    title: 'Ihr Gerät',
    // Downloads folder
    subtitle: 'Download-Ordner',
    // Always
    badge: 'Immer',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: 'Ergebnisse werden dort gespeichert, wo Ihr Browser Downloads ablegt. Behalten Sie, was Sie brauchen, bevor Sie den Tab schließen.',
    // SHA-256 checksum shown for each result
    checksum: 'SHA-256-Prüfsumme wird für jedes Ergebnis angezeigt',
  },
  cloud: {
    // Cloud storage
    title: 'Cloud-Speicher',
    // Saved files & sync
    subtitle: 'Gespeicherte Dateien & Synchronisierung',
    // Not set up
    badge: 'Nicht eingerichtet',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: 'Zum Speichern von Dateien in einem Konto ist ein Speicherdienst nötig, der in dieser Installation nicht aktiviert ist.',
    // See plans
    plans: 'Tarife ansehen',
  },
  drives: {
    // Cloud drives
    title: 'Cloud-Speicher',
    // Google Drive, Dropbox, OneDrive
    subtitle: 'Google Drive, Dropbox, OneDrive',
    // Connected per tab
    badge: 'Pro Tab verbunden',
    // Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.
    body: 'Öffnen Sie Dateien aus Ihrem Cloud-Speicher in dieser Liste oder wählen Sie unten Dateien aus und speichern Sie sie dort. Die Dateien gehen direkt zwischen diesem Tab und Ihrem Speicher.',
  },
  local: {
    // In-browser processing
    title: 'Verarbeitung im Browser',
    // Local tools only
    subtitle: 'Nur lokale Werkzeuge',
    // On-device
    badge: 'Auf dem Gerät',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: 'Werkzeuge mit der Kennzeichnung „Läuft in Ihrem Browser“ verarbeiten Dateien mit der CPU Ihres Geräts. Cloud-Werkzeuge weisen darauf hin, bevor sie etwas hochladen.',
    // Privacy details
    privacy: 'Details zum Datenschutz',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '{several} – wählen Sie sie unten aus und wählen Sie {openIn}, oder starten Sie ein Werkzeug:',
  // Work with several files
  batchStrong: 'Mit mehreren Dateien arbeiten',
  tab: {
    // This tab
    title: 'Dieser Tab',
    // Memory only
    subtitle: 'Nur Arbeitsspeicher',
    // Active
    active: 'Aktiv',
    // {used} of {total}
    usage: '{used} von {total}',
    // Cleared when the tab closes
    cleared: 'Wird beim Schließen des Tabs geleert',
    // Clear
    clear: 'Leeren',
  },
  add: {
    // Add files
    button: 'Dateien hinzufügen',
    skipped: {
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: '{count} Datei übersprungen: nur PDFs und Bilder bis {max} MB.',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: '{count} Dateien übersprungen: nur PDFs und Bilder bis {max} MB.',
    },
  },
  // Open in…
  openIn: 'Öffnen in …',
  // No in-browser tool accepts this selection
  noTarget: 'Kein Browser-Werkzeug akzeptiert diese Auswahl',
  table: {
    // Files in this tab
    heading: 'Dateien in diesem Tab',
    // Filter files
    filterLabel: 'Dateien filtern',
    // All files ({count})
    all: 'Alle Dateien ({count})',
    // Opened ({count})
    opened: 'Geöffnet ({count})',
    // Created ({count})
    created: 'Erstellt ({count})',
    // Filter by name
    nameFilter: 'Nach Name filtern',
    // Filter by name…
    namePlaceholder: 'Nach Name filtern …',
    // Oldest
    oldest: 'Älteste',
    // Newest
    newest: 'Neueste',
    selected: {
      // one: {count} file selected
      one: '{count} Datei ausgewählt',
      // other: {count} files selected
      other: '{count} Dateien ausgewählt',
    },
    // Download
    download: 'Herunterladen',
    // Remove from list
    removeFromList: 'Aus Liste entfernen',
    // Session file list is turned off
    off: 'Die Dateiliste der Sitzung ist ausgeschaltet',
    // No files match this filter
    noMatch: 'Keine Dateien entsprechen diesem Filter',
    // No files in this tab yet
    empty: 'Noch keine Dateien in diesem Tab',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: 'Schalten Sie sie in {settings} wieder ein, um Dateien werkzeugübergreifend wiederzuverwenden.',
    // Settings
    settingsLink: 'Einstellungen',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint:
      'Dateien, die Sie mit Browser-Werkzeugen öffnen oder erstellen, erscheinen hier, damit Sie sie in einem anderen Werkzeug verwenden können. Diese Liste der zuletzt verwendeten Dateien wird im Arbeitsspeicher des Tabs gehalten und beim Schließen des Tabs geleert. Unabhängig davon wird Ihr aktives PDF lokal für die Wiederherstellung nach einer Aktualisierung gespeichert; mit „Dokument schließen“ entfernen Sie es.',
    // Select all visible files
    selectAll: 'Alle sichtbaren Dateien auswählen',
    // Document
    document: 'Dokument',
    // Details
    details: 'Details',
    // Added
    added: 'Hinzugefügt',
    // Source
    source: 'Quelle',
    // Stored
    stored: 'Gespeichert',
    // Actions
    actions: 'Aktionen',
    // Select {name}
    select: '{name} auswählen',
    // Created by {tool}
    createdBy: 'Erstellt von {tool}',
    // Opened in {tool}
    openedIn: 'Geöffnet in {tool}',
    places: {
      // Dashboard
      dashboard: 'Dashboard',
      // Files
      files: 'Dateien',
    },
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // File
    file: 'Datei',
    // Created
    createdBadge: 'Erstellt',
    // Opened
    openedBadge: 'Geöffnet',
    // This tab only
    tabOnly: 'Nur dieser Tab',
    // Download {name}
    downloadFile: '{name} herunterladen',
    // Remove {name} from this list
    removeFile: '{name} aus dieser Liste entfernen',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '{list} • {size} im Arbeitsspeicher dieses Tabs • nichts hochgeladen',
    // Showing {shown} of {total} files
    showing: 'Angezeigt: {shown} von {total} Dateien',
    count: {
      // one: {count} file
      one: '{count} Datei',
      // other: {count} files
      other: '{count} Dateien',
    },
    // Manage files
    manage: 'Dateien verwalten',
  },
};

export default files;
