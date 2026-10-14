import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/directory.ts). Missing or '' keys fall back to English. */
const directory: DeepPartial<Messages['directory']> = {
  meta: {
    // All PDF Tools — Merge, Convert, Compress & More
    title: '',
    // Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.
    description: '',
  },
  // Tools directory
  eyebrow: '',
  // {count} tools run in your browser
  localCount: '',
  // PDF Utilities & Tools Directory
  h1: '',
  // Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.
  intro: '',
  // {count} Available
  availableCount: '',
  // {count} free to use
  freeCount: '',
  // Tool categories
  categoriesLabel: '',
  // Catalog index
  catalogIndex: '',
  // All Tools
  allTools: '',
  // Batch processing
  batchTitle: '',
  // Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.
  batchBody: '',
  // See Pro plans
  batchCta: '',
  // {count} Tools
  categoryCount: '',
  // No tools match your search. Try a different word, like “merge” or “convert”.
  empty: '',
  // Local processing guarantee
  guaranteeTitle: '',
  // Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.
  guaranteeBody: '',
  // How it works
  howItWorks: '',
  // View planned Pro features
  proFeatures: '',
};

export default directory;
