import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: 'Dashboard',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description:
      'La tua area di lavoro PDF NOVA: strumenti recenti, file aperti in questa scheda e azioni rapide.',
  },
  // Workspace • This device
  eyebrow: 'Area di lavoro • Questo dispositivo',
  // Your PDF workspace
  heading: 'La tua area di lavoro PDF',
  toolsReady: {
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: '{count} strumento nel browser pronto • {zero} dei tuoi file caricati da questo strumento',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '{count} strumenti nel browser pronti • {zero} dei tuoi file caricati da questi strumenti',
  },
  // 0 bytes
  zeroBytes: '0 byte',
  // How files are handled
  howFilesAreHandled: 'Come vengono gestiti i file',
  // Settings
  settings: 'Impostazioni',
  // Workspace status
  status: 'Stato dell’area di lavoro',
  // Browser tools
  browserTools: 'Strumenti del browser',
  // ready
  ready: 'pronti',
  // Run on this device
  runOnDevice: 'Funzionano su questo dispositivo',
  // • no upload
  noUpload: '• nessun caricamento',
  // Cloud services
  cloudServices: 'Servizi cloud',
  // of {total} on
  servicesOn: 'su {total} attivi',
  // Cloud service status
  serviceStatus: 'Stato dei servizi cloud',
  capabilities: {
    // Office
    conversion: 'Office',
    // OCR
    ocr: 'OCR',
    // AI
    ai: 'IA',
    // Security
    'pdf-security': 'Sicurezza',
    // Repair
    repair: 'Riparazione',
    // Signing
    signing: 'Firma',
  },
  // (configured)
  configured: '(configurato)',
  // (not configured)
  notConfigured: '(non configurato)',
  // Plan
  plan: 'Piano',
  // Free
  free: 'Gratuito',
  // No account needed •
  noAccountNeeded: 'Nessun account necessario •',
  // Compare plans
  comparePlans: 'Confronta i piani',
  // Quick actions:
  quickActions: 'Azioni rapide:',
  actions: {
    // Images to PDF
    imagesToPdf: 'Da immagini a PDF',
    // Combine files
    combine: 'Unisci file',
    // Shrink a PDF
    shrink: 'Riduci un PDF',
    // Clean metadata
    cleanMetadata: 'Pulisci i metadati',
  },
  // Popular tools
  popularTools: 'Strumenti più usati',
  // • All run in your browser
  allInBrowser: '• Tutti funzionano nel tuo browser',
  // Explore all {count} tools
  exploreAll: 'Esplora tutti i {count} strumenti',
  // Tool categories
  categoriesLabel: 'Categorie di strumenti',
  categoryTools: {
    // one: {count} tool • {ready} ready
    one: '{count} strumento • {ready} pronto',
    // other: {count} tools • {ready} ready
    other: '{count} strumenti • {ready} pronti',
  },
  dropzone: {
    // In-browser engine
    engine: 'Motore nel browser',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: 'PDF, JPG, PNG, WebP fino a {max} MB',
    // Drop a document to get started
    title: 'Trascina un documento per iniziare',
    // Files stay in your browser — choose what to do with them next.
    intro: 'I file restano nel tuo browser — scegli poi cosa farne.',
    selected: {
      // one: {count} file selected
      one: '{count} file selezionato',
      // other: {count} files selected
      other: '{count} file selezionati',
    },
    // {size} • What would you like to do?
    whatNext: '{size} • Cosa vuoi fare?',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed: 'PDF e immagini insieme non possono andare in uno stesso strumento: scegli file di un solo tipo.',
    // Choose different files
    chooseOther: 'Scegli altri file',
    // Browse files
    browse: 'Sfoglia i file',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: 'Scegli file PDF o immagini (JPG, PNG, WebP).',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: 'I file più grandi di {max} MB non possono essere elaborati nel browser.',
  },
  memory: {
    // Files in this tab
    title: 'File in questa scheda',
    files: {
      // one: file
      one: 'file',
      // other: files
      other: 'file',
    },
    // {size} in memory
    inMemory: '{size} in memoria',
    // Not uploaded
    notUploaded: 'Non caricato',
  },
  recent: {
    // Recently used tools
    title: 'Strumenti usati di recente',
    // On this device
    onDevice: 'Su questo dispositivo',
    // No tools used yet
    empty: 'Nessuno strumento usato finora',
    // History is turned off
    off: 'La cronologia è disattivata',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint:
      'Gli strumenti che apri compariranno qui. Viene ricordato solo il nome dello strumento, mai i tuoi file.',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint: 'Attiva “Ricorda gli strumenti usati di recente” nelle Impostazioni per vederli qui.',
    remembered: {
      // one: {count} tool remembered in this browser
      one: '{count} strumento ricordato in questo browser',
      // other: {count} tools remembered in this browser
      other: '{count} strumenti ricordati in questo browser',
    },
    // Manage
    manage: 'Gestisci',
  },
};

export default dashboard;
