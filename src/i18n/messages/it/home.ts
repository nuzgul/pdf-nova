import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/home.ts). Missing or '' keys fall back to English. */
const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign
    title: 'PDF NOVA — Strumenti PDF gratuiti: modifica, converti, firma',
    // Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.
    description:
      'Unisci, dividi, comprimi, converti, modifica e firma PDF online gratis. Gli strumenti principali funzionano nel browser, quindi i file restano sul dispositivo.',
  },
  hero: {
    // All-in-one PDF workspace • Core tools run in your browser
    eyebrow: 'Area di lavoro PDF tutto in uno • Gli strumenti principali funzionano nel tuo browser',
    // Everything you need for PDFs.
    titleLine1: 'Tutto ciò che serve per i PDF.',
    // In one place.
    titleLine2: 'In un unico posto.',
    // Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.
    intro:
      'Modifica, unisci, converti, firma e organizza i PDF con strumenti gratuiti nel browser, inclusi OCR e protezione con password. Esplora l’elenco completo per trovare lo strumento giusto.',
    // No upload for local tools
    noUpload: 'Nessun caricamento per gli strumenti locali',
    // No sign-up required
    noSignUp: 'Nessuna registrazione necessaria',
    // No watermarks
    noWatermarks: 'Nessuna filigrana',
    // Illustrative studio preview. AI features require a configured provider and are not currently available.
    previewNote:
      'Anteprima illustrativa dello studio. Le funzioni IA richiedono un fornitore configurato e al momento non sono disponibili.',
  },
  // All {count} tools
  marquee: 'Tutti i {count} strumenti',
  preview: {
    // SAVED LOCALLY
    savedLocally: 'SALVATO IN LOCALE',
    // Page 1 of 8
    pageOf: 'Pagina 1 di 8',
    // Export
    export: 'Esporta',
    // Pages (8)
    pages: 'Pagine (8)',
    // Edit mode
    editMode: 'Modalità modifica',
    // Text edit
    textEdit: 'Modifica testo',
    // “Section 4.1: The liability limitation clause applies to all parties…”
    quote: '“Sezione 4.1: La clausola di limitazione di responsabilità si applica a tutte le parti…”',
    // Font: Inter Bold (embedded)
    font: 'Carattere: Inter Bold (incorporato)',
    // ✓ Saved
    saved: '✓ Salvato',
    // Signed electronically
    signedElectronically: 'Firmato elettronicamente',
    // AI Copilot
    aiCopilot: 'Copilota IA',
    // PLANNED
    planned: 'PREVISTO',
    // Executive Summary
    summaryTitle: 'Riepilogo esecutivo',
    // Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
    summaryText:
      'Rischio principale: la Sezione 4.1 limita la responsabilità per indennizzo a 30 giorni di compensi.',
    // Jump to Page 1, §4.1
    jumpTo: 'Vai a pagina 1, §4.1',
    // Language
    language: 'Lingua',
    // English
    languageValue: 'Inglese',
    // Translation is planned and requires a provider.
    translationPlanned: 'La traduzione è prevista e richiede un fornitore.',
    // Ask anything about this PDF…
    askPlaceholder: 'Chiedi qualsiasi cosa su questo PDF…',
  },
  // Document Engine
  brandTagline: 'Motore documentale',
  catalog: {
    // Architectural dock // document tools
    eyebrow: 'Dock architettonico // strumenti per documenti',
    // Precision Instruments Catalog
    title: 'Catalogo di strumenti di precisione',
    // Focused tools for everyday document work. Choose an instrument and get started.
    intro: 'Strumenti mirati per il lavoro quotidiano sui documenti. Scegli uno strumento e inizia.',
    // Filter tools
    filterLabel: 'Filtra gli strumenti',
    // Popular tools
    popular: 'Strumenti più usati',
    groups: {
      edit: {
        // Edit & Markup
        label: 'Modifica e annotazione',
        // Edit & document markup
        title: 'Modifica e annotazione dei documenti',
      },
      convert: {
        // Convert
        label: 'Converti',
        // Convert, collate & text extraction
        title: 'Conversione, raccolta ed estrazione del testo',
      },
      organize: {
        // Organize
        label: 'Organizza',
        // Pages & document structure
        title: 'Pagine e struttura del documento',
      },
      security: {
        // Security
        label: 'Sicurezza',
        // Security & privacy
        title: 'Sicurezza e privacy',
      },
      sign: {
        // Sign & Forms
        label: 'Firma e moduli',
        // Signatures & interactive forms
        title: 'Firme e moduli interattivi',
      },
      ai: {
        // Intelligence
        label: 'Intelligenza',
        // Compare & document intelligence
        title: 'Confronto e intelligenza documentale',
      },
    },
    // ■ Category {number}: {title}
    groupHeading: '■ Categoria {number}: {title}',
    // {count} instruments // suite {suite}
    groupMeta: '{count} strumenti // suite {suite}',
    // Flagship instrument
    flagshipEyebrow: 'Strumento di punta',
    // {tool} & Document Markup
    flagshipTitle: '{tool} e annotazione dei documenti',
    // Add text, images and annotations. Match detected text styles with visual replacement overlays.
    flagshipBody:
      'Aggiungi testo, immagini e annotazioni. Riproduci gli stili del testo rilevato con sovrapposizioni visive di sostituzione.',
    // Direct object manipulation
    flagshipDetail: 'Manipolazione diretta degli oggetti',
    // In your browser
    inBrowser: 'Nel tuo browser',
    // Not available yet
    notAvailable: 'Non ancora disponibile',
    // Open {tool}
    openTool: 'Apri {tool}',
    // Launch Editor
    launchEditor: 'Avvia l’editor',
    // Explore
    explore: 'Esplora',
    // Explore all {count} tools in the directory
    allTools: 'Esplora tutti i {count} strumenti nella directory',
  },
  workflows: {
    // Document workflow suites // 5 starting points
    eyebrow: 'Suite di flussi di lavoro documentali // 5 punti di partenza',
    // Engineered Document Workflows // 5
    titleLine1: 'Flussi di lavoro documentali progettati // 5',
    // Purposeful Pipelines
    titleLine2: 'Processi mirati',
    // A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.
    intro:
      'Un percorso pratico dal file di partenza al documento finito. Apri ogni fase quando serve; gli strumenti compatibili condividono il tuo PDF attivo. Sono flussi di lavoro guidati, non operazioni batch automatiche.',
    // Start workflow
    start: 'Avvia il flusso di lavoro',
    // Stage {number}
    stage: 'Fase {number}',
    // Local tool
    localTool: 'Strumento locale',
    // Provider required
    providerRequired: 'Fornitore richiesto',
    // Open tool
    openTool: 'Apri lo strumento',
    // View availability
    viewAvailability: 'Vedi la disponibilità',
    items: [
      {
        // Legal & Document Sanitization
        name: 'Documenti legali e sanificazione',
        // Review / Redact / Protect
        tag: 'Revisiona / Oscura / Proteggi',
        notes: [
          // Review text and mark the areas you want to change.
          'Esamina il testo e segna le aree che vuoi modificare.',
          // Permanently remove marked content by rebuilding affected pages.
          'Rimuovi in modo permanente il contenuto segnato ricostruendo le pagine interessate.',
          // Remove supported document information and metadata.
          'Rimuovi le informazioni e i metadati del documento supportati.',
          // Save a password-protected copy with AES-256 encryption.
          'Salva una copia protetta da password con crittografia AES-256.',
        ],
      },
      {
        // Architectural & Blueprint Collation
        name: 'Raccolta di tavole architettoniche e disegni tecnici',
        // PDF sheets / Page layout
        tag: 'Tavole PDF / Impaginazione',
        notes: [
          // Combine your existing PDF sheets into one document.
          'Unisci le tue tavole PDF esistenti in un unico documento.',
          // Reorder, rotate and remove pages from your drawing set.
          'Riordina, ruota ed elimina pagine dal tuo set di disegni.',
          // Trim page margins with visual crop controls.
          'Riduci i margini delle pagine con i controlli visivi di ritaglio.',
          // Fit the assembled document to your chosen page size.
          'Adatta il documento assemblato al formato di pagina scelto.',
        ],
      },
      {
        // Financial Reports & Text Extraction
        name: 'Report finanziari ed estrazione del testo',
        // Reports / Scans / Documents
        tag: 'Report / Scansioni / Documenti',
        notes: [
          // Capture paper statements or import existing photos.
          'Acquisisci estratti conto cartacei o importa foto esistenti.',
          // Recognize printed text in six supported languages.
          'Riconosci il testo stampato in sei lingue supportate.',
          // Extract selectable text as plain text or Markdown.
          'Estrai il testo selezionabile come testo semplice o Markdown.',
          // Reconstruct an editable Word document from PDF content.
          'Ricostruisci un documento Word modificabile dal contenuto del PDF.',
        ],
      },
      {
        // Forms, Signatures & Secure Sharing
        name: 'Moduli, firme e condivisione sicura',
        // AcroForms / Simple signatures
        tag: 'AcroForm / Firme semplici',
        notes: [
          // Add text fields, checkboxes, dropdowns and radio groups.
          'Aggiungi campi di testo, caselle di controllo, menu a discesa e gruppi di pulsanti di opzione.',
          // Complete form fields and keep them editable or flatten them.
          'Compila i campi del modulo e mantienili modificabili oppure appiattiscili.',
          // Draw, type or reuse a saved signature image.
          'Disegna, digita o riutilizza un’immagine di firma salvata.',
          // Encrypt the finished PDF before sharing it yourself.
          'Cifra il PDF finito prima di condividerlo tu stesso.',
        ],
      },
      {
        // Research & Document Intelligence
        name: 'Ricerca e intelligenza documentale',
        // Text / Compare / AI options
        tag: 'Testo / Confronto / Opzioni IA',
        notes: [
          // Make scanned pages searchable before reviewing them.
          'Rendi ricercabili le pagine scansionate prima di esaminarle.',
          // Read and export the document’s existing text layer.
          'Leggi ed esporta il livello di testo esistente del documento.',
          // Compare extracted text between two document versions.
          'Confronta il testo estratto tra due versioni del documento.',
          // AI summaries require a configured provider and visitor access.
          'I riepiloghi IA richiedono un fornitore configurato e l’accesso del visitatore.',
        ],
      },
    ],
  },
  security: {
    // Document architecture // Privacy & performance
    eyebrow: 'Architettura documentale // Privacy e prestazioni',
    // A Lighter Way to Work with PDFs.
    title: 'Un modo più leggero di lavorare con i PDF.',
    // Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.
    intro:
      'Inizia nel tuo browser. Scegli gli strumenti locali per il lavoro di ogni giorno, con limiti chiari per le funzioni che dipendono dal server.',
    light: {
      // Know your processing route
      eyebrow: 'Conosci il percorso di elaborazione',
      // Choose the right tool for the job
      title: 'Scegli lo strumento giusto per ogni attività',
      items: [
        {
          // Provider-dependent conversions
          title: 'Conversioni che dipendono da un fornitore',
          // Office conversions need an available server engine. Availability is shown before you begin.
          body: 'Le conversioni Office richiedono un motore server disponibile. La disponibilità viene mostrata prima di iniziare.',
        },
        {
          // AI is an optional service
          title: 'L’IA è un servizio opzionale',
          // AI tools require a configured provider. Their data handling differs from local PDF processing.
          body: 'Gli strumenti IA richiedono un fornitore configurato. La gestione dei dati è diversa da quella dell’elaborazione PDF locale.',
        },
        {
          // Understand editing limits
          title: 'Comprendi i limiti della modifica',
          // Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.
          body: 'La sostituzione del testo usa una sovrapposizione visiva. L’oscuramento permanente è uno strumento separato che ricostruisce le pagine interessate.',
        },
      ],
      // Check tool availability
      link: 'Verifica la disponibilità degli strumenti',
    },
    dark: {
      // Browser-based document workspace
      eyebrow: 'Area di lavoro documentale nel browser',
      // Local core tools
      tag: 'Strumenti principali locali',
      // PDF NOVA Browser Runtime
      title: 'PDF NOVA Browser Runtime',
      items: [
        {
          // No desktop installation
          title: 'Nessuna installazione sul desktop',
          // Open a tool and work in your browser. PDF engines load when you need them.
          body: 'Apri uno strumento e lavora nel tuo browser. I motori PDF si caricano quando servono.',
        },
        {
          // Your files stay on your device
          title: 'I tuoi file restano sul tuo dispositivo',
          // Local tools process documents in browser workers. Files are not uploaded for those operations.
          body: 'Gli strumenti locali elaborano i documenti in worker del browser. Per queste operazioni i file non vengono caricati.',
        },
        {
          // Continue where you left off
          title: 'Riparti da dove eri rimasto',
          // The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.
          body: 'Il PDF attivo passa da uno strumento compatibile all’altro. Il ripristino locale recupera il file salvato dopo un aggiornamento della pagina.',
        },
      ],
      // Read our privacy approach
      link: 'Leggi il nostro approccio alla privacy',
    },
  },
  metrics: {
    // Workspace capabilities
    label: 'Funzionalità dell’area di lavoro',
    // 01 // Local tools
    localLabel: '01 // Strumenti locali',
    // Implemented browser tools
    localNote: 'Strumenti nel browser già implementati',
    // 02 // Access
    accessLabel: '02 // Accesso',
    // No sign-up
    accessValue: 'Nessuna registrazione',
    // Start with free local tools
    accessNote: 'Inizia con gli strumenti locali gratuiti',
    // 03 // Documents
    documentsLabel: '03 // Documenti',
    // One session
    documentsValue: 'Una sola sessione',
    // Reuse your PDF across compatible tools
    documentsNote: 'Riutilizza il tuo PDF negli strumenti compatibili',
    // 04 // Privacy
    privacyLabel: '04 // Privacy',
    // Your device
    privacyValue: 'Il tuo dispositivo',
    // Local processing for core tools
    privacyNote: 'Elaborazione locale per gli strumenti principali',
  },
  footer: {
    // A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.
    about:
      'Un’area di lavoro documentale mirata. Gli strumenti PDF principali funzionano in locale, con una disponibilità chiara per le funzioni che dipendono da un fornitore.',
    // Read our privacy policy
    privacyLink: 'Leggi la nostra informativa sulla privacy',
    columns: {
      // Editing & composing
      editing: 'Modifica e composizione',
      // Convert & organize
      convert: 'Converti e organizza',
      // Sign & protect
      sign: 'Firma e proteggi',
      // Workspace
      workspace: 'Area di lavoro',
    },
    links: {
      // Add Header & Footer
      addHeaderFooter: 'Aggiungi intestazione e piè di pagina',
      // Form Builder
      formBuilder: 'Creatore di moduli',
      // All tools
      allTools: 'Tutti gli strumenti',
      // Dashboard
      dashboard: 'Dashboard',
      // Files
      files: 'File',
      // Pricing
      pricing: 'Prezzi',
    },
    // © {year} {brand}. All rights reserved.
    rights: '© {year} {brand}. Tutti i diritti riservati.',
    // Built for focused document work
    tagline: 'Pensato per un lavoro documentale mirato',
  },
};

export default home;
