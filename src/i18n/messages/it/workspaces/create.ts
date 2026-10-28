import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/create.ts). Missing or '' keys fall back to English. */
const create: DeepPartial<WorkspaceMessages['create']> = {
  templates: {
    // Template library
    title: 'Libreria di modelli',
    // blank
    blank: 'vuoto',
    // letter
    letter: 'lettera',
    // resume
    resume: 'curriculum',
    // report
    report: 'relazione',
    // invoice
    invoice: 'fattura',
    // Five local starting layouts. No account or cloud storage required.
    note: 'Cinque layout di partenza locali. Non servono account né archiviazione cloud.',
  },
  preview: {
    // Document preview
    title: 'Anteprima del documento',
    // Choose a template, enter your details and preview your PDF.
    empty: 'Scegli un modello, inserisci i tuoi dati e visualizza l’anteprima del PDF.',
    // Previous page
    previous: 'Pagina precedente',
    // Next page
    next: 'Pagina successiva',
    // Page {page} of {count}
    pageOf: 'Pagina {page} di {count}',
    // Created PDF page {page}
    thumbnail: 'Pagina {page} del PDF creato',
    // Settings changed. Update preview to see the new PDF.
    stale: 'Le impostazioni sono cambiate. Aggiorna l’anteprima per vedere il nuovo PDF.',
  },
  settings: {
    // Document settings
    title: 'Impostazioni del documento',
    // Document title
    documentTitle: 'Titolo del documento',
    // Subtitle / contact details
    subtitle: 'Sottotitolo / recapiti',
    // Page size
    pageSize: 'Formato pagina',
    // A4
    sizeA4: 'A4',
    // US Letter
    sizeLetter: 'US Letter',
    // Accent color
    accent: 'Colore d’accento',
    // Document content
    content: 'Contenuto del documento',
    // Seller, recipient and payment details
    contentInvoice: 'Venditore, destinatario e dati di pagamento',
    // Start a line with # for a section heading. Long documents paginate automatically.
    contentHint:
      'Inizia una riga con # per un titolo di sezione. I documenti lunghi vengono impaginati automaticamente.',
    // Your letter
    defaultTitle: 'La tua lettera',
    // document
    defaultName: 'documento',
    // Update preview
    update: 'Aggiorna anteprima',
    // Create & Download PDF
    create: 'Crea e scarica PDF',
  },
  invoice: {
    // Invoice number
    number: 'Numero fattura',
    // Currency code
    currency: 'Codice valuta',
    // Item {n}
    item: 'Voce {n}',
    // description {n}
    description: 'descrizione {n}',
    // quantity {n}
    quantity: 'quantità {n}',
    // price {n}
    price: 'prezzo {n}',
    // Remove item {n}
    remove: 'Rimuovi la voce {n}',
    // Add invoice item
    add: 'Aggiungi voce alla fattura',
  },
  steps: {
    // Creating your PDF…
    creating: 'Creazione del PDF in corso…',
  },
};

export default create;
