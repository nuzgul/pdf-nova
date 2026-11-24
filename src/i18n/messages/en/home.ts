/**
 * Homepage (src/features/home). The "architectural" design uses a technical-drawing voice
 * ("instruments", "PIPE-01", "// suite 1A"); keep that tone where it reads naturally in your language.
 * Tool names on the page come from the tool dictionaries. {brand} = PDF NOVA.
 */
const home = {
  meta: {
    /** Full <title> of the homepage (no suffix is added). */
    title: 'PDF NOVA — Free PDF Editor: Edit PDF Text, Convert, Merge & Sign',
    description:
      'Edit the existing text in any PDF and keep its original style. Merge, split, compress, convert and sign too — free, in your browser, files stay on your device.',
  },
  hero: {
    eyebrow: 'All-in-one PDF workspace • Core tools run in your browser',
    /** H1, first line and the highlighted second line. */
    titleLine1: 'Everything you need for PDFs.',
    titleLine2: 'In one place.',
    intro:
      'Edit, merge, convert, sign and organize PDFs with free browser tools, including OCR, password protection and a document scanner that turns photos into clean PDFs. Explore the full directory to find the right tool for the job.',
    noUpload: 'No upload for local tools',
    noSignUp: 'No sign-up required',
    noWatermarks: 'No watermarks',
    previewNote: 'A real session in the PDF NOVA editor, recorded in the browser.',
  },
  /** aria-label of the scrolling strip of every tool. {count} = number of tools. */
  marquee: 'All {count} tools',
  /** Toggle on the moving tool strip and the promo video (pressed = stopped). */
  pauseMotion: 'Pause animation',
  catalog: {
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
    /** Quiet count next to a category heading. {count} = tools in the category (always 3 or more). */
    groupCount: '{count} tools',
    /** Button in a category heading of the Popular view: opens that category. {count} = its tools. */
    viewAll: 'View all {count}',
    /** aria-labels of the two arrows that scroll the category chips. */
    scrollPrev: 'Previous categories',
    scrollNext: 'More categories',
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
    /** Second flagship card of the home catalog: Scan to PDF. */
    scanEyebrow: 'Scanner in your browser',
    scanTitle: 'Turn a phone photo into a scanned PDF',
    scanBody:
      'Photograph a page: PDF NOVA finds its edges, straightens it and evens out shadows and yellow light, like a flatbed scanner.',
    scanDetail: 'Automatic crop and perspective correction',
    scanCta: 'Scan a document',
    /** Third flagship card of the home catalog: the Resume, Invoice & Report Maker. */
    makeEyebrow: 'Templates in your browser',
    makeTitle: 'Resumes and invoices that look professional',
    makeBody:
      'Build a resume with an ATS score and AI fixes, or an invoice with VAT worked out, your signature and your stamp. Download a print-ready PDF.',
    makeDetail: 'ATS score, AI review and stamps in Pro',
    makeCta: 'Build a resume',
    makeInvoiceCta: 'Create an invoice',
    /** {count} = number of tools. */
    allTools: 'Explore all {count} tools in the directory',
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
  /** Four fact tiles under the route and runtime cards. The first value is a number filled in by the code. */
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
};

export default home;
