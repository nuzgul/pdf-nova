import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: 'PDF auswählen',
  properties: {
    // Hidden document properties
    title: 'Verborgene Dokumenteigenschaften',
    // Reading metadata…
    reading: 'Metadaten werden gelesen …',
    // Present
    present: 'Vorhanden',
    // Not set
    notSet: 'Nicht festgelegt',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: 'Der Seiteninhalt wird nicht verändert. Text auf den Seiten (z. B. Namen in einem Brief) zählt nicht zu den Metadaten – verwenden Sie dafür PDF schwärzen.',
  },
  fields: {
    // Title
    title: 'Titel',
    // Author
    author: 'Autor',
    // Subject
    subject: 'Betreff',
    // Keywords
    keywords: 'Stichwörter',
    // Creator (app)
    creator: 'Ersteller (App)',
    // Producer
    producer: 'PDF-Erzeuger',
    // Created
    created: 'Erstellt',
    // Modified
    modified: 'Geändert',
    // XMP metadata packet
    xmp: 'XMP-Metadatenpaket',
  },
  clean: {
    // Clean or edit
    title: 'Bereinigen oder bearbeiten',
    // Remove all metadata
    removeAll: 'Alle Metadaten entfernen',
    // Clears every property above, including the XMP packet.
    removeAllHint: 'Löscht alle oben aufgeführten Eigenschaften, einschließlich des XMP-Pakets.',
    // Leave empty to remove
    placeholder: 'Zum Entfernen leer lassen',
    // Remove Metadata & Download
    removeButton: 'Metadaten entfernen & herunterladen',
    // Save Properties & Download
    saveButton: 'Eigenschaften speichern & herunterladen',
    // Metadata removed
    removedTitle: 'Metadaten entfernt',
    // Properties updated
    updatedTitle: 'Eigenschaften aktualisiert',
  },
  steps: {
    // Reading file…
    reading: 'Datei wird gelesen …',
    // Removing metadata…
    removing: 'Metadaten werden entfernt …',
    // Updating properties…
    updating: 'Eigenschaften werden aktualisiert …',
  },
};

export default metadata;
