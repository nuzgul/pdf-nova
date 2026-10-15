import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: '',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description: '',
  },
  // Workspace • This device
  eyebrow: '',
  // Your PDF workspace
  heading: '',
  toolsReady: {
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: '',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '',
  },
  // 0 bytes
  zeroBytes: '',
  // How files are handled
  howFilesAreHandled: '',
  // Settings
  settings: '',
  // Workspace status
  status: '',
  // Browser tools
  browserTools: '',
  // ready
  ready: '',
  // Run on this device
  runOnDevice: '',
  // • no upload
  noUpload: '',
  // Cloud services
  cloudServices: '',
  // of {total} on
  servicesOn: '',
  // Cloud service status
  serviceStatus: '',
  capabilities: {
    // Office
    conversion: '',
    // OCR
    ocr: '',
    // AI
    ai: '',
    // Security
    'pdf-security': '',
    // Repair
    repair: '',
    // Signing
    signing: '',
  },
  // (configured)
  configured: '',
  // (not configured)
  notConfigured: '',
  // Plan
  plan: '',
  // Free
  free: '',
  // No account needed •
  noAccountNeeded: '',
  // Compare plans
  comparePlans: '',
  // Quick actions:
  quickActions: '',
  actions: {
    // Images to PDF
    imagesToPdf: '',
    // Combine files
    combine: '',
    // Shrink a PDF
    shrink: '',
    // Clean metadata
    cleanMetadata: '',
  },
  // Popular tools
  popularTools: '',
  // • All run in your browser
  allInBrowser: '',
  // Explore all {count} tools
  exploreAll: '',
  // Tool categories
  categoriesLabel: '',
  categoryTools: {
    // one: {count} tool • {ready} ready
    one: '',
    // other: {count} tools • {ready} ready
    other: '',
  },
  dropzone: {
    // In-browser engine
    engine: '',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: '',
    // Drop a document to get started
    title: '',
    // Files stay in your browser — choose what to do with them next.
    intro: '',
    selected: {
      // one: {count} file selected
      one: '',
      // other: {count} files selected
      other: '',
    },
    // {size} • What would you like to do?
    whatNext: '',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed: '',
    // Choose different files
    chooseOther: '',
    // Browse files
    browse: '',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: '',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: '',
  },
  memory: {
    // Files in this tab
    title: '',
    files: {
      // one: file
      one: '',
      // other: files
      other: '',
    },
    // {size} in memory
    inMemory: '',
    // Not uploaded
    notUploaded: '',
  },
  recent: {
    // Recently used tools
    title: '',
    // On this device
    onDevice: '',
    // No tools used yet
    empty: '',
    // History is turned off
    off: '',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint: '',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint: '',
    remembered: {
      // one: {count} tool remembered in this browser
      one: '',
      // other: {count} tools remembered in this browser
      other: '',
    },
    // Manage
    manage: '',
  },
};

export default dashboard;
