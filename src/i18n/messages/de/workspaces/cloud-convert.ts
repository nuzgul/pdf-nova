import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-convert.ts). Missing or '' keys fall back to English. */
const cloudConvert: DeepPartial<WorkspaceMessages['cloud-convert']> = {
  source: {
    // Source document
    title: 'Quelldokument',
  },
  // Uploading and converting…
  uploading: 'Wird hochgeladen und konvertiert …',
  // Convert & Download
  run: 'Konvertieren & herunterladen',
};

export default cloudConvert;
