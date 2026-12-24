import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** it: translate every '' — the English is in the comment above it (translator notes in ../en/directory.ts). Missing or '' keys fall back to English. */
const directory: DeepPartial<Messages['directory']> = {
  meta: {
    // All PDF Tools — Merge, Convert, Compress & More
    title: 'Tutti gli strumenti PDF: unisci, converti, comprimi e altro',
    // Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.
    description:
      'Scopri {count} strumenti PDF NOVA e quelli previsti. Strumenti gratuiti nel browser per unire, modificare, convertire, OCR e altro, con disponibilità indicata.',
  },
  // Tools directory
  eyebrow: 'Directory degli strumenti',
  // {count} tools run in your browser
  localCount: '{count} strumenti funzionano nel tuo browser',
  // PDF Utilities & Tools Directory
  h1: 'Directory di utilità e strumenti PDF',
  // Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.
  intro:
    'Sfoglia gli strumenti disponibili e le aggiunte previste per organizzare, modificare, convertire, proteggere e firmare i PDF. Ogni scheda indica la disponibilità e il metodo di elaborazione.',
  // {count} Available
  availableCount: '{count} disponibili ora',
  // {count} free to use
  soonCount: '{count} in arrivo',
  // Tool categories
  categoriesLabel: 'Categorie di strumenti',
  // Catalog index
  catalogIndex: 'Indice del catalogo',
  // All Tools
  allTools: 'Tutti gli strumenti',
  // Batch processing
  batchTitle: 'Elaborazione in blocco',
  // Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.
  batchBody:
    'L’esecuzione di un’operazione su molti file è prevista per PDF NOVA Pro. L’elaborazione in blocco non è ancora disponibile.',
  // See Pro plans
  batchCta: 'Scopri i piani Pro',
  // {count} Tools
  categoryCount: '{count} strumenti',
  // No tools match your search. Try a different word, like “merge” or “convert”.
  empty: 'Nessuno strumento corrisponde alla ricerca. Prova una parola diversa, come “unisci” o “converti”.',
  // Local processing guarantee
  guaranteeTitle: 'Garanzia di elaborazione locale',
  // Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.
  guaranteeBody:
    'Gli strumenti contrassegnati con “Funziona nel tuo browser” elaborano i file in memoria sul tuo dispositivo. I file non vengono mai caricati.',
  // How it works
  howItWorks: 'Come funziona',
  // View planned Pro features
  proFeatures: 'Vedi le funzioni Pro previste',
};

export default directory;
