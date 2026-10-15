import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: 'Ajustes',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description: 'Ajustes de privacidad, procesamiento y servicios en la nube de PDF NOVA en este navegador.',
  },
  // Workspace settings
  eyebrow: 'Ajustes del espacio de trabajo',
  // Settings
  heading: 'Ajustes',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro: 'Controle lo que PDF NOVA recuerda en este navegador y vea cómo se procesan los archivos.',
  // Engine: in-browser
  engineStatus: 'Motor: en el navegador',
  // Cloud: {count} of {total} services
  cloudStatus: 'Nube: {count} de {total} servicios',
  // Settings sections
  sectionsLabel: 'Secciones de ajustes',
  sections: {
    // Privacy & data
    privacy: 'Privacidad y datos',
    // Processing engine
    engine: 'Motor de procesamiento',
    // Cloud services
    cloud: 'Servicios en la nube',
    // Account
    account: 'Cuenta',
  },
  privacy: {
    // Privacy & data
    title: 'Privacidad y datos',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: 'Se almacena solo en este navegador. Nada de esto se envía a un servidor.',
  },
  engine: {
    // Processing engine
    title: 'Motor de procesamiento',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro:
      'Cómo funcionan las herramientas del navegador. No hay nada que configurar: se ejecutan automáticamente en su dispositivo.',
    items: {
      pdf: {
        // PDF engine
        title: 'Motor de PDF',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: 'pdf-lib en un Web Worker: unir, dividir, editar y comprimir sin bloquear la página.',
      },
      rendering: {
        // Rendering & text
        title: 'Renderizado y texto',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: 'pdf.js genera las vistas previas y extrae el texto, y solo se carga cuando una herramienta lo necesita.',
      },
      images: {
        // Images
        title: 'Imágenes',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: 'El lienzo (canvas) de su navegador codifica JPG, PNG y WebP: no interviene ningún servicio de imágenes.',
      },
      checksums: {
        // Checksums
        title: 'Sumas de comprobación',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: 'Web Crypto calcula una suma de comprobación SHA-256 para cada resultado, en su dispositivo.',
      },
    },
  },
  account: {
    // Account & billing
    title: 'Cuenta y facturación',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro:
      'Inicie sesión, gestione sus dispositivos o elimine su cuenta en la página Cuenta. Todas las herramientas gratuitas funcionan sin iniciar sesión.',
    // Current plan: {plan}
    currentPlan: 'Plan actual: {plan}',
    // Free
    free: 'Gratis',
    // Account
    account: 'Cuenta',
    // Compare plans
    comparePlans: 'Comparar planes',
  },
  cloud: {
    // Cloud services
    title: 'Servicios en la nube',
    // Set by the site operator, not per user.
    intro: 'Los define el operador del sitio, no cada usuario.',
    services: {
      conversion: {
        // Office conversion
        name: 'Conversión de Office',
        // Word, Excel, PowerPoint ↔ PDF
        detail: 'Word, Excel, PowerPoint ↔ PDF',
      },
      ocr: {
        // OCR
        name: 'OCR',
        // Text recognition for scans
        detail: 'Reconocimiento de texto para escaneos',
      },
      ai: {
        // AI assistant
        name: 'Asistente de IA',
        // Ask, summarize and translate with citations
        detail: 'Pregunte, resuma y traduzca con citas',
      },
      'pdf-security': {
        // Encryption
        name: 'Cifrado',
        // Protect and unlock PDFs
        detail: 'Proteja y desbloquee PDF',
      },
      repair: {
        // Repair
        name: 'Reparación',
        // Rebuild damaged PDFs
        detail: 'Reconstruya PDF dañados',
      },
      signing: {
        // Digital signatures
        name: 'Firmas digitales',
        // Certificate-based signing
        detail: 'Firma basada en certificados',
      },
    },
    tools: {
      // one: {count} tool
      one: '{count} herramienta',
      // other: {count} tools
      other: '{count} herramientas',
    },
    // Active
    active: 'Activo',
    // Not set up
    notSetUp: 'Sin configurar',
  },
  localData: {
    // Local data
    title: 'Datos locales',
    // Clear what this browser holds for PDF NOVA.
    intro: 'Borre lo que este navegador conserva de PDF NOVA.',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: 'Reutilizar archivos entre herramientas',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description:
        'Conserve los archivos que abre o crea en esta pestaña para poder enviarlos a otra herramienta. Solo en memoria: nunca se guardan ni se suben.',
      on: {
        // one: On • {count} file in this tab
        one: 'Activado • {count} archivo en esta pestaña',
        // other: On • {count} files in this tab
        other: 'Activado • {count} archivos en esta pestaña',
      },
      // Off • files are forgotten when you leave a tool
      off: 'Desactivado • los archivos se olvidan al salir de una herramienta',
    },
    recent: {
      // Remember recently used tools
      label: 'Recordar las herramientas usadas recientemente',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description:
        'Muestra sus herramientas recientes en el panel. Solo se almacenan los nombres de las herramientas y las horas, en este navegador.',
      on: {
        // one: On • {count} tool remembered
        one: 'Activado • {count} herramienta recordada',
        // other: On • {count} tools remembered
        other: 'Activado • {count} herramientas recordadas',
      },
      // Off • nothing is recorded
      off: 'Desactivado • no se registra nada',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: 'Lo que este sitio conserva en su navegador',
    // Files in this tab — memory only
    files: 'Archivos de esta pestaña: solo en memoria',
    // Released when you close or reload the tab.
    filesHint: 'Se liberan al cerrar o recargar la pestaña.',
    // Preferences and recent tool names — local storage
    prefs: 'Preferencias y nombres de herramientas recientes: almacenamiento local',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint:
      'Nunca nombres de archivo ni contenidos. Las herramientas del navegador no establecen cookies ni rastreadores.',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: 'Borrar los archivos de esta pestaña',
    clearFilesBody: {
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: 'Libera {count} archivo conservado en memoria. Las descargas que haya guardado no se ven afectadas.',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other:
        'Libera {count} archivos conservados en memoria. Las descargas que haya guardado no se ven afectadas.',
    },
    clearFilesButton: {
      // one: Clear {count} file
      one: 'Borrar {count} archivo',
      // other: Clear {count} files
      other: 'Borrar {count} archivos',
    },
    // Files cleared from this tab.
    filesCleared: 'Archivos borrados de esta pestaña.',
    // Reset local data
    resetTitle: 'Restablecer los datos locales',
    resetBody: {
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: 'Olvida {count} herramienta reciente y restablece las preferencias predeterminadas en este navegador.',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other:
        'Olvida {count} herramientas recientes y restablece las preferencias predeterminadas en este navegador.',
    },
    // Reset everything
    resetButton: 'Restablecer todo',
    // Local data reset.
    resetDone: 'Datos locales restablecidos.',
  },
  diagnostics: {
    // Browser diagnostics
    title: 'Diagnóstico del navegador',
    // Checking…
    checking: 'Comprobando…',
    // READY
    ready: 'LISTO',
    // LIMITED
    limited: 'LIMITADO',
    // CPU threads
    cpuThreads: 'Hilos de CPU',
    // Device memory
    deviceMemory: 'Memoria del dispositivo',
    // Max local file
    maxFile: 'Tamaño máx. de archivo local',
    // Available
    available: 'Disponible',
    // Missing
    missing: 'No disponible',
    // Fallback
    fallback: 'Alternativa',
    // SHA-256 ready
    sha256Ready: 'SHA-256 listo',
    // Unknown
    unknown: 'Desconocido',
    // Not reported
    notReported: 'No indicado',
    // ≥ {size} GB
    memory: '≥ {size} GB',
    // {size} MB
    maxSize: '{size} MB',
  },
};

export default settings;
