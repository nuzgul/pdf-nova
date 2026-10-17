import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-errors.ts). Missing or '' keys fall back to English. */
const adminErrors: DeepPartial<WorkspaceMessages['admin-errors']> = {
  admin: {
    // Accounts are not set up.
    accountsOff: '',
    // Sign in first.
    signIn: '',
    // Turn on two-factor sign-in to use the admin dashboard.
    needs2fa: '',
    // Access denied.
    denied: '',
    // Your admin role does not allow this.
    roleNotAllowed: '',
    // Request too large.
    tooLarge: '',
    // Expected JSON.
    expectedJson: '',
    // Expected a JSON object.
    expectedObject: '',
    // Unknown action.
    unknownAction: '',
  },
};

export default adminErrors;
