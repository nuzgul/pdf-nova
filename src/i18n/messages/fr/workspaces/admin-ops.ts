import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-ops.ts). Missing or '' keys fall back to English. */
const adminOps: DeepPartial<WorkspaceMessages['admin-ops']> = {};

export default adminOps;
