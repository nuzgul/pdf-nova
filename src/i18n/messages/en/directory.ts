/** The tools directory page (/tools). Category names and descriptions are in tools/index.ts. */
const directory = {
  meta: {
    title: 'All PDF Tools — Merge, Convert, Compress & More',
    /** {count} = total number of tools. */
    description:
      'Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.',
  },
  /** Small pill above the H1. */
  eyebrow: 'Tools directory',
  /** {count} = number of available tools that run locally. */
  localCount: '{count} tools run in your browser',
  h1: 'PDF Utilities & Tools Directory',
  intro:
    'Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.',
  /** Stat card. {count} = number. */
  availableCount: '{count} available now',
  soonCount: '{count} coming soon',
  /** Category rail. */
  categoriesLabel: 'Tool categories',
  catalogIndex: 'Catalog index',
  allTools: 'All Tools',
  batchTitle: 'Batch processing',
  batchBody:
    'Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.',
  batchCta: 'See Pro plans',
  /** Count chip next to each category heading. {count} = number of tools. */
  categoryCount: '{count} Tools',
  /** Shown when the search filter hides every card. */
  empty: 'No tools match your search. Try a different word, like “merge” or “convert”.',
  guaranteeTitle: 'Local processing guarantee',
  guaranteeBody:
    'Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.',
  howItWorks: 'How it works',
  proFeatures: 'View planned Pro features',
};

export default directory;
