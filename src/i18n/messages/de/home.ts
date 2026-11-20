import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/home.ts). Missing or '' keys fall back to English. */
const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free PDF Editor: Edit PDF Text, Convert, Merge & Sign
    title: 'PDF NOVA – Kostenloser PDF-Editor: Text bearbeiten, konvertieren',
    // Edit the existing text in any PDF and keep its original style. Merge, split, compress, convert and sign too — free, in your browser, files stay on your device.
    description:
      'Bearbeiten Sie den vorhandenen Text im PDF und behalten Sie den Originalstil. Dazu Zusammenfügen, Teilen, Komprimieren, Konvertieren, Signieren – gratis im Browser.',
  },
  hero: {
    // All-in-one PDF workspace • Core tools run in your browser
    eyebrow: 'Komplett-Arbeitsbereich für PDFs • Kernwerkzeuge laufen in Ihrem Browser',
    // Everything you need for PDFs.
    titleLine1: 'Alles, was Sie für PDFs brauchen.',
    // In one place.
    titleLine2: 'An einem Ort.',
    // Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.
    intro:
      'Bearbeiten, zusammenfügen, konvertieren, signieren und organisieren Sie PDFs mit kostenlosen Browser-Werkzeugen, darunter OCR und Passwortschutz. Entdecken Sie das gesamte Verzeichnis und finden Sie das passende Werkzeug für Ihre Aufgabe.',
    // No upload for local tools
    noUpload: 'Kein Upload bei lokalen Werkzeugen',
    // No sign-up required
    noSignUp: 'Keine Anmeldung erforderlich',
    // No watermarks
    noWatermarks: 'Keine Wasserzeichen',
    previewNote: 'Eine echte Sitzung im PDF NOVA-Editor, im Browser aufgezeichnet.',
  },
  // All {count} tools
  marquee: 'Alle {count} Werkzeuge',
  pauseMotion: 'Animation anhalten',
  // Document Engine
  brandTagline: 'Dokumenten-Engine',
  catalog: {
    // Architectural dock // document tools
    eyebrow: 'Architektur-Dock // Dokumentwerkzeuge',
    // Precision Instruments Catalog
    title: 'Katalog der Präzisionsinstrumente',
    // Focused tools for everyday document work. Choose an instrument and get started.
    intro:
      'Gezielte Werkzeuge für die tägliche Dokumentenarbeit. Wählen Sie ein Instrument und legen Sie los.',
    // Filter tools
    filterLabel: 'Werkzeuge filtern',
    // Popular tools
    popular: 'Beliebte Werkzeuge',
    groups: {
      edit: {
        // Edit & Markup
        label: 'Bearbeiten & Markieren',
        // Edit & document markup
        title: 'Bearbeiten & Dokumentmarkierung',
      },
      convert: {
        // Convert
        label: 'Konvertieren',
        // Convert, collate & text extraction
        title: 'Konvertieren, Zusammenstellen & Textextraktion',
      },
      organize: {
        // Organize
        label: 'Organisieren',
        // Pages & document structure
        title: 'Seiten & Dokumentstruktur',
      },
      security: {
        // Security
        label: 'Sicherheit',
        // Security & privacy
        title: 'Sicherheit & Datenschutz',
      },
      sign: {
        // Sign & Forms
        label: 'Signieren & Formulare',
        // Signatures & interactive forms
        title: 'Signaturen & interaktive Formulare',
      },
      ai: {
        // Intelligence
        label: 'Intelligenz',
        // Compare & document intelligence
        title: 'Vergleichen & Dokumentenintelligenz',
      },
    },
    // ■ Category {number}: {title}
    groupHeading: '■ Kategorie {number}: {title}',
    // {count} instruments // suite {suite}
    groupMeta: '{count} Instrumente // Suite {suite}',
    // Flagship instrument
    flagshipEyebrow: 'Flaggschiff-Instrument',
    // {tool} & Document Markup
    flagshipTitle: '{tool} & Dokumentmarkierung',
    // Add text, images and annotations. Match detected text styles with visual replacement overlays.
    flagshipBody:
      'Fügen Sie Text, Bilder und Anmerkungen hinzu. Erkannte Textstile werden mit visuellen Ersatz-Overlays abgeglichen.',
    // Direct object manipulation
    flagshipDetail: 'Direkte Objektmanipulation',
    // In your browser
    inBrowser: 'In Ihrem Browser',
    // Not available yet
    notAvailable: 'Noch nicht verfügbar',
    // Open {tool}
    openTool: '{tool} öffnen',
    // Launch Editor
    launchEditor: 'Editor starten',
    // Explore
    explore: 'Entdecken',
    // Explore all {count} tools in the directory
    allTools: 'Alle {count} Werkzeuge im Verzeichnis entdecken',
  },
  security: {
    // Document architecture // Privacy & performance
    eyebrow: 'Dokumentarchitektur // Datenschutz & Leistung',
    // A Lighter Way to Work with PDFs.
    title: 'Eine leichtere Art, mit PDFs zu arbeiten.',
    // Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.
    intro:
      'Beginnen Sie in Ihrem Browser. Wählen Sie lokale Werkzeuge für die tägliche Arbeit – mit klaren Grenzen bei Funktionen, die von einem Server abhängen.',
    light: {
      // Know your processing route
      eyebrow: 'Kennen Sie Ihren Verarbeitungsweg',
      // Choose the right tool for the job
      title: 'Wählen Sie das richtige Werkzeug für die Aufgabe',
      items: [
        {
          // Provider-dependent conversions
          title: 'Anbieterabhängige Konvertierungen',
          // Office conversions need an available server engine. Availability is shown before you begin.
          body: 'Office-Konvertierungen benötigen eine verfügbare Server-Engine. Die Verfügbarkeit wird vor dem Start angezeigt.',
        },
        {
          // AI is an optional service
          title: 'KI ist ein optionaler Dienst',
          // AI tools require a configured provider. Their data handling differs from local PDF processing.
          body: 'KI-Werkzeuge erfordern einen konfigurierten Anbieter. Ihre Datenverarbeitung unterscheidet sich von der lokalen PDF-Verarbeitung.',
        },
        {
          // Understand editing limits
          title: 'Grenzen der Bearbeitung verstehen',
          // Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.
          body: 'Der Textersatz nutzt ein visuelles Overlay. Dauerhaftes Schwärzen ist ein separates Werkzeug, das betroffene Seiten neu aufbaut.',
        },
      ],
      // Check tool availability
      link: 'Verfügbarkeit der Werkzeuge prüfen',
    },
    dark: {
      // Browser-based document workspace
      eyebrow: 'Browserbasierter Dokumenten-Arbeitsbereich',
      // Local core tools
      tag: 'Lokale Kernwerkzeuge',
      // PDF NOVA Browser Runtime
      title: 'PDF NOVA Browser-Laufzeit',
      items: [
        {
          // No desktop installation
          title: 'Keine Desktop-Installation',
          // Open a tool and work in your browser. PDF engines load when you need them.
          body: 'Öffnen Sie ein Werkzeug und arbeiten Sie in Ihrem Browser. PDF-Engines werden geladen, wenn Sie sie brauchen.',
        },
        {
          // Your files stay on your device
          title: 'Ihre Dateien bleiben auf Ihrem Gerät',
          // Local tools process documents in browser workers. Files are not uploaded for those operations.
          body: 'Lokale Werkzeuge verarbeiten Dokumente in Browser-Workern. Für diese Vorgänge werden keine Dateien hochgeladen.',
        },
        {
          // Continue where you left off
          title: 'Machen Sie dort weiter, wo Sie aufgehört haben',
          // The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.
          body: 'Das aktive PDF wird zwischen kompatiblen Werkzeugen mitgenommen. Die lokale Wiederherstellung stellt nach einem Neuladen die zuletzt übernommene Datei wieder her.',
        },
      ],
      // Read our privacy approach
      link: 'Unseren Datenschutzansatz lesen',
    },
  },
  metrics: {
    // Workspace capabilities
    label: 'Funktionen des Arbeitsbereichs',
    // 01 // Local tools
    localLabel: '01 // Lokale Werkzeuge',
    // Implemented browser tools
    localNote: 'Umgesetzte Browser-Werkzeuge',
    // 02 // Access
    accessLabel: '02 // Zugang',
    // No sign-up
    accessValue: 'Ohne Anmeldung',
    // Start with free local tools
    accessNote: 'Starten Sie mit kostenlosen lokalen Werkzeugen',
    // 03 // Documents
    documentsLabel: '03 // Dokumente',
    // One session
    documentsValue: 'Eine Sitzung',
    // Reuse your PDF across compatible tools
    documentsNote: 'Verwenden Sie Ihr PDF in kompatiblen Werkzeugen weiter',
    // 04 // Privacy
    privacyLabel: '04 // Datenschutz',
    // Your device
    privacyValue: 'Ihr Gerät',
    // Local processing for core tools
    privacyNote: 'Lokale Verarbeitung für Kernwerkzeuge',
  },
  footer: {
    // A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.
    about:
      'Ein fokussierter Dokumenten-Arbeitsbereich. Zentrale PDF-Werkzeuge laufen lokal, mit klarer Angabe der Verfügbarkeit für anbieterabhängige Funktionen.',
    // Read our privacy policy
    privacyLink: 'Unsere Datenschutzerklärung lesen',
    columns: {
      // Editing & composing
      editing: 'Bearbeiten & Gestalten',
      // Convert & organize
      convert: 'Konvertieren & Organisieren',
      // Sign & protect
      sign: 'Signieren & Schützen',
      // Workspace
      workspace: 'Arbeitsbereich',
    },
    links: {
      // Add Header & Footer
      addHeaderFooter: 'Kopf- & Fußzeile hinzufügen',
      // Form Builder
      formBuilder: 'Formularersteller',
      // All tools
      allTools: 'Alle Werkzeuge',
      // Dashboard
      dashboard: 'Dashboard',
      // Files
      files: 'Dateien',
      // Pricing
      pricing: 'Preise',
    },
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Alle Rechte vorbehalten.',
    // Built for focused document work
    tagline: 'Für konzentrierte Dokumentenarbeit gebaut',
  },
};

export default home;
