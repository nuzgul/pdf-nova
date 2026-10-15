import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Vorlagenbibliothek',
    // blank
    blank: 'leer',
    // letter
    letter: 'brief',
    // resume
    resume: 'lebenslauf',
    // report
    report: 'bericht',
    // invoice
    invoice: 'rechnung',
    // Five local starting layouts. No account or cloud storage required.
    note: 'Fünf lokale Startlayouts. Kein Konto und kein Cloud-Speicher erforderlich.',
  },
  preview: {
    // Document preview
    title: 'Dokumentvorschau',
    // Choose a template, enter your details and preview your PDF.
    empty:
      'Wählen Sie eine Vorlage, geben Sie Ihre Angaben ein und sehen Sie sich die Vorschau Ihres PDFs an.',
    // Previous page
    previous: 'Vorherige Seite',
    // Next page
    next: 'Nächste Seite',
    // Page {page} of {count}
    pageOf: 'Seite {page} von {count}',
    // Created PDF page {page}
    thumbnail: 'Erstellte PDF-Seite {page}',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Einstellungen geändert. Aktualisieren Sie die Vorschau, um das neue PDF zu sehen.',
  },
  settings: {
    // Document settings
    title: 'Dokumenteinstellungen',
    // Document title
    documentTitle: 'Dokumenttitel',
    // Subtitle / contact details
    subtitle: 'Untertitel / Kontaktdaten',
    // Page size
    pageSize: 'Seitenformat',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // Accent color
    accent: 'Akzentfarbe',
    // Document content
    content: 'Dokumentinhalt',
    // Seller, recipient and payment details
    contentInvoice: 'Angaben zu Verkäufer, Empfänger und Zahlung',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint:
      'Beginnen Sie eine Zeile mit #, um eine Abschnittsüberschrift zu erstellen. Lange Dokumente werden automatisch auf mehrere Seiten verteilt.',
    // Your letter
    defaultTitle: 'Ihr Brief',
    // document
    defaultName: 'dokument',
    // Update preview
    update: 'Vorschau aktualisieren',
    // Create & Download PDF
    create: 'PDF erstellen & herunterladen',
  },
  invoice: {
    // Invoice number
    number: 'Rechnungsnummer',
    // Currency code
    currency: 'Währungscode',
    // Item {n}
    item: 'Position {n}',
    // description {n}
    description: 'Beschreibung {n}',
    // quantity {n}
    quantity: 'Menge {n}',
    // price {n}
    price: 'Preis {n}',
    // Remove item {n}
    remove: 'Position {n} entfernen',
    // Add invoice item
    add: 'Rechnungsposition hinzufügen',
  },
  steps: {
    // Creating your PDF…
    creating: 'Ihr PDF wird erstellt …',
  },
};

export default create;
