import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: 'Einstellungen',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description:
      'Datenschutz-, Verarbeitungs- und Cloud-Dienst-Einstellungen für PDF NOVA in diesem Browser.',
  },
  // Workspace settings
  eyebrow: 'Arbeitsbereich-Einstellungen',
  // Settings
  heading: 'Einstellungen',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro:
    'Steuern Sie, was PDF NOVA in diesem Browser speichert, und sehen Sie, wie Dateien verarbeitet werden.',
  // Engine: in-browser
  engineStatus: 'Engine: im Browser',
  // Cloud: {count} of {total} services
  cloudStatus: 'Cloud: {count} von {total} Diensten',
  // Settings sections
  sectionsLabel: 'Einstellungsbereiche',
  sections: {
    // Privacy & data
    privacy: 'Datenschutz & Daten',
    // Processing engine
    engine: 'Verarbeitungs-Engine',
    // Cloud services
    cloud: 'Cloud-Dienste',
    // Account
    account: 'Konto',
  },
  privacy: {
    // Privacy & data
    title: 'Datenschutz & Daten',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: 'Nur in diesem Browser gespeichert. Nichts davon wird an einen Server gesendet.',
  },
  engine: {
    // Processing engine
    title: 'Verarbeitungs-Engine',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro:
      'So funktionieren die Werkzeuge im Browser. Es ist nichts zu konfigurieren – sie laufen automatisch auf Ihrem Gerät.',
    items: {
      pdf: {
        // PDF engine
        title: 'PDF-Engine',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: 'pdf-lib in einem Web Worker – Zusammenfügen, Teilen, Bearbeiten und Komprimieren, ohne dass die Seite einfriert.',
      },
      rendering: {
        // Rendering & text
        title: 'Darstellung & Text',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: 'pdf.js rendert Vorschauen und extrahiert Text; es wird nur geladen, wenn ein Werkzeug es benötigt.',
      },
      images: {
        // Images
        title: 'Bilder',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: 'Das Canvas Ihres Browsers kodiert JPG, PNG und WebP – ganz ohne Bilddienst.',
      },
      checksums: {
        // Checksums
        title: 'Prüfsummen',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: 'Web Crypto berechnet für jedes Ergebnis auf Ihrem Gerät eine SHA-256-Prüfsumme.',
      },
    },
  },
  account: {
    // Account & billing
    title: 'Konto & Abrechnung',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro:
      'Melden Sie sich an, verwalten Sie Ihre Geräte oder löschen Sie Ihr Konto auf der Seite „Konto“. Jedes kostenlose Werkzeug funktioniert auch ohne Anmeldung.',
    // Current plan: {plan}
    currentPlan: 'Aktueller Tarif: {plan}',
    // Free
    free: 'Kostenlos',
    // Account
    account: 'Konto',
    // Compare plans
    comparePlans: 'Tarife vergleichen',
  },
  cloud: {
    // Cloud services
    title: 'Cloud-Dienste',
    // Set by the site operator, not per user.
    intro: 'Vom Betreiber der Website festgelegt, nicht pro Nutzer.',
    services: {
      conversion: {
        // Office conversion
        name: 'Office-Konvertierung',
        // Word, Excel, PowerPoint ↔ PDF
        detail: 'Word, Excel, PowerPoint ↔ PDF',
      },
      ocr: {
        // OCR
        name: 'OCR',
        // Text recognition for scans
        detail: 'Texterkennung für Scans',
      },
      ai: {
        // AI assistant
        name: 'KI-Assistent',
        // Ask, summarize and translate with citations
        detail: 'Fragen, zusammenfassen und übersetzen mit Quellenangaben',
      },
      'pdf-security': {
        // Encryption
        name: 'Verschlüsselung',
        // Protect and unlock PDFs
        detail: 'PDFs schützen und entsperren',
      },
      repair: {
        // Repair
        name: 'Reparatur',
        // Rebuild damaged PDFs
        detail: 'Beschädigte PDFs neu aufbauen',
      },
      signing: {
        // Digital signatures
        name: 'Digitale Signaturen',
        // Certificate-based signing
        detail: 'Zertifikatsbasiertes Signieren',
      },
    },
    tools: {
      // one: {count} tool
      one: '{count} Werkzeug',
      // other: {count} tools
      other: '{count} Werkzeuge',
    },
    // Active
    active: 'Aktiv',
    // Not set up
    notSetUp: 'Nicht eingerichtet',
  },
  localData: {
    // Local data
    title: 'Lokale Daten',
    // Clear what this browser holds for PDF NOVA.
    intro: 'Löschen Sie, was dieser Browser für PDF NOVA speichert.',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: 'Dateien werkzeugübergreifend wiederverwenden',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description:
        'Dateien, die Sie in diesem Tab öffnen oder erstellen, bleiben erhalten, damit Sie sie an ein anderes Werkzeug übergeben können. Nur im Arbeitsspeicher – nie gespeichert oder hochgeladen.',
      on: {
        // one: On • {count} file in this tab
        one: 'Ein • {count} Datei in diesem Tab',
        // other: On • {count} files in this tab
        other: 'Ein • {count} Dateien in diesem Tab',
      },
      // Off • files are forgotten when you leave a tool
      off: 'Aus • Dateien werden vergessen, wenn Sie ein Werkzeug verlassen',
    },
    recent: {
      // Remember recently used tools
      label: 'Zuletzt verwendete Werkzeuge merken',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description:
        'Zeigt Ihre letzten Werkzeuge im Dashboard an. Es werden nur Werkzeugnamen und Zeiten in diesem Browser gespeichert.',
      on: {
        // one: On • {count} tool remembered
        one: 'Ein • {count} Werkzeug gemerkt',
        // other: On • {count} tools remembered
        other: 'Ein • {count} Werkzeuge gemerkt',
      },
      // Off • nothing is recorded
      off: 'Aus • es wird nichts aufgezeichnet',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: 'Was diese Website in Ihrem Browser speichert',
    // Files in this tab — memory only
    files: 'Dateien in diesem Tab – nur Arbeitsspeicher',
    // Released when you close or reload the tab.
    filesHint: 'Wird freigegeben, wenn Sie den Tab schließen oder neu laden.',
    // Preferences and recent tool names — local storage
    prefs: 'Einstellungen und zuletzt verwendete Werkzeugnamen – lokaler Speicher',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint: 'Niemals Dateinamen oder Inhalte. Die Werkzeuge im Browser setzen keine Cookies oder Tracker.',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: 'Dateien aus diesem Tab löschen',
    clearFilesBody: {
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: 'Gibt {count} im Arbeitsspeicher gehaltene Datei frei. Gespeicherte Downloads sind nicht betroffen.',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other:
        'Gibt {count} im Arbeitsspeicher gehaltene Dateien frei. Gespeicherte Downloads sind nicht betroffen.',
    },
    clearFilesButton: {
      // one: Clear {count} file
      one: '{count} Datei löschen',
      // other: Clear {count} files
      other: '{count} Dateien löschen',
    },
    // Files cleared from this tab.
    filesCleared: 'Dateien aus diesem Tab gelöscht.',
    // Reset local data
    resetTitle: 'Lokale Daten zurücksetzen',
    resetBody: {
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: 'Vergisst {count} zuletzt verwendetes Werkzeug und stellt die Standardeinstellungen in diesem Browser wieder her.',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other:
        'Vergisst {count} zuletzt verwendete Werkzeuge und stellt die Standardeinstellungen in diesem Browser wieder her.',
    },
    // Reset everything
    resetButton: 'Alles zurücksetzen',
    // Local data reset.
    resetDone: 'Lokale Daten zurückgesetzt.',
  },
  diagnostics: {
    // Browser diagnostics
    title: 'Browser-Diagnose',
    // Checking…
    checking: 'Wird geprüft …',
    // READY
    ready: 'BEREIT',
    // LIMITED
    limited: 'EINGESCHRÄNKT',
    // CPU threads
    cpuThreads: 'CPU-Threads',
    // Device memory
    deviceMemory: 'Gerätespeicher',
    // Max local file
    maxFile: 'Max. lokale Datei',
    // Available
    available: 'Verfügbar',
    // Missing
    missing: 'Fehlt',
    // Fallback
    fallback: 'Fallback',
    // SHA-256 ready
    sha256Ready: 'SHA-256 bereit',
    // Unknown
    unknown: 'Unbekannt',
    // Not reported
    notReported: 'Nicht gemeldet',
    // ≥ {size} GB
    memory: '≥ {size} GB',
    // {size} MB
    maxSize: '{size} MB',
  },
};

export default settings;
