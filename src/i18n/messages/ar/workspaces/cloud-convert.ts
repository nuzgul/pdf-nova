import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-convert.ts). Missing or '' keys fall back to English. */
const cloudConvert: DeepPartial<WorkspaceMessages['cloud-convert']> = {
  source: {
    // Source document
    title: 'المستند المصدر',
  },
  // Uploading and converting…
  uploading: 'جارٍ الرفع والتحويل…',
  // Convert & Download
  run: 'تحويل وتنزيل',
};

export default cloudConvert;
