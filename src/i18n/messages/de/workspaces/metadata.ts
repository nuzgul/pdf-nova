import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: '',
  properties: {
    // Hidden document properties
    title: '',
    // Reading metadata…
    reading: '',
    // Present
    present: '',
    // Not set
    notSet: '',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: '',
  },
  fields: {
    // Title
    title: '',
    // Author
    author: '',
    // Subject
    subject: '',
    // Keywords
    keywords: '',
    // Creator (app)
    creator: '',
    // Producer
    producer: '',
    // Created
    created: '',
    // Modified
    modified: '',
    // XMP metadata packet
    xmp: '',
  },
  clean: {
    // Clean or edit
    title: '',
    // Remove all metadata
    removeAll: '',
    // Clears every property above, including the XMP packet.
    removeAllHint: '',
    // Leave empty to remove
    placeholder: '',
    // Remove Metadata & Download
    removeButton: '',
    // Save Properties & Download
    saveButton: '',
    // Metadata removed
    removedTitle: '',
    // Properties updated
    updatedTitle: '',
  },
  steps: {
    // Reading file…
    reading: '',
    // Removing metadata…
    removing: '',
    // Updating properties…
    updating: '',
  },
};

export default metadata;
