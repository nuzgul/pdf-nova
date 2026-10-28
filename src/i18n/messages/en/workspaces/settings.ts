import type { Plural } from '@/i18n/format';

/**
 * Settings page (/settings): server-rendered body and its client sections. Private page (noindex).
 * Technology names (pdf-lib, pdf.js, Web Workers, WebAssembly, Web Crypto, OffscreenCanvas, SHA-256) stay as is.
 */
const settings = {
  meta: {
    title: 'Settings',
    description: 'Privacy, processing and cloud service settings for PDF NOVA in this browser.',
  },
  eyebrow: 'Workspace settings',
  heading: 'Settings',
  intro: 'Control what PDF NOVA remembers in this browser, and see how files are processed.',
  engineStatus: 'Engine: in-browser',
  /** {count} configured services of {total}. */
  cloudStatus: 'Cloud: {count} of {total} services',
  sectionsLabel: 'Settings sections',
  sections: {
    privacy: 'Privacy & data',
    engine: 'Processing engine',
    cloud: 'Cloud services',
    account: 'Account',
  },
  privacy: {
    title: 'Privacy & data',
    intro: 'Stored in this browser only. Nothing here is sent to a server.',
  },
  engine: {
    title: 'Processing engine',
    intro:
      'How in-browser tools work. There is nothing to configure — they run on your device automatically.',
    items: {
      pdf: {
        title: 'PDF engine',
        body: 'pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.',
      },
      rendering: {
        title: 'Rendering & text',
        body: 'pdf.js renders previews and extracts text, loaded only when a tool needs it.',
      },
      images: {
        title: 'Images',
        body: 'Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.',
      },
      checksums: {
        title: 'Checksums',
        body: 'Web Crypto computes a SHA-256 checksum for every result, on your device.',
      },
    },
  },
  account: {
    title: 'Account & billing',
    intro:
      'Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.',
    /** {plan} is the plan name in bold. */
    currentPlan: 'Current plan: {plan}',
    free: 'Free',
    account: 'Account',
    comparePlans: 'Compare plans',
  },
  cloud: {
    title: 'Cloud services',
    intro: 'Set by the site operator, not per user.',
    services: {
      conversion: { name: 'Office conversion', detail: 'Word, Excel, PowerPoint ↔ PDF' },
      ocr: { name: 'OCR', detail: 'Text recognition for scans' },
      ai: { name: 'AI assistant', detail: 'Ask, summarize and translate with citations' },
      'pdf-security': { name: 'Encryption', detail: 'Protect and unlock PDFs' },
      repair: { name: 'Repair', detail: 'Rebuild damaged PDFs' },
      signing: { name: 'Digital signatures', detail: 'Certificate-based signing' },
    },
    /** Appended after the detail: " • 3 tools". */
    tools: { one: '{count} tool', other: '{count} tools' } as Plural,
    active: 'Active',
    notSetUp: 'Not set up',
  },
  localData: {
    title: 'Local data',
    intro: 'Clear what this browser holds for PDF NOVA.',
  },

  /** Privacy switches (client). */
  switches: {
    files: {
      label: 'Reuse files across tools',
      description:
        'Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.',
      on: { one: 'On • {count} file in this tab', other: 'On • {count} files in this tab' } as Plural,
      off: 'Off • files are forgotten when you leave a tool',
    },
    recent: {
      label: 'Remember recently used tools',
      description:
        'Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.',
      on: { one: 'On • {count} tool remembered', other: 'On • {count} tools remembered' } as Plural,
      off: 'Off • nothing is recorded',
    },
  },
  kept: {
    heading: 'What this site keeps in your browser',
    files: 'Files in this tab — memory only',
    filesHint: 'Released when you close or reload the tab.',
    prefs: 'Preferences and recent tool names — local storage',
    prefsHint: 'Never file names or contents. No cookies or trackers are set by the in-browser tools.',
  },

  /** Danger zone (client). */
  reset: {
    clearFilesTitle: 'Clear files from this tab',
    clearFilesBody: {
      one: 'Releases {count} file held in memory. Downloads you saved are not affected.',
      other: 'Releases {count} files held in memory. Downloads you saved are not affected.',
    } as Plural,
    clearFilesButton: { one: 'Clear {count} file', other: 'Clear {count} files' } as Plural,
    filesCleared: 'Files cleared from this tab.',
    resetTitle: 'Reset local data',
    resetBody: {
      one: 'Forgets {count} recent tool and restores default preferences in this browser.',
      other: 'Forgets {count} recent tools and restores default preferences in this browser.',
    } as Plural,
    resetButton: 'Reset everything',
    resetDone: 'Local data reset.',
  },

  /** Browser diagnostics card (client). Row names are technology names (keep). */
  diagnostics: {
    title: 'Browser diagnostics',
    checking: 'Checking…',
    ready: 'READY',
    limited: 'LIMITED',
    cpuThreads: 'CPU threads',
    deviceMemory: 'Device memory',
    maxFile: 'Max local file',
    available: 'Available',
    missing: 'Missing',
    fallback: 'Fallback',
    sha256Ready: 'SHA-256 ready',
    unknown: 'Unknown',
    notReported: 'Not reported',
    /** {size} is a number of gigabytes. */
    memory: '≥ {size} GB',
    /** {size} is a number of megabytes. */
    maxSize: '{size} MB',
  },
};

export default settings;
