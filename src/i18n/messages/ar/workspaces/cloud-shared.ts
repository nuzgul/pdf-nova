import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: '',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: '',
    // Privacy details
    privacy: '',
  },
  upgrade: {
    // See plans
    seePlans: '',
  },
  // {size} • uploaded only when you start
  fileSummary: '',
  rejected: {
    // This file type is not supported by this tool.
    type: '',
    // Files up to {max} MB are supported.
    size: '',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: '',
};

export default cloudShared;
