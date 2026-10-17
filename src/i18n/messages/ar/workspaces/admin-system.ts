import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-system.ts). Missing or '' keys fall back to English. */
const adminSystem: DeepPartial<WorkspaceMessages['admin-system']> = {};

export default adminSystem;
