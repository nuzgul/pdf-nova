import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: 'Impostazioni',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description: 'Impostazioni di privacy, elaborazione e servizi cloud di PDF NOVA in questo browser.',
  },
  // Workspace settings
  eyebrow: 'Impostazioni dell’area di lavoro',
  // Settings
  heading: 'Impostazioni',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro: 'Controlla cosa PDF NOVA ricorda in questo browser e scopri come vengono elaborati i file.',
  // Engine: in-browser
  engineStatus: 'Motore: nel browser',
  // Cloud: {count} of {total} services
  cloudStatus: 'Cloud: {count} servizi su {total}',
  // Settings sections
  sectionsLabel: 'Sezioni delle impostazioni',
  sections: {
    // Privacy & data
    privacy: 'Privacy e dati',
    // Processing engine
    engine: 'Motore di elaborazione',
    // Cloud services
    cloud: 'Servizi cloud',
    // Account
    account: 'Account',
  },
  privacy: {
    // Privacy & data
    title: 'Privacy e dati',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: 'Memorizzato solo in questo browser. Nulla di ciò che trovi qui viene inviato a un server.',
  },
  engine: {
    // Processing engine
    title: 'Motore di elaborazione',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro:
      'Come funzionano gli strumenti nel browser. Non c’è nulla da configurare: vengono eseguiti automaticamente sul tuo dispositivo.',
    items: {
      pdf: {
        // PDF engine
        title: 'Motore PDF',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: 'pdf-lib in un Web Worker — unisci, dividi, modifica e comprimi senza bloccare la pagina.',
      },
      rendering: {
        // Rendering & text
        title: 'Rendering e testo',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: 'pdf.js genera le anteprime ed estrae il testo, e viene caricato solo quando serve a uno strumento.',
      },
      images: {
        // Images
        title: 'Immagini',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: 'Il canvas del tuo browser codifica JPG, PNG e WebP — nessun servizio di immagini coinvolto.',
      },
      checksums: {
        // Checksums
        title: 'Checksum',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: 'Web Crypto calcola un checksum SHA-256 per ogni risultato, sul tuo dispositivo.',
      },
    },
  },
  account: {
    // Account & billing
    title: 'Account e fatturazione',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro:
      'Accedi, gestisci i tuoi dispositivi o elimina il tuo account nella pagina Account. Ogni strumento gratuito funziona senza accedere.',
    // Current plan: {plan}
    currentPlan: 'Piano attuale: {plan}',
    // Free
    free: 'Gratuito',
    // Account
    account: 'Account',
    // Compare plans
    comparePlans: 'Confronta i piani',
  },
  cloud: {
    // Cloud services
    title: 'Servizi cloud',
    // Set by the site operator, not per user.
    intro: 'Impostati dal gestore del sito, non per singolo utente.',
    services: {
      conversion: {
        // Office conversion
        name: 'Conversione Office',
        // Word, Excel, PowerPoint ↔ PDF
        detail: 'Word, Excel, PowerPoint ↔ PDF',
      },
      ocr: {
        // OCR
        name: 'OCR',
        // Text recognition for scans
        detail: 'Riconoscimento del testo per le scansioni',
      },
      ai: {
        // AI assistant
        name: 'Assistente IA',
        // Ask, summarize and translate with citations
        detail: 'Fai domande, riassumi e traduci con citazioni',
      },
      'pdf-security': {
        // Encryption
        name: 'Cifratura',
        // Protect and unlock PDFs
        detail: 'Proteggi e sblocca i PDF',
      },
      repair: {
        // Repair
        name: 'Riparazione',
        // Rebuild damaged PDFs
        detail: 'Ricostruisci i PDF danneggiati',
      },
      signing: {
        // Digital signatures
        name: 'Firme digitali',
        // Certificate-based signing
        detail: 'Firma basata su certificato',
      },
    },
    tools: {
      // one: {count} tool
      one: '{count} strumento',
      // other: {count} tools
      other: '{count} strumenti',
    },
    // Active
    active: 'Attivo',
    // Not set up
    notSetUp: 'Non configurato',
  },
  localData: {
    // Local data
    title: 'Dati locali',
    // Clear what this browser holds for PDF NOVA.
    intro: 'Cancella ciò che questo browser conserva per PDF NOVA.',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: 'Riutilizza i file tra gli strumenti',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description:
        'Conserva i file che apri o crei in questa scheda per poterli inviare a un altro strumento. Solo in memoria — mai salvati né caricati.',
      on: {
        // one: On • {count} file in this tab
        one: 'Attivo • {count} file in questa scheda',
        // other: On • {count} files in this tab
        other: 'Attivo • {count} file in questa scheda',
      },
      // Off • files are forgotten when you leave a tool
      off: 'Disattivato • i file vengono dimenticati quando lasci uno strumento',
    },
    recent: {
      // Remember recently used tools
      label: 'Ricorda gli strumenti usati di recente',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description:
        'Mostra gli strumenti recenti nella dashboard. Vengono memorizzati solo i nomi degli strumenti e gli orari, in questo browser.',
      on: {
        // one: On • {count} tool remembered
        one: 'Attivo • {count} strumento ricordato',
        // other: On • {count} tools remembered
        other: 'Attivo • {count} strumenti ricordati',
      },
      // Off • nothing is recorded
      off: 'Disattivato • non viene registrato nulla',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: 'Cosa conserva questo sito nel tuo browser',
    // Files in this tab — memory only
    files: 'File in questa scheda — solo memoria',
    // Released when you close or reload the tab.
    filesHint: 'Vengono rilasciati quando chiudi o ricarichi la scheda.',
    // Preferences and recent tool names — local storage
    prefs: 'Preferenze e nomi degli strumenti recenti — local storage',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint:
      'Mai i nomi o i contenuti dei file. Gli strumenti nel browser non impostano cookie né tracker.',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: 'Svuota i file di questa scheda',
    clearFilesBody: {
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: 'Rilascia {count} file conservato in memoria. I download che hai salvato non vengono toccati.',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other: 'Rilascia {count} file conservati in memoria. I download che hai salvato non vengono toccati.',
    },
    clearFilesButton: {
      // one: Clear {count} file
      one: 'Svuota {count} file',
      // other: Clear {count} files
      other: 'Svuota {count} file',
    },
    // Files cleared from this tab.
    filesCleared: 'File rimossi da questa scheda.',
    // Reset local data
    resetTitle: 'Reimposta i dati locali',
    resetBody: {
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: 'Dimentica {count} strumento recente e ripristina le preferenze predefinite in questo browser.',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other: 'Dimentica {count} strumenti recenti e ripristina le preferenze predefinite in questo browser.',
    },
    // Reset everything
    resetButton: 'Reimposta tutto',
    // Local data reset.
    resetDone: 'Dati locali reimpostati.',
  },
  diagnostics: {
    // Browser diagnostics
    title: 'Diagnostica del browser',
    // Checking…
    checking: 'Verifica in corso…',
    // READY
    ready: 'PRONTO',
    // LIMITED
    limited: 'LIMITATO',
    // CPU threads
    cpuThreads: 'Thread CPU',
    // Device memory
    deviceMemory: 'Memoria del dispositivo',
    // Max local file
    maxFile: 'File locale massimo',
    // Available
    available: 'Disponibile',
    // Missing
    missing: 'Mancante',
    // Fallback
    fallback: 'Alternativa',
    // SHA-256 ready
    sha256Ready: 'SHA-256 pronto',
    // Unknown
    unknown: 'Sconosciuto',
    // Not reported
    notReported: 'Non riportato',
    // ≥ {size} GB
    memory: '≥ {size} GB',
    // {size} MB
    maxSize: '{size} MB',
  },
};

export default settings;
