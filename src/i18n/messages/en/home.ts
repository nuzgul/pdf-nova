/**
 * Homepage (src/features/home). The "architectural" design uses a technical-drawing voice
 * ("instruments", "PIPE-01", "// suite 1A"); keep that tone where it reads naturally in your language.
 * Tool names on the page come from the tool dictionaries. {brand} = PDF NOVA.
 */
const home = {
  meta: {
    /** Full <title> of the homepage (no suffix is added). */
    title: 'PDF NOVA — Free Online PDF Tools: Edit, Convert, Merge & Sign',
    description:
      'Free online PDF tools to merge, split, compress, convert, edit and sign PDFs. Core tools run in your browser, so your files stay on your device.',
  },
  hero: {
    eyebrow: 'All-in-one PDF workspace • Core tools run in your browser',
    /** H1, first line and the highlighted second line. */
    titleLine1: 'Everything you need for PDFs.',
    titleLine2: 'In one place.',
    intro:
      'Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR and password protection. Explore the full directory to find the right tool for the job.',
    noUpload: 'No upload for local tools',
    noSignUp: 'No sign-up required',
    noWatermarks: 'No watermarks',
    previewNote:
      'Illustrative studio preview. AI features require a configured provider and are not currently available.',
  },
  /** aria-label of the scrolling strip of every tool. {count} = number of tools. */
  marquee: 'All {count} tools',
  /** Decorative product mock-up under the hero (hidden from screen readers). */
  preview: {
    savedLocally: 'SAVED LOCALLY',
    pageOf: 'Page 1 of 8',
    export: 'Export',
    pages: 'Pages (8)',
    editMode: 'Edit mode',
    textEdit: 'Text edit',
    /** A sample contract sentence being edited. */
    quote: '“Section 4.1: The liability limitation clause applies to all parties…”',
    font: 'Font: Inter Bold (embedded)',
    saved: '✓ Saved',
    signedElectronically: 'Signed electronically',
    aiCopilot: 'AI Copilot',
    planned: 'PLANNED',
    summaryTitle: 'Executive Summary',
    summaryText: 'Key risk: Section 4.1 caps indemnity liability at 30 days of fees.',
    jumpTo: 'Jump to Page 1, §4.1',
    language: 'Language',
    /** The sample document's language. */
    languageValue: 'English',
    translationPlanned: 'Translation is planned and requires a provider.',
    askPlaceholder: 'Ask anything about this PDF…',
  },
  /** Small text under the logo in the homepage footer brand. */
  brandTagline: 'Document Engine',
  catalog: {
    eyebrow: 'Architectural dock // document tools',
    title: 'Precision Instruments Catalog',
    intro: 'Focused tools for everyday document work. Choose an instrument and get started.',
    /** aria-label of the filter buttons. */
    filterLabel: 'Filter tools',
    popular: 'Popular tools',
    /** Filter labels and group headings, by group id. */
    groups: {
      edit: { label: 'Edit & Markup', title: 'Edit & document markup' },
      convert: { label: 'Convert', title: 'Convert, collate & text extraction' },
      organize: { label: 'Organize', title: 'Pages & document structure' },
      security: { label: 'Security', title: 'Security & privacy' },
      sign: { label: 'Sign & Forms', title: 'Signatures & interactive forms' },
      ai: { label: 'Intelligence', title: 'Compare & document intelligence' },
    },
    /** Group heading. {number} = 01…06, {title} = group title. */
    groupHeading: '■ Category {number}: {title}',
    /** {count} = tools in the group, {suite} = 1A, 1B… */
    groupMeta: '{count} instruments // suite {suite}',
    flagshipEyebrow: 'Flagship instrument',
    /** {tool} = the Edit PDF Text tool name. */
    flagshipTitle: '{tool} & Document Markup',
    flagshipBody:
      'Add text, images and annotations. Match detected text styles with visual replacement overlays.',
    flagshipDetail: 'Direct object manipulation',
    inBrowser: 'In your browser',
    notAvailable: 'Not available yet',
    /** aria-label of a card link. {tool} = tool name. */
    openTool: 'Open {tool}',
    launchEditor: 'Launch Editor',
    explore: 'Explore',
    /** {count} = number of tools. */
    allTools: 'Explore all {count} tools in the directory',
  },
  workflows: {
    eyebrow: 'Document workflow suites // 5 starting points',
    /** H2 on two lines. */
    titleLine1: 'Engineered Document Workflows // 5',
    titleLine2: 'Purposeful Pipelines',
    intro:
      'A practical route from source file to finished document. Open each stage as needed; compatible tools share your active PDF. These are guided workflows, not automatic batch jobs.',
    start: 'Start workflow',
    /** {number} = 01…04 */
    stage: 'Stage {number}',
    localTool: 'Local tool',
    providerRequired: 'Provider required',
    openTool: 'Open tool',
    viewAvailability: 'View availability',
    /** Five workflows; each has 4 stage notes, in order (the stages link to real tools). */
    items: [
      {
        name: 'Legal & Document Sanitization',
        tag: 'Review / Redact / Protect',
        notes: [
          'Review text and mark the areas you want to change.',
          'Permanently remove marked content by rebuilding affected pages.',
          'Remove supported document information and metadata.',
          'Save a password-protected copy with AES-256 encryption.',
        ],
      },
      {
        name: 'Architectural & Blueprint Collation',
        tag: 'PDF sheets / Page layout',
        notes: [
          'Combine your existing PDF sheets into one document.',
          'Reorder, rotate and remove pages from your drawing set.',
          'Trim page margins with visual crop controls.',
          'Fit the assembled document to your chosen page size.',
        ],
      },
      {
        name: 'Financial Reports & Text Extraction',
        tag: 'Reports / Scans / Documents',
        notes: [
          'Capture paper statements or import existing photos.',
          'Recognize printed text in six supported languages.',
          'Extract selectable text as plain text or Markdown.',
          'Reconstruct an editable Word document from PDF content.',
        ],
      },
      {
        name: 'Forms, Signatures & Secure Sharing',
        tag: 'AcroForms / Simple signatures',
        notes: [
          'Add text fields, checkboxes, dropdowns and radio groups.',
          'Complete form fields and keep them editable or flatten them.',
          'Draw, type or reuse a saved signature image.',
          'Encrypt the finished PDF before sharing it yourself.',
        ],
      },
      {
        name: 'Research & Document Intelligence',
        tag: 'Text / Compare / AI options',
        notes: [
          'Make scanned pages searchable before reviewing them.',
          'Read and export the document’s existing text layer.',
          'Compare extracted text between two document versions.',
          'AI summaries require a configured provider and visitor access.',
        ],
      },
    ],
  },
  security: {
    eyebrow: 'Document architecture // Privacy & performance',
    title: 'A Lighter Way to Work with PDFs.',
    intro:
      'Start in your browser. Choose local tools for everyday work, with clear boundaries around server-dependent features.',
    light: {
      eyebrow: 'Know your processing route',
      title: 'Choose the right tool for the job',
      items: [
        {
          title: 'Provider-dependent conversions',
          body: 'Office conversions need an available server engine. Availability is shown before you begin.',
        },
        {
          title: 'AI is an optional service',
          body: 'AI tools require a configured provider. Their data handling differs from local PDF processing.',
        },
        {
          title: 'Understand editing limits',
          body: 'Text replacement uses a visual overlay. Permanent redaction is a separate tool that rebuilds affected pages.',
        },
      ],
      link: 'Check tool availability',
    },
    dark: {
      eyebrow: 'Browser-based document workspace',
      tag: 'Local core tools',
      title: 'PDF NOVA Browser Runtime',
      items: [
        {
          title: 'No desktop installation',
          body: 'Open a tool and work in your browser. PDF engines load when you need them.',
        },
        {
          title: 'Your files stay on your device',
          body: 'Local tools process documents in browser workers. Files are not uploaded for those operations.',
        },
        {
          title: 'Continue where you left off',
          body: 'The active PDF carries between compatible tools. Local recovery restores the committed file after a refresh.',
        },
      ],
      link: 'Read our privacy approach',
    },
  },
  /** Four facts under the comparison. The first value is a number filled in by the code. */
  metrics: {
    label: 'Workspace capabilities',
    localLabel: '01 // Local tools',
    localNote: 'Implemented browser tools',
    accessLabel: '02 // Access',
    accessValue: 'No sign-up',
    accessNote: 'Start with free local tools',
    documentsLabel: '03 // Documents',
    documentsValue: 'One session',
    documentsNote: 'Reuse your PDF across compatible tools',
    privacyLabel: '04 // Privacy',
    privacyValue: 'Your device',
    privacyNote: 'Local processing for core tools',
  },
  footer: {
    about:
      'A focused document workspace. Core PDF tools run locally, with clear availability for provider-dependent features.',
    privacyLink: 'Read our privacy policy',
    /** Column headings. Link labels are the translated tool/page names. */
    columns: {
      editing: 'Editing & composing',
      convert: 'Convert & organize',
      sign: 'Sign & protect',
      workspace: 'Workspace',
    },
    /** Labels for links that are not tool names. */
    links: {
      addHeaderFooter: 'Add Header & Footer',
      formBuilder: 'Form Builder',
      allTools: 'All tools',
      dashboard: 'Dashboard',
      files: 'Files',
      pricing: 'Pricing',
    },
    /** {year}, {brand} filled in. */
    rights: '© {year} {brand}. All rights reserved.',
    tagline: 'Built for focused document work',
  },
};

export default home;
