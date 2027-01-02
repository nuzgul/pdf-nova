import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: 'Dashboard',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description:
      'Ihr PDF-NOVA-Arbeitsbereich: zuletzt verwendete Werkzeuge, in diesem Tab geöffnete Dateien und Schnellaktionen.',
  },
  // Workspace • This device
  eyebrow: 'Arbeitsbereich • Dieses Gerät',
  // Your PDF workspace
  heading: 'Ihr PDF-Arbeitsbereich',
  toolsReady: {
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: '{count} Werkzeug im Browser bereit • {zero} Ihrer Dateien dadurch hochgeladen',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '{count} Werkzeuge im Browser bereit • {zero} Ihrer Dateien dadurch hochgeladen',
  },
  // 0 bytes
  zeroBytes: '0 Byte',
  // How files are handled
  howFilesAreHandled: 'So werden Dateien verarbeitet',
  // Settings
  settings: 'Einstellungen',
  // Workspace status
  status: 'Status des Arbeitsbereichs',
  // Browser tools
  browserTools: 'Browser-Werkzeuge',
  // ready
  ready: 'bereit',
  // Run on this device
  runOnDevice: 'Laufen auf diesem Gerät',
  // • no upload
  noUpload: '• kein Upload',
  // Cloud services
  cloudServices: 'Cloud-Dienste',
  // of {total} on
  servicesOn: 'von {total} aktiv',
  // Cloud service status
  serviceStatus: 'Status der Cloud-Dienste',
  capabilities: {
    // Office
    conversion: 'Office',
    // OCR
    ocr: 'OCR',
    // AI
    ai: 'KI',
    // Security
    'pdf-security': 'Sicherheit',
    // Repair
    repair: 'Reparatur',
    // Signing
    signing: 'Signieren',
  },
  // (configured)
  configured: '(konfiguriert)',
  // (not configured)
  notConfigured: '(nicht konfiguriert)',
  // Plan
  plan: 'Tarif',
  // Free
  free: 'Kostenlos',
  // No account needed •
  noAccountNeeded: 'Kein Konto nötig •',
  // Compare plans
  comparePlans: 'Tarife vergleichen',
  // Quick actions:
  quickActions: 'Schnellaktionen:',
  actions: {
    // Images to PDF
    imagesToPdf: 'Bilder in PDF',
    // Combine files
    combine: 'Dateien kombinieren',
    // Shrink a PDF
    shrink: 'PDF verkleinern',
    // Clean metadata
    cleanMetadata: 'Metadaten bereinigen',
  },
  // Popular tools
  popularTools: 'Beliebte Werkzeuge',
  // • All run in your browser
  allInBrowser: '• Alle laufen in Ihrem Browser',
  // Explore all {count} tools
  exploreAll: 'Alle {count} Werkzeuge entdecken',
  // Tool categories
  categoriesLabel: 'Werkzeugkategorien',
  categoryTools: {
    // one: {count} tool • {ready} ready
    one: '{count} Werkzeug • {ready} bereit',
    // other: {count} tools • {ready} ready
    other: '{count} Werkzeuge • {ready} bereit',
  },
  dropzone: {
    // In-browser engine
    engine: 'Engine im Browser',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: 'PDF, JPG, PNG, WebP bis {max} MB',
    // Drop a document to get started
    title: 'Dokument ablegen, um zu beginnen',
    // Files stay in your browser — choose what to do with them next.
    intro: 'Dateien bleiben in Ihrem Browser – wählen Sie, was als Nächstes damit geschehen soll.',
    selected: {
      // one: {count} file selected
      one: '{count} Datei ausgewählt',
      // other: {count} files selected
      other: '{count} Dateien ausgewählt',
    },
    // {size} • What would you like to do?
    whatNext: '{size} • Was möchten Sie tun?',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed:
      'PDFs und Bilder gemischt lassen sich nicht an ein Werkzeug übergeben – wählen Sie Dateien eines Typs.',
    // Choose different files
    chooseOther: 'Andere Dateien wählen',
    // Browse files
    browse: 'Dateien durchsuchen',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: 'Bitte wählen Sie PDF- oder Bilddateien (JPG, PNG, WebP).',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: 'Dateien über {max} MB können nicht im Browser verarbeitet werden.',
  },
  memory: {
    // Files in this tab
    title: 'Dateien in diesem Tab',
    files: {
      // one: file
      one: 'Datei',
      // other: files
      other: 'Dateien',
    },
    // {size} in memory
    inMemory: '{size} im Arbeitsspeicher',
    // Not uploaded
    notUploaded: 'Nicht hochgeladen',
  },
  recent: {
    // Recently used tools
    title: 'Zuletzt verwendete Werkzeuge',
    // On this device
    onDevice: 'Auf diesem Gerät',
    // No tools used yet
    empty: 'Noch keine Werkzeuge verwendet',
    // History is turned off
    off: 'Verlauf ist ausgeschaltet',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint:
      'Werkzeuge, die Sie öffnen, erscheinen hier. Es wird nur der Werkzeugname gemerkt – nie Ihre Dateien.',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint:
      'Aktivieren Sie in den Einstellungen „Zuletzt verwendete Werkzeuge merken“, um sie hier zu sehen.',
    remembered: {
      // one: {count} tool remembered in this browser
      one: '{count} Werkzeug in diesem Browser gemerkt',
      // other: {count} tools remembered in this browser
      other: '{count} Werkzeuge in diesem Browser gemerkt',
    },
    // Manage
    manage: 'Verwalten',
  },
};

export default dashboard;
