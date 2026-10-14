import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/home.ts). Missing or '' keys fall back to English. */
const home: DeepPartial<Messages['home']> = {
  meta: {
    // PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign
    title: '',
    // Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.
    description: '',
  },
  hero: {
    // All-in-one PDF workspace • Core tools run in your browser
    eyebrow: '',
    // Everything you need for PDFs.
    titleLine1: '',
    // In one place.
    titleLine2: '',
    // Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.
    intro: '',
    // No upload for local tools
    noUpload: '',
    // No sign-up required
    noSignUp: '',
    // No watermarks
    noWatermarks: '',
    // Illustrative studio preview. AI features require a configured provider and are not currently available.
    previewNote: '',
  },
  // All {count} tools
  marquee: '',
  preview: {
    // SAVED LOCALLY
    savedLocally: '',
    // Page 1 of 8
    pageOf: '',
    // Export
    export: '',
    // Pages (8)
    pages: '',
    // Edit mode
    editMode: '',
    // Text edit
    textEdit: '',
    // “Section 4.1: The liability limitation clause applies to all parties…”
    quote: '',
    // Font: Inter Bold (embedded)
    font: '',
    // ✓ Saved
    saved: '',
    // Signed electronically
    signedElectronically: '',
    // AI Copilot
    aiCopilot: '',
    // PLANNED
    planned: '',
    // Executive Summary
    summaryTitle: '',
    // Key risk: Section 4.1 caps indemnity liability at 30 days of fees.
    summaryText: '',
    // Jump to Page 1, §4.1
    jumpTo: '',
    // Language
    language: '',
    // English
    languageValue: '',
    // Translation is planned and requires a provider.
    translationPlanned: '',
    // Ask anything about this PDF…
    askPlaceholder: '',
  },
  // Document Engine
  brandTagline: '',
  catalog: {
    // Architectural dock // document tools
    eyebrow: '',
    // Precision Instruments Catalog
    title: '',
    // Focused tools for everyday document work. Choose an instrument and get started.
    intro: '',
    // Filter tools
    filterLabel: '',
    // Popular tools
    popular: '',
    groups: {
      edit: {
        // Edit & Markup
        label: '',
        // Edit & document markup
        title: '',
      },
      convert: {
        // Convert
        label: '',
        // Convert, collate & text extraction
        title: '',
      },
      organize: {
        // Organize
        label: '',
        // Pages & document structure
        title: '',
      },
      security: {
        // Security
        label: '',
        // Security & privacy
        title: '',
      },
      sign: {
        // Sign & Forms
        label: '',
        // Signatures & interactive forms
        title: '',
      },
      ai: {
        // Intelligence
        label: '',
        // Compare & document intelligence
        title: '',
      },
    },
    // ■ Category {number}: {title}
    groupHeading: '',
    // {count} instruments // suite {suite}
    groupMeta: '',
    // Flagship instrument
    flagshipEyebrow: '',
    // {tool} & Document Markup
    flagshipTitle: '',
    // Add text, images and annotations. Match detected text styles with visual replacement overlays.
    flagshipBody: '',
    // Direct object manipulation
    flagshipDetail: '',
    // In your browser
    inBrowser: '',
    // Not available yet
    notAvailable: '',
    // Open {tool}
    openTool: '',
    // Launch Editor
    launchEditor: '',
    // Explore
    explore: '',
    // Explore all {count} tools in the directory
    allTools: '',
  },
  workflows: {
    // Document workflow suites // 5 starting points
    eyebrow: '',
    // Engineered Document Workflows // 5
    titleLine1: '',
    // Purposeful Pipelines
    titleLine2: '',
    // A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.
    intro: '',
    // Start workflow
    start: '',
    // Stage {number}
    stage: '',
    // Local tool
    localTool: '',
    // Provider required
    providerRequired: '',
    // Open tool
    openTool: '',
    // View availability
    viewAvailability: '',
    items: [
      {
        // Legal & Document Sanitization
        name: '',
        // Review / Redact / Protect
        tag: '',
        notes: [
          // Review text and mark the areas you want to change.
          '',
          // Permanently remove marked content by rebuilding affected pages.
          '',
          // Remove supported document information and metadata.
          '',
          // Save a password-protected copy with AES-256 encryption.
          '',
        ],
      },
      {
        // Architectural & Blueprint Collation
        name: '',
        // PDF sheets / Page layout
        tag: '',
        notes: [
          // Combine your existing PDF sheets into one document.
          '',
          // Reorder, rotate and remove pages from your drawing set.
          '',
          // Trim page margins with visual crop controls.
          '',
          // Fit the assembled document to your chosen page size.
          '',
        ],
      },
      {
        // Financial Reports & Text Extraction
        name: '',
        // Reports / Scans / Documents
        tag: '',
        notes: [
          // Capture paper statements or import existing photos.
          '',
          // Recognize printed text in six supported languages.
          '',
          // Extract selectable text as plain text or Markdown.
          '',
          // Reconstruct an editable Word document from PDF content.
          '',
        ],
      },
      {
        // Forms, Signatures & Secure Sharing
        name: '',
        // AcroForms / Simple signatures
        tag: '',
        notes: [
          // Add text fields, checkboxes, dropdowns and radio groups.
          '',
          // Complete form fields and keep them editable or flatten them.
          '',
          // Draw, type or reuse a saved signature image.
          '',
          // Encrypt the finished PDF before sharing it yourself.
          '',
        ],
      },
      {
        // Research & Document Intelligence
        name: '',
        // Text / Compare / AI options
        tag: '',
        notes: [
          // Make scanned pages searchable before reviewing them.
          '',
          // Read and export the document’s existing text layer.
          '',
          // Compare extracted text between two document versions.
          '',
          // AI summaries require a configured provider and visitor access.
          '',
        ],
      },
    ],
  },
  security: {
    // Document architecture // Privacy & performance
    eyebrow: '',
    // A Lighter Way to Work with PDFs.
    title: '',
    // Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.
    intro: '',
    light: {
      // Know your processing route
      eyebrow: '',
      // Choose the right tool for the job
      title: '',
      items: [
        {
          // Provider-dependent conversions
          title: '',
          // Office conversions need an available server engine. Availability is shown before you begin.
          body: '',
        },
        {
          // AI is an optional service
          title: '',
          // AI tools require a configured provider. Their data handling differs from local PDF processing.
          body: '',
        },
        {
          // Understand editing limits
          title: '',
          // Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.
          body: '',
        },
      ],
      // Check tool availability
      link: '',
    },
    dark: {
      // Browser-based document workspace
      eyebrow: '',
      // Local core tools
      tag: '',
      // PDF NOVA Browser Runtime
      title: '',
      items: [
        {
          // No desktop installation
          title: '',
          // Open a tool and work in your browser. PDF engines load when you need them.
          body: '',
        },
        {
          // Your files stay on your device
          title: '',
          // Local tools process documents in browser workers. Files are not uploaded for those operations.
          body: '',
        },
        {
          // Continue where you left off
          title: '',
          // The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.
          body: '',
        },
      ],
      // Read our privacy approach
      link: '',
    },
  },
  metrics: {
    // Workspace capabilities
    label: '',
    // 01 // Local tools
    localLabel: '',
    // Implemented browser tools
    localNote: '',
    // 02 // Access
    accessLabel: '',
    // No sign-up
    accessValue: '',
    // Start with free local tools
    accessNote: '',
    // 03 // Documents
    documentsLabel: '',
    // One session
    documentsValue: '',
    // Reuse your PDF across compatible tools
    documentsNote: '',
    // 04 // Privacy
    privacyLabel: '',
    // Your device
    privacyValue: '',
    // Local processing for core tools
    privacyNote: '',
  },
  footer: {
    // A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.
    about: '',
    // Read our privacy policy
    privacyLink: '',
    columns: {
      // Editing & composing
      editing: '',
      // Convert & organize
      convert: '',
      // Sign & protect
      sign: '',
      // Workspace
      workspace: '',
    },
    links: {
      // Add Header & Footer
      addHeaderFooter: '',
      // Form Builder
      formBuilder: '',
      // All tools
      allTools: '',
      // Dashboard
      dashboard: '',
      // Files
      files: '',
      // Pricing
      pricing: '',
    },
    // © {year} {brand}. All rights reserved.
    rights: '',
    // Built for focused document work
    tagline: '',
  },
};

export default home;
