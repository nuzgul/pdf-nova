import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-convert.ts). Missing or '' keys fall back to English. */
const cloudConvert: DeepPartial<WorkspaceMessages['cloud-convert']> = {
  source: {
    // Source document
    title: 'Document source',
  },
  // Uploading and converting…
  uploading: 'Envoi et conversion en cours…',
  // Convert & Download
  run: 'Convertir et télécharger',
};

export default cloudConvert;
