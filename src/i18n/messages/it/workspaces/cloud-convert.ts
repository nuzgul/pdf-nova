import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-convert.ts). Missing or '' keys fall back to English. */
const cloudConvert: DeepPartial<WorkspaceMessages['cloud-convert']> = {
  source: {
    // Source document
    title: 'Documento di origine',
  },
  // Uploading and converting…
  uploading: 'Caricamento e conversione in corso…',
  // Convert & Download
  run: 'Converti e scarica',
};

export default cloudConvert;
