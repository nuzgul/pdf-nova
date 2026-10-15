import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/home.ts). Missing or '' keys fall back to English. */
const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign
    title: 'PDF NOVA – Kostenlose PDF-Tools: Bearbeiten, Konvertieren',
    // Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.
    description:
      'Gratis-PDF-Tools: Zusammenfügen, Teilen, Komprimieren, Konvertieren, Bearbeiten, Signieren. Kernwerkzeuge laufen im Browser, Dateien bleiben auf Ihrem Gerät.',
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
    // Illustrative studio preview. AI features require a configured provider and are not currently available.
    previewNote:
      'Illustrative Studio-Vorschau. KI-Funktionen erfordern einen konfigurierten Anbieter und sind derzeit nicht verfügbar.',
  },
  // All {count} tools
  marquee: 'Alle {count} Werkzeuge',
  preview: {
    // SAVED LOCALLY
    savedLocally: 'LOKAL GESPEICHERT',
    // Page 1 of 8
    pageOf: 'Seite 1 von 8',
    // Export
    export: 'Exportieren',
    // Pages (8)
    pages: 'Seiten (8)',
    // Edit mode
    editMode: 'Bearbeitungsmodus',
    // Text edit
    textEdit: 'Textbearbeitung',
    // “Section 4.1: The liability limitation clause applies to all parties…”
    quote: '„Abschnitt 4.1: Die Haftungsbeschränkungsklausel gilt für alle Parteien…“',
    // Font: Inter Bold (embedded)
    font: 'Schriftart: Inter Bold (eingebettet)',
    // ✓ Saved
    saved: '✓ Gespeichert',
    // Signed electronically
    signedElectronically: 'Elektronisch signiert',
    // AI Copilot
    aiCopilot: 'KI-Copilot',
    // PLANNED
    planned: 'GEPLANT',
    // Executive Summary
    summaryTitle: 'Management-Zusammenfassung',
    // Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
    summaryText: 'Hauptrisiko: Abschnitt 4.1 begrenzt die Freistellungshaftung auf Gebühren für 30 Tage.',
    // Jump to Page 1, §4.1
    jumpTo: 'Zu Seite 1, §4.1 springen',
    // Language
    language: 'Sprache',
    // English
    languageValue: 'Englisch',
    // Translation is planned and requires a provider.
    translationPlanned: 'Die Übersetzung ist geplant und erfordert einen Anbieter.',
    // Ask anything about this PDF…
    askPlaceholder: 'Fragen Sie alles zu diesem PDF…',
  },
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
  workflows: {
    // Document workflow suites // 5 starting points
    eyebrow: 'Dokument-Workflow-Suiten // 5 Startpunkte',
    // Engineered Document Workflows // 5
    titleLine1: 'Konstruierte Dokument-Workflows // 5',
    // Purposeful Pipelines
    titleLine2: 'Zielgerichtete Pipelines',
    // A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.
    intro:
      'Ein praktischer Weg von der Quelldatei zum fertigen Dokument. Öffnen Sie jede Stufe nach Bedarf; kompatible Werkzeuge teilen sich Ihr aktives PDF. Dies sind geführte Workflows, keine automatischen Stapelaufträge.',
    // Start workflow
    start: 'Workflow starten',
    // Stage {number}
    stage: 'Stufe {number}',
    // Local tool
    localTool: 'Lokales Werkzeug',
    // Provider required
    providerRequired: 'Anbieter erforderlich',
    // Open tool
    openTool: 'Werkzeug öffnen',
    // View availability
    viewAvailability: 'Verfügbarkeit ansehen',
    items: [
      {
        // Legal & Document Sanitization
        name: 'Recht & Dokumentenbereinigung',
        // Review / Redact / Protect
        tag: 'Prüfen / Schwärzen / Schützen',
        notes: [
          // Review text and mark the areas you want to change.
          'Prüfen Sie den Text und markieren Sie die Bereiche, die Sie ändern möchten.',
          // Permanently remove marked content by rebuilding affected pages.
          'Entfernen Sie markierte Inhalte dauerhaft, indem betroffene Seiten neu aufgebaut werden.',
          // Remove supported document information and metadata.
          'Entfernen Sie unterstützte Dokumentinformationen und Metadaten.',
          // Save a password-protected copy with AES-256 encryption.
          'Speichern Sie eine passwortgeschützte Kopie mit AES-256-Verschlüsselung.',
        ],
      },
      {
        // Architectural & Blueprint Collation
        name: 'Zusammenstellung von Architektur- & Bauplänen',
        // PDF sheets / Page layout
        tag: 'PDF-Blätter / Seitenlayout',
        notes: [
          // Combine your existing PDF sheets into one document.
          'Führen Sie Ihre vorhandenen PDF-Blätter in einem Dokument zusammen.',
          // Reorder, rotate and remove pages from your drawing set.
          'Ordnen Sie die Seiten Ihres Zeichnungssatzes neu, drehen Sie sie oder entfernen Sie sie.',
          // Trim page margins with visual crop controls.
          'Schneiden Sie Seitenränder mit visuellen Zuschneide-Steuerelementen ab.',
          // Fit the assembled document to your chosen page size.
          'Passen Sie das zusammengestellte Dokument an das gewählte Seitenformat an.',
        ],
      },
      {
        // Financial Reports & Text Extraction
        name: 'Finanzberichte & Textextraktion',
        // Reports / Scans / Documents
        tag: 'Berichte / Scans / Dokumente',
        notes: [
          // Capture paper statements or import existing photos.
          'Erfassen Sie Papierauszüge oder importieren Sie vorhandene Fotos.',
          // Recognize printed text in six supported languages.
          'Erkennen Sie gedruckten Text in sechs unterstützten Sprachen.',
          // Extract selectable text as plain text or Markdown.
          'Extrahieren Sie markierbaren Text als reinen Text oder Markdown.',
          // Reconstruct an editable Word document from PDF content.
          'Rekonstruieren Sie aus dem PDF-Inhalt ein bearbeitbares Word-Dokument.',
        ],
      },
      {
        // Forms, Signatures & Secure Sharing
        name: 'Formulare, Signaturen & sicheres Teilen',
        // AcroForms / Simple signatures
        tag: 'AcroForms / Einfache Signaturen',
        notes: [
          // Add text fields, checkboxes, dropdowns and radio groups.
          'Fügen Sie Textfelder, Kontrollkästchen, Dropdowns und Optionsgruppen hinzu.',
          // Complete form fields and keep them editable or flatten them.
          'Füllen Sie Formularfelder aus und lassen Sie sie bearbeitbar oder reduzieren Sie sie auf eine Ebene.',
          // Draw, type or reuse a saved signature image.
          'Zeichnen oder tippen Sie eine Signatur oder verwenden Sie ein gespeichertes Signaturbild erneut.',
          // Encrypt the finished PDF before sharing it yourself.
          'Verschlüsseln Sie das fertige PDF, bevor Sie es selbst weitergeben.',
        ],
      },
      {
        // Research & Document Intelligence
        name: 'Recherche & Dokumentenintelligenz',
        // Text / Compare / AI options
        tag: 'Text / Vergleich / KI-Optionen',
        notes: [
          // Make scanned pages searchable before reviewing them.
          'Machen Sie gescannte Seiten durchsuchbar, bevor Sie sie prüfen.',
          // Read and export the document’s existing text layer.
          'Lesen und exportieren Sie die vorhandene Textebene des Dokuments.',
          // Compare extracted text between two document versions.
          'Vergleichen Sie extrahierten Text zwischen zwei Dokumentversionen.',
          // AI summaries require a configured provider and visitor access.
          'KI-Zusammenfassungen erfordern einen konfigurierten Anbieter und Zugriff für Besucher.',
        ],
      },
    ],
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
