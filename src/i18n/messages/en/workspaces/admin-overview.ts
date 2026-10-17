import type { Plural } from '@/i18n/format';

/**
 * Admin dashboard: Dashboard (/admin), Users (/admin/users) and one user (/admin/users/[id]).
 * Internal tool: plain, short labels. Keep "Stripe", "2FA", "MRR", "ARR", "AI", "UTC" as they are.
 */
const adminOverview = {
  dashboard: {
    title: 'Dashboard',
    /** {since} is a date ("17 Oct 2026, 21:13 UTC") or the "sinceNone" text. */
    intro:
      'Live numbers from the accounts database and server telemetry. Usage telemetry started {since}; earlier history was never collected.',
    sinceNone: 'with this release (no data yet)',
    /** Short names of the date range, shown in stat labels such as "New (7d)". */
    range: { '7d': '7d', '30d': '30d', '90d': '90d' },
    alerts: {
      /** Alert box items. "(Support)" etc. name the sidebar module to open. */
      waiting: {
        one: '{count} support ticket waiting for a reply (Support).',
        other: '{count} support tickets waiting for a reply (Support).',
      } as Plural,
      aiOff: 'AI tools are switched off (Settings).',
      processingOff: 'Server processing is switched off (Settings).',
      signupsPaused: 'New sign-ups are paused (Settings).',
      /** {count} is a number. */
      toolsMaintenance: '{count} tool(s) in maintenance (PDF Tools).',
      /** {pct} is a percentage such as "12%". */
      jobsErrorRate: 'Server job error rate {pct}.',
      aiErrorRate: 'AI error rate {pct}.',
    },
    users: {
      heading: 'Users',
      registered: 'Registered',
      /** {verified} and {twoFactor} are numbers. */
      registeredHint: '{verified} verified · {twoFactor} with 2FA',
      /** {range} is "7d", "30d" or "90d". */
      newInRange: 'New ({range})',
      signedIn: 'Signed in ({range})',
      signedInHint: 'Accounts with a session used in the range',
      suspended: 'Suspended',
      registrationsTitle: 'New registrations per day',
      /** Chart name (screen reader). */
      registrationsChart: 'Registrations',
      byPlanTitle: 'Accounts by plan',
      lifetime: 'Lifetime',
      notOffered: 'not offered yet',
      plansNote:
        'Plans are the stored account plan. No payment provider is connected, so paid plans here were granted manually.',
    },
    business: {
      heading: 'Business',
      revenue: 'Revenue ({range})',
      /** {net} is money, {failed} a number. */
      revenueHint: 'net {net} · {failed} failed',
      mrr: 'MRR',
      /** {arr} is money. */
      mrrHint: 'ARR {arr}',
      activeSubs: 'Active subscriptions',
      /** {canceling} and {canceled} are numbers. */
      activeSubsHint: '{canceling} cancelling · {canceled} ended',
      lifetimeCustomers: 'Lifetime customers',
      paying: 'Paying accounts',
      /** {paying} and {total} are numbers. */
      payingHint: '{paying} of {total} accounts',
      /** {link} is the link text "Subscriptions & billing". */
      stripeOff: 'Stripe is not configured yet, so these stay at zero. See {link}.',
      stripeLink: 'Subscriptions & billing',
    },
    ops: {
      heading: 'Operations & AI',
      serverJobs: 'Server jobs ({range})',
      /** {failed} is a number, {avg} a duration ("850 ms"). */
      jobsHint: '{failed} failed · avg {avg}',
      aiRequests: 'AI requests ({range})',
      aiTokens: 'AI tokens',
      /** {input} and {output} are numbers. */
      aiTokensHint: '{input} in · {output} out',
      aiCost: 'AI cost',
      aiCostValue: 'see AI & APIs',
      aiCostHint: 'Estimates use the prices you enter',
      jobsChartTitle: 'Server jobs per day (errors in red)',
      jobsChart: 'Server jobs',
      aiChartTitle: 'AI requests per day (errors in red)',
      aiChart: 'AI requests',
      footnote:
        "Browser tools (merge, split, edit…) run on the visitor's device and send no telemetry, so they are not counted here.",
    },
  },
  users: {
    title: 'Users',
    intro: 'Search runs on the server; passwords, OAuth tokens and documents are never shown.',
    search: 'Search',
    searchPlaceholder: 'Email, name or user id',
    plan: 'Plan',
    all: 'All',
    status: 'Status',
    statusActive: 'Active',
    statusSuspended: 'Suspended',
    statusUnverified: 'Email not verified',
    since: 'Registered since',
    apply: 'Apply',
    head: {
      user: 'User',
      plan: 'Plan',
      status: 'Status',
      security: 'Security',
      registered: 'Registered',
      lastActivity: 'Last activity',
    },
    empty: 'No users match.',
    verified: 'Verified',
    unverified: 'Unverified',
    twoFactorOn: '2FA on',
    footnote:
      'Account deletion is self-service and immediate (Account page → Delete account), so there is no queue of deletion requests to review.',
  },
  user: {
    back: 'Users',
    noName: 'No name',
    /** {name} is the account name, {id} the user id. */
    intro: '{name} · user id {id}',
    signOutAll: 'Sign out everywhere',
    /** {count} is a number, {email} an address. */
    signOutAllConfirm: {
      one: 'End all {count} active session of {email}?',
      other: 'End all {count} active sessions of {email}?',
    } as Plural,
    reactivate: 'Reactivate',
    /** {email} is an address. */
    reactivateConfirm: 'Allow {email} to sign in again?',
    suspend: 'Suspend',
    suspendConfirm: 'Suspend {email}? They are signed out everywhere and cannot sign in until reactivated.',
    suspendReason: 'Reason (kept in the audit log)',
    account: {
      title: 'Account',
      status: 'Status',
      active: 'Active',
      suspended: 'Suspended',
      email: 'Email',
      verified: 'Verified',
      notVerified: 'Not verified',
      signInMethods: 'Sign-in methods',
      twoFactor: 'Two-factor',
      on: 'On',
      off: 'Off',
      registered: 'Registered',
      lastActivity: 'Last activity',
      adminRole: 'Admin role',
    },
    plan: {
      title: 'Plan & quotas',
      /** {product} is a product id, {status} a Stripe status (not translated). */
      subscription: 'Subscription {product}: {status}',
      cancelsAtEnd: '(cancels at period end)',
      /** {date} is a date. */
      periodEnds: 'period ends {date}',
      /** Separator before "period ends …" (Arabic uses its own comma). */
      comma: ', ',
      lifetime: 'Lifetime purchase (paid through Stripe)',
      grant: 'Complimentary plan granted by an admin',
      none: 'No paid plan',
      /** {payments} is "3 payments"; {amount} is money; {status} a payment status (not translated). */
      payments: '{payments}, last {amount} {status}',
      paymentCount: { one: '{count} payment', other: '{count} payments' } as Plural,
      aiPerDay: 'AI requests / day',
      fairUse: 'Fair use',
      fileSize: 'Server file size',
      /** {mb} is a number of megabytes. */
      fileSizeValue: '{mb} MB',
      sessions: 'Sessions',
      unlimited: 'Unlimited',
      ai30d: 'AI requests (30 d)',
      jobs30d: 'Server jobs (30 d)',
      grantTitle: 'Complimentary plan (Super Admin, audited)',
      setPlan: 'Set plan',
      setPlanConfirm: "Change this account's plan? This is a manual grant, not a payment.",
      planField: 'Plan',
      reasonField: 'Reason',
    },
    sessions: {
      /** {count} is a number. */
      title: 'Active sessions ({count})',
      head: { device: 'Device', lastActive: 'Last active' },
      empty: 'No active sessions.',
      ipHidden: 'IP hidden',
      end: 'End',
      endConfirm: 'End this session?',
    },
    footnote:
      "Admins cannot open a user's documents, drives or account (no impersonation). PDF NOVA does not store documents: browser tools never upload them and server tools delete them after each request.",
  },
};

export default adminOverview;
