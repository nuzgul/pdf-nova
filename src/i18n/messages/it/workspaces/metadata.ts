import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: 'Scegli un PDF',
  properties: {
    // Hidden document properties
    title: 'Proprietà nascoste del documento',
    // Reading metadata…
    reading: 'Lettura dei metadati in corso…',
    // Present
    present: 'Presente',
    // Not set
    notSet: 'Non impostato',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: 'Il contenuto delle pagine non viene modificato. Il testo all’interno delle pagine (come i nomi in una lettera) non fa parte dei metadati: per quello usa Oscura PDF.',
  },
  fields: {
    // Title
    title: 'Titolo',
    // Author
    author: 'Autore',
    // Subject
    subject: 'Oggetto',
    // Keywords
    keywords: 'Parole chiave',
    // Creator (app)
    creator: 'Creatore (app)',
    // Producer
    producer: 'Produttore',
    // Created
    created: 'Creato',
    // Modified
    modified: 'Modificato',
    // XMP metadata packet
    xmp: 'Pacchetto di metadati XMP',
  },
  clean: {
    // Clean or edit
    title: 'Ripulisci o modifica',
    // Remove all metadata
    removeAll: 'Rimuovi tutti i metadati',
    // Clears every property above, including the XMP packet.
    removeAllHint: 'Cancella tutte le proprietà qui sopra, compreso il pacchetto XMP.',
    // Leave empty to remove
    placeholder: 'Lascia vuoto per rimuovere',
    // Remove Metadata & Download
    removeButton: 'Rimuovi i metadati e scarica',
    // Save Properties & Download
    saveButton: 'Salva le proprietà e scarica',
    // Metadata removed
    removedTitle: 'Metadati rimossi',
    // Properties updated
    updatedTitle: 'Proprietà aggiornate',
  },
  steps: {
    // Reading file…
    reading: 'Lettura del file in corso…',
    // Removing metadata…
    removing: 'Rimozione dei metadati in corso…',
    // Updating properties…
    updating: 'Aggiornamento delle proprietà in corso…',
  },
};

export default metadata;
