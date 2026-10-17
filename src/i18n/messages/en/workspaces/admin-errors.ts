/**
 * Errors of the admin API (/api/admin/*) and the services it calls, shown by the admin dashboard in its own
 * language (src/services/admin/errors.ts builds the English and sends `admin.<key>` along). One section,
 * `admin`, so keys read `admin.unknownAction`. Keep {placeholders} exactly.
 */
const adminErrors = {
  admin: {
    accountsOff: 'Accounts are not set up.',
    signIn: 'Sign in first.',
    needs2fa: 'Turn on two-factor sign-in to use the admin dashboard.',
    denied: 'Access denied.',
    roleNotAllowed: 'Your admin role does not allow this.',
    tooLarge: 'Request too large.',
    expectedJson: 'Expected JSON.',
    expectedObject: 'Expected a JSON object.',
    unknownAction: 'Unknown action.',
  },
};

export default adminErrors;
