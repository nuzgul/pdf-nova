import type { Plural } from '@/i18n/format';

/**
 * Admin dashboard (/admin): the shell, the sidebar, roles and the building blocks shared by every module
 * (src/features/admin/ui.tsx, AdminActions.tsx). Admin languages: en, fr, ar (src/features/admin/locales.ts).
 * Each module has its own namespace (admin-*.ts). Internal tool for the PDF NOVA team: plain, short labels.
 * Keep "PDF NOVA", "2FA", "AUTH_SECRET", ".env", "UTC" and other technical names as they are.
 */
const admin = {
  meta: {
    title: 'Admin',
  },
  gate: {
    accountsOffTitle: 'Accounts are not set up',
    accountsOffBody: 'The admin dashboard needs accounts (AUTH_SECRET in the server .env).',
    deniedTitle: 'Access denied',
    deniedBody: 'This account does not have access to the PDF NOVA admin dashboard.',
    backHome: 'Back to PDF NOVA',
    needs2faTitle: 'Two-factor sign-in required',
    needs2faBody:
      'Every admin account must use two-factor sign-in (an authenticator app). Turn it on in your account, then sign in again.',
    openSecurity: 'Open account security',
  },
  shell: {
    /** Accessible name of the sidebar. */
    sidebar: 'Admin',
    /** Accessible name of the logo link. */
    home: 'Admin dashboard',
    /** Small badge next to the logo. */
    badge: 'ADMIN',
    production: 'Production',
    development: 'Development',
    warning: 'Changes here affect the live site and are audited.',
    account: 'Account',
    /** Accessible name of the admin language menu. */
    language: 'Admin language',
  },
  /** Sidebar module names. */
  nav: {
    dashboard: 'Dashboard',
    users: 'Users',
    subscriptions: 'Subscriptions',
    ai: 'AI & APIs',
    tools: 'PDF Tools',
    jobs: 'Processing Jobs',
    storage: 'Cloud Storage',
    advertising: 'Advertising',
    content: 'Content & SEO',
    support: 'Support',
    analytics: 'Analytics',
    visitors: 'Visitor Logs',
    health: 'System Health',
    security: 'Security',
    audit: 'Audit Logs',
    team: 'Admin Team',
    settings: 'Settings',
  },
  roles: {
    SUPER_ADMIN: 'Super Admin',
    ADMIN: 'Admin',
    BILLING_MANAGER: 'Billing manager',
    SUPPORT_AGENT: 'Support agent',
    CONTENT_EDITOR: 'Content editor',
    READ_ONLY_ANALYST: 'Read-only analyst',
  },
  ticketStatus: {
    open: 'Open',
    in_progress: 'In progress',
    waiting_customer: 'Waiting for customer',
    resolved: 'Resolved',
    closed: 'Closed',
  },
  ui: {
    noAccessTitle: 'No access',
    noAccessBody: 'Your admin role does not include this module. Ask a Super Admin if you need it.',
    /** Empty table. */
    nothingYet: 'Nothing yet.',
    /** Range tabs. */
    dateRange: 'Date range',
    range7: '7 days',
    range30: '30 days',
    range90: '90 days',
    /** Trend against the previous period. */
    newThisPeriod: 'new this period',
    /** {pct} is a number. */
    vsPrevious: '{pct}% vs previous period',
    /** Bar chart. {label} is the chart name, {total} a number. */
    chartLabel: '{label}: {total} in total',
    /** Tooltip of one bar: {day} is a date, {value} a number. */
    barTitle: '{day}: {value}',
    /** Tooltip of one bar with errors. */
    barTitleErrors: '{day}: {value} ({errors} errors)',
    chartEmpty: 'No data in this range',
    /** {total} and {peak} are numbers. */
    chartTotal: '{total} total · peak {peak}/day',
    /** Pager: {results} is "12 results". */
    results: { one: '{count} result', other: '{count} results' } as Plural,
    /** {page} and {pages} are numbers. */
    pageOf: 'page {page} of {pages}',
    previous: 'Previous',
    next: 'Next',
    /** Country unknown (no IP match). */
    unknownCountry: 'Unknown',
    /** "—" for "no value". */
    none: '—',
    /** Header of the last table column (per-row buttons). */
    actions: 'Actions',
    /** Row button/link that opens the item's own page. */
    open: 'Open',
  },
  actions: {
    cancel: 'Cancel',
    confirm: 'Confirm',
    working: 'Working…',
    saving: 'Saving…',
    saved: 'Saved.',
    /** {status} is an HTTP status code. */
    requestFailed: 'Request failed ({status}).',
    networkError: 'Network error. Nothing was changed.',
  },
};

export default admin;
