import type { Plural } from '@/i18n/format';

/** Dashboard page (/dashboard): server-rendered body and its client widgets. Private page (noindex). */
const dashboard = {
  meta: {
    title: 'Dashboard',
    description: 'Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.',
  },
  eyebrow: 'Workspace • This device',
  heading: 'Your PDF workspace',
  /** {count} in-browser tools; {zero} is "0 bytes" in bold (key `zeroBytes`). */
  toolsReady: {
    one: '{count} in-browser tool ready • {zero} of your files uploaded by it',
    other: '{count} in-browser tools ready • {zero} of your files uploaded by them',
  } as Plural,
  zeroBytes: '0 bytes',
  howFilesAreHandled: 'How files are handled',
  settings: 'Settings',
  /** aria-label of the status cards. */
  status: 'Workspace status',
  browserTools: 'Browser tools',
  /** After the big number of ready tools. */
  ready: 'ready',
  runOnDevice: 'Run on this device',
  noUpload: '• no upload',
  cloudServices: 'Cloud services',
  /** After the big number of configured services. {total} is the number of services. */
  servicesOn: 'of {total} on',
  serviceStatus: 'Cloud service status',
  /** Short service names on the chips. */
  capabilities: {
    conversion: 'Office',
    ocr: 'OCR',
    ai: 'AI',
    'pdf-security': 'Security',
    repair: 'Repair',
    signing: 'Signing',
  },
  /** Screen-reader suffix of a chip. */
  configured: '(configured)',
  notConfigured: '(not configured)',
  plan: 'Plan',
  free: 'Free',
  noAccountNeeded: 'No account needed •',
  comparePlans: 'Compare plans',
  quickActions: 'Quick actions:',
  /** Quick action buttons (short). */
  actions: {
    imagesToPdf: 'Images to PDF',
    combine: 'Combine files',
    shrink: 'Shrink a PDF',
    cleanMetadata: 'Clean metadata',
  },
  popularTools: 'Popular tools',
  allInBrowser: '• All run in your browser',
  /** {count} is the number of tools. */
  exploreAll: 'Explore all {count} tools',
  categoriesLabel: 'Tool categories',
  /** Under a category name: {count} tools, {ready} of them available. */
  categoryTools: { one: '{count} tool • {ready} ready', other: '{count} tools • {ready} ready' } as Plural,

  /** Drop card (client). */
  dropzone: {
    engine: 'In-browser engine',
    /** {max} is a size in MB. */
    accepted: 'PDF, JPG, PNG, WebP up to {max} MB',
    title: 'Drop a document to get started',
    intro: 'Files stay in your browser — choose what to do with them next.',
    /** {count} files picked (2 or more). */
    selected: { one: '{count} file selected', other: '{count} files selected' } as Plural,
    /** {size} is a formatted size. */
    whatNext: '{size} • What would you like to do?',
    mixed: 'Mixed PDFs and images can’t go to one tool — pick files of one type.',
    chooseOther: 'Choose different files',
    browse: 'Browse files',
    unsupported: 'Please choose PDF or image files (JPG, PNG, WebP).',
    /** {max} is a size in MB. */
    tooLarge: 'Files larger than {max} MB can’t be processed in the browser.',
  },

  /** "Files in this tab" card (client). */
  memory: {
    title: 'Files in this tab',
    /** After the big number. */
    files: { one: 'file', other: 'files' } as Plural,
    /** {size} is a formatted size. */
    inMemory: '{size} in memory',
    notUploaded: 'Not uploaded',
  },

  /** "Recently used tools" card (client). */
  recent: {
    title: 'Recently used tools',
    onDevice: 'On this device',
    empty: 'No tools used yet',
    off: 'History is turned off',
    emptyHint: 'Tools you open will appear here. Only the tool name is remembered — never your files.',
    offHint: 'Turn on “Remember recently used tools” in Settings to see them here.',
    remembered: {
      one: '{count} tool remembered in this browser',
      other: '{count} tools remembered in this browser',
    } as Plural,
    manage: 'Manage',
  },
};

export default dashboard;
