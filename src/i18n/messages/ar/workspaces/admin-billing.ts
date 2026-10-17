import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-billing.ts). Missing or '' keys fall back to English. */
const adminBilling: DeepPartial<WorkspaceMessages['admin-billing']> = {};

export default adminBilling;
