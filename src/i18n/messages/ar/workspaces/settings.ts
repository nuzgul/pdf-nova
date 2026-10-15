import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: '',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description: '',
  },
  // Workspace settings
  eyebrow: '',
  // Settings
  heading: '',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro: '',
  // Engine: in-browser
  engineStatus: '',
  // Cloud: {count} of {total} services
  cloudStatus: '',
  // Settings sections
  sectionsLabel: '',
  sections: {
    // Privacy & data
    privacy: '',
    // Processing engine
    engine: '',
    // Cloud services
    cloud: '',
    // Account
    account: '',
  },
  privacy: {
    // Privacy & data
    title: '',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: '',
  },
  engine: {
    // Processing engine
    title: '',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro: '',
    items: {
      pdf: {
        // PDF engine
        title: '',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: '',
      },
      rendering: {
        // Rendering & text
        title: '',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: '',
      },
      images: {
        // Images
        title: '',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: '',
      },
      checksums: {
        // Checksums
        title: '',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: '',
      },
    },
  },
  account: {
    // Account & billing
    title: '',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro: '',
    // Current plan: {plan}
    currentPlan: '',
    // Free
    free: '',
    // Account
    account: '',
    // Compare plans
    comparePlans: '',
  },
  cloud: {
    // Cloud services
    title: '',
    // Set by the site operator, not per user.
    intro: '',
    services: {
      conversion: {
        // Office conversion
        name: '',
        // Word, Excel, PowerPoint ↔ PDF
        detail: '',
      },
      ocr: {
        // OCR
        name: '',
        // Text recognition for scans
        detail: '',
      },
      ai: {
        // AI assistant
        name: '',
        // Ask, summarize and translate with citations
        detail: '',
      },
      'pdf-security': {
        // Encryption
        name: '',
        // Protect and unlock PDFs
        detail: '',
      },
      repair: {
        // Repair
        name: '',
        // Rebuild damaged PDFs
        detail: '',
      },
      signing: {
        // Digital signatures
        name: '',
        // Certificate-based signing
        detail: '',
      },
    },
    tools: {
      // zero: {count} tools
      zero: '',
      // one: {count} tool
      one: '',
      // two: {count} tools
      two: '',
      // few: {count} tools
      few: '',
      // many: {count} tools
      many: '',
      // other: {count} tools
      other: '',
    },
    // Active
    active: '',
    // Not set up
    notSetUp: '',
  },
  localData: {
    // Local data
    title: '',
    // Clear what this browser holds for PDF NOVA.
    intro: '',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: '',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description: '',
      on: {
        // zero: On • {count} files in this tab
        zero: '',
        // one: On • {count} file in this tab
        one: '',
        // two: On • {count} files in this tab
        two: '',
        // few: On • {count} files in this tab
        few: '',
        // many: On • {count} files in this tab
        many: '',
        // other: On • {count} files in this tab
        other: '',
      },
      // Off • files are forgotten when you leave a tool
      off: '',
    },
    recent: {
      // Remember recently used tools
      label: '',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description: '',
      on: {
        // zero: On • {count} tools remembered
        zero: '',
        // one: On • {count} tool remembered
        one: '',
        // two: On • {count} tools remembered
        two: '',
        // few: On • {count} tools remembered
        few: '',
        // many: On • {count} tools remembered
        many: '',
        // other: On • {count} tools remembered
        other: '',
      },
      // Off • nothing is recorded
      off: '',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: '',
    // Files in this tab — memory only
    files: '',
    // Released when you close or reload the tab.
    filesHint: '',
    // Preferences and recent tool names — local storage
    prefs: '',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint: '',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: '',
    clearFilesBody: {
      // zero: Releases {count} files held in memory. Downloads you saved are not affected.
      zero: '',
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: '',
      // two: Releases {count} files held in memory. Downloads you saved are not affected.
      two: '',
      // few: Releases {count} files held in memory. Downloads you saved are not affected.
      few: '',
      // many: Releases {count} files held in memory. Downloads you saved are not affected.
      many: '',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other: '',
    },
    clearFilesButton: {
      // zero: Clear {count} files
      zero: '',
      // one: Clear {count} file
      one: '',
      // two: Clear {count} files
      two: '',
      // few: Clear {count} files
      few: '',
      // many: Clear {count} files
      many: '',
      // other: Clear {count} files
      other: '',
    },
    // Files cleared from this tab.
    filesCleared: '',
    // Reset local data
    resetTitle: '',
    resetBody: {
      // zero: Forgets {count} recent tools and restores default preferences in this browser.
      zero: '',
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: '',
      // two: Forgets {count} recent tools and restores default preferences in this browser.
      two: '',
      // few: Forgets {count} recent tools and restores default preferences in this browser.
      few: '',
      // many: Forgets {count} recent tools and restores default preferences in this browser.
      many: '',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other: '',
    },
    // Reset everything
    resetButton: '',
    // Local data reset.
    resetDone: '',
  },
  diagnostics: {
    // Browser diagnostics
    title: '',
    // Checking…
    checking: '',
    // READY
    ready: '',
    // LIMITED
    limited: '',
    // CPU threads
    cpuThreads: '',
    // Device memory
    deviceMemory: '',
    // Max local file
    maxFile: '',
    // Available
    available: '',
    // Missing
    missing: '',
    // Fallback
    fallback: '',
    // SHA-256 ready
    sha256Ready: '',
    // Unknown
    unknown: '',
    // Not reported
    notReported: '',
    // ≥ {size} GB
    memory: '',
    // {size} MB
    maxSize: '',
  },
};

export default settings;
