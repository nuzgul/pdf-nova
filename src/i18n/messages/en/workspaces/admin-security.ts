/**
 * Admin dashboard (/admin/security): security event counters, alerts and configuration status (see admin.ts for
 * the shared strings). Keep "Turnstile", "2FA", "SMTP" as they are. Counts only: no personal data is stored.
 */
const adminSecurity = {
  title: 'Security',
  intro: 'Counters of security-relevant events, alerts and the state of the protections.',
  privacy: 'Counts only: no IP addresses, e-mails or document data are stored. Kept 90 days.',
  alerts: {
    title: 'Alerts',
    none: 'No alerts. Every counter is within its threshold today and the protections below are configured.',
    /** {label} is an event name, {count} today's count, {threshold} the limit that was exceeded. */
    threshold: '{label}: {count} today (alert above {threshold}).',
    capacity: '{label}: {count} today (any occurrence raises an alert).',
    turnstileMissing: 'Turnstile (bot check) is not configured: sign-up and contact forms have no bot check.',
    /** {count} is a number of active admins. */
    adminWithout2fa: '{count} active admin(s) without 2FA. Turn it on in their account security.',
  },
  counters: {
    title: 'Events',
    head: { event: 'Event', today: 'Today', d7: '7 days', d30: '30 days', last: 'Last seen' },
    never: 'never',
  },
  chart: {
    title: 'Last 30 days',
    label: 'Failed sign-ins, rate limits, bot-check failures, spam blocks and refused admin requests',
  },
  errors: {
    title: 'Processing errors by code (7 days)',
    head: { code: 'Error code', count: 'Count' },
    empty: 'No server-side processing errors in the last 7 days.',
  },
  audit: {
    title: 'Refused or failed admin actions',
    head: { time: 'Time', admin: 'Admin', action: 'Action', result: 'Result' },
    empty: 'No refused or failed admin actions recorded.',
    result: { denied: 'denied', error: 'error' },
  },
  config: {
    title: 'Configuration',
    turnstile: 'Turnstile bot check',
    smtp: 'E-mail sending (SMTP)',
    admins: 'Active admins with 2FA',
    on: 'On',
    off: 'Off',
    notConfigured: 'Not configured',
    /** {with} of {total} active admins have 2FA. */
    adminsValue: '{with} of {total}',
    noAdmins: 'No active admins',
  },
  /** Event types: short name and what it counts. */
  events: {
    signin_failed: { label: 'Failed sign-ins', hint: 'Wrong password or unknown e-mail on sign-in.' },
    signin_locked: { label: 'Locked sign-ins', hint: 'Sign-in refused after too many failures.' },
    twofactor_failed: { label: 'Failed 2FA codes', hint: 'Wrong 2FA or backup code.' },
    rate_limited: { label: 'Rate-limited requests', hint: 'Requests refused by a rate limit.' },
    captcha_failed: { label: 'Bot check failed', hint: 'Bot check missing or rejected.' },
    captcha_unavailable: {
      label: 'Bot check unreachable',
      hint: 'Cloudflare could not be reached; the request was let through.',
    },
    spam_blocked: { label: 'Spam blocked', hint: 'Hidden form field filled or form sent too fast.' },
    origin_rejected: {
      label: 'Foreign-origin requests',
      hint: 'State-changing request without an allowed Origin.',
    },
    admin_denied: {
      label: 'Admin access denied',
      hint: 'Admin page or API opened without role, 2FA or session.',
    },
    upload_rejected: { label: 'Uploads rejected', hint: 'Too large, wrong type or content.' },
    processing_error: {
      label: 'Processing errors',
      hint: 'A server-side conversion, processing or AI call failed.',
    },
    capacity_full: {
      label: 'Server busy',
      hint: 'Request refused because too many jobs were already running.',
    },
    account_security_change: {
      label: 'Account security changes',
      hint: 'Password changed or reset, 2FA turned on or off, sessions revoked.',
    },
    blocked_email: {
      label: 'Blocked e-mail used',
      hint: 'Sign-up or ticket refused because the address is blocked.',
    },
  },
};

export default adminSecurity;
