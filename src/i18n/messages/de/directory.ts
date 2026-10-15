import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

/** de: translate every '' — the English is in the comment above it (translator notes in ../en/directory.ts). Missing or '' keys fall back to English. */
const directory: DeepPartial<Messages['directory']> = {
  meta: {
    // All PDF Tools — Merge, Convert, Compress & More
    title: 'Alle PDF-Werkzeuge – Zusammenfügen, Konvertieren & mehr',
    // Explore {count} PDF NOVA tools and planned additions. Find free browser tools for merging, editing, conversion, OCR and more, with availability shown.
    description:
      '{count} Werkzeuge von PDF NOVA und geplante Ergänzungen: kostenlose Browser-Werkzeuge zum Zusammenfügen, Bearbeiten, OCR und mehr, mit Verfügbarkeit.',
  },
  // Tools directory
  eyebrow: 'Werkzeugverzeichnis',
  // {count} tools run in your browser
  localCount: '{count} Werkzeuge laufen in Ihrem Browser',
  // PDF Utilities & Tools Directory
  h1: 'PDF-Dienstprogramme & Werkzeugverzeichnis',
  // Browse available tools and planned additions for organizing, editing, converting, securing and signing PDFs. Each card shows its availability and processing method.
  intro:
    'Entdecken Sie verfügbare Werkzeuge und geplante Ergänzungen zum Organisieren, Bearbeiten, Konvertieren, Sichern und Signieren von PDFs. Jede Karte zeigt ihre Verfügbarkeit und Verarbeitungsart.',
  // {count} Available
  availableCount: '{count} verfügbar',
  // {count} free to use
  freeCount: '{count} kostenlos nutzbar',
  // Tool categories
  categoriesLabel: 'Werkzeugkategorien',
  // Catalog index
  catalogIndex: 'Katalogindex',
  // All Tools
  allTools: 'Alle Werkzeuge',
  // Batch processing
  batchTitle: 'Stapelverarbeitung',
  // Running one operation across many files is planned for PDF NOVA Pro. Batch processing is not available yet.
  batchBody:
    'Das Ausführen eines Vorgangs für viele Dateien ist für PDF NOVA Pro geplant. Die Stapelverarbeitung ist noch nicht verfügbar.',
  // See Pro plans
  batchCta: 'Pro-Tarife ansehen',
  // {count} Tools
  categoryCount: '{count} Werkzeuge',
  // No tools match your search. Try a different word, like “merge” or “convert”.
  empty:
    'Kein Werkzeug entspricht Ihrer Suche. Versuchen Sie es mit einem anderen Wort, etwa „zusammenfügen“ oder „konvertieren“.',
  // Local processing guarantee
  guaranteeTitle: 'Garantie für lokale Verarbeitung',
  // Tools marked “Runs in your browser” process files in memory on your device. Files are never uploaded.
  guaranteeBody:
    'Als „Läuft in Ihrem Browser“ gekennzeichnete Werkzeuge verarbeiten Dateien im Arbeitsspeicher Ihres Geräts. Dateien werden nie hochgeladen.',
  // How it works
  howItWorks: 'So funktioniert es',
  // View planned Pro features
  proFeatures: 'Geplante Pro-Funktionen ansehen',
};

export default directory;
