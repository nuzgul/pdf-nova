import type { Plural } from '@/i18n/format';

/**
 * Admin dashboard (/admin): Audit log, Admin team, Settings and Advertising pages (see admin.ts for the shared
 * strings). Keep "PDF NOVA", "AdSense", "Google", env var names (ADSENSE_PUBLISHER_ID), "ads.txt", "2FA" as they are.
 * Audit summaries stored in the database are data and are not translated.
 */
const adminSystem = {
  audit: {
    title: 'Audit log',
    intro:
      'Every admin change and every refused admin request. The log is append-only: the database refuses edits and deletions.',
    actionStartsWith: 'Action starts with',
    adminEmail: 'Admin email',
    apply: 'Apply',
    /** Column headings of the audit table. */
    head: {
      time: 'Time',
      admin: 'Admin',
      action: 'Action',
      target: 'Target',
      result: 'Result',
      summary: 'Summary',
    },
    empty: 'No admin activity yet.',
    /** Result badges: the stored values ok / denied / error. */
    result: { ok: 'ok', denied: 'denied', error: 'error' },
    /** {permission} is a permission id such as "settings.write". A request refused for lack of that permission. */
    refused: 'Refused: needs {permission}',
    /** Plain-language label shown under the action id (the id itself is shown as is). */
    actions: {
      'user.suspend': 'Suspend account',
      'user.reactivate': 'Reactivate account',
      'user.sessions.revoke': 'Sign out one session',
      'user.sessions.revoke-all': 'Sign out all sessions',
      'user.plan.set': 'Change plan',
      'user.delete': 'Delete account',
      'email.block': 'Block email',
      'email.unblock': 'Unblock email',
      'team.bootstrap': 'First Super Admin created',
      'team.grant': 'Grant admin role',
      'team.disable': 'Disable admin access',
      'team.enable': 'Re-enable admin access',
      'team.remove': 'Remove from admin team',
      'billing.refund': 'Refund',
      'billing.reconcile': 'Stripe check (run now)',
      'billing.resync': 'Resync from Stripe',
      'content.save': 'Save content draft',
      'content.publish': 'Publish content',
      'support.reply': 'Reply to ticket',
      'support.note': 'Internal ticket note',
      'support.update': 'Update ticket',
      'setting.registrationsOpen': 'Change new sign-ups switch',
      'setting.serverProcessingEnabled': 'Change server processing switch',
      'setting.aiEnabled': 'Change AI switch',
      'setting.aiDailyCapPerUser': 'Change AI daily cap',
      'setting.aiPrices': 'Change AI model prices',
      'setting.notice': 'Change operational notice',
      'setting.disabledTools': 'Change tool maintenance',
      'setting.ads': 'Change advertising settings',
    },
  },
  team: {
    title: 'Admin team',
    intro:
      'Access is granted to an existing account with a confirmed email. Every admin must turn on two-factor sign-in before the dashboard opens for them. Nobody can change their own access, and the last Super Admin cannot be removed.',
    members: 'Members',
    /** Column headings of the members table; the last one (actions) has no heading. "2FA" = two-factor sign-in. */
    head: ['Account', 'Role', 'Status', '2FA', 'Since', 'Last activity', 'Actions'],
    active: 'Active',
    disabledStatus: 'Disabled',
    twoFactorOn: 'On',
    twoFactorOff: 'Off — no access',
    disable: 'Disable',
    enable: 'Enable',
    remove: 'Remove',
    /** {email} is the member's email address. */
    confirmDisable: 'Disable admin access for {email} and sign them out everywhere?',
    confirmEnable: 'Give {email} admin access again?',
    confirmRemove: 'Remove {email} from the admin team? Their customer account stays.',
    grantTitle: 'Grant or change a role',
    grantSubmit: 'Grant role',
    grantConfirm: 'Give this account admin access with the selected role?',
    accountEmail: 'Account email',
    role: 'Role',
    rolesTitle: 'What each role can do',
    /** Column headings: role, permission ids. */
    rolesHead: ['Role', 'Permissions'],
  },
  settings: {
    title: 'Settings',
    intro:
      'Site switches stored in the database and enforced by the server. Secrets (API keys, passwords) are not here: they live only in the server .env.',
    on: 'On',
    off: 'Off',
    switchOn: 'Switch on',
    switchOff: 'Switch off',
    /** {title} is the name of a switch, e.g. "New sign-ups". */
    confirmOn: 'Switch on “{title}” on the live site?',
    confirmOff: 'Switch off “{title}” on the live site?',
    signups: {
      title: 'New sign-ups',
      describe: 'New accounts (email sign-up and first social sign-in). Existing accounts always sign in.',
    },
    serverProcessing: {
      title: 'Server processing',
      describe:
        'Conversions and processing that run on the server. Browser tools keep working when this is off.',
    },
    notice: {
      title: 'Operational notice',
      describe:
        'A short message shown at the top of every tool page (for example planned maintenance). Leave empty to hide it.',
      submit: 'Save notice',
      confirm: 'Publish this notice on every tool page?',
      label: 'Notice',
      none: 'No notice.',
    },
    footer:
      'AI switches and the AI fair-use cap are on the AI & APIs page; tool maintenance is on the PDF Tools page.',
  },
  advertising: {
    title: 'Advertising',
    intro:
      'Google AdSense on the website. Every number here is counted by this site or read from its configuration; nothing is estimated.',
    on: 'On',
    off: 'Off',
    /** Where each ad placement appears. */
    where: {
      'tool-below': 'Tool pages, below the tool workspace (never inside it)',
      'tools-directory': 'All tools page, after the first category',
      'home-mid': 'Homepage, after the tool catalog',
      article: 'Blog articles (when the blog pages use it)',
    },
    /** Result of fetching /ads.txt from the server. {origin} is a web address. */
    adsTxt: {
      httpError: '{origin}/ads.txt answered HTTP {status}',
      found: 'Found at {origin}/ads.txt with the AdSense line',
      noLine: '{origin}/ads.txt exists but has no line for this publisher id',
      unreachable: '{origin}/ads.txt could not be fetched from the server',
    },
    stats: {
      publisherId: 'Publisher id',
      publisherHint: 'ADSENSE_PUBLISHER_ID (server .env)',
      publisherInvalid: 'Invalid format: expected ca-pub- and 16 digits',
      publisherMissing: 'Configuration required: ADSENSE_PUBLISHER_ID is not set',
      adsTxt: 'ads.txt',
      found: 'Found',
      missing: 'Missing',
      adsTxtHint: 'Served only once the publisher id is set',
      adsOnSite: 'Ads on the site',
      serving: 'Serving',
      servingHint: {
        one: '{count} placement, Free plan only',
        other: '{count} placements, Free plan only',
      } as Plural,
      configRequired: 'Configuration required',
      globalOff: 'Global switch is off',
      noPlacement: 'No placement with an ad unit id is on',
      /** {range} is the selected range, e.g. "30d". */
      fillRate: 'Fill rate ({range})',
      fillRateHint: 'Filled ÷ (filled + unfilled) as AdSense reported to the slots',
    },
    configCard: {
      title: 'Configuration required',
      /** {code} is the setting `ADSENSE_PUBLISHER_ID=ca-pub-…`; {docs} is the file docs/ADVERTISING.md. */
      body: 'No AdSense publisher id is configured, so no ad script, ads.txt line or ad slot exists on the site. Once AdSense approves the site, set {code} in the server .env and rebuild (steps in {docs}). The settings below can be prepared in the meantime.',
    },
    whoSees: {
      title: 'Who sees ads',
      /** {free} is the plan name "Free" (bold); {api} is the address /api/ads/config. Keep the quotation marks. */
      body: 'Only visitors on the {free} plan (without an account, or signed in on Free). Pro, Lifetime and Enterprise accounts see none: "no ads" is a paid benefit, decided by the server on every request from the account’s plan ({api}). Ads are shown below tool workspaces and between content, never over tool controls.',
    },
    global: {
      title: 'Global switch',
      describe: 'Turns every placement on or off at once (takes effect on the next page view).',
      switchOff: 'Switch ads off',
      switchOn: 'Switch ads on',
      confirmOff: 'Stop showing ads on the website?',
      confirmOn: 'Show ads to Free-plan visitors on the configured placements?',
    },
    placements: {
      title: 'Placements',
      /** {attr} is the HTML attribute data-ad-slot. */
      body: 'Create one display ad unit per placement in AdSense (Ads → By ad unit → Display ads) and paste its ad unit id: the number in {attr}.',
      /** {placement} is a placement id such as "home-mid". */
      save: 'Save {placement}',
      statusOf: 'Status of {placement}',
      slotOf: 'Ad unit id of {placement}',
      /** {id} is the ad unit id or "—". */
      slotLine: 'Ad unit id: {id}',
    },
    charts: {
      requestsTitle: 'Ad requests per day (counted by this site)',
      requestsLabel: 'Ad requests',
      filledTitle: 'Filled ads per day (as reported by AdSense to the slot)',
      filledLabel: 'Filled ads',
    },
    byPlacement: {
      title: 'By placement',
      head: ['Placement', 'Requested', 'Filled', 'Unfilled', 'Fill rate'],
      note: 'A request is counted when a slot asks AdSense for an ad; filled/unfilled is what AdSense then wrote on the slot. These are not AdSense’s billed impressions — those are in your AdSense reports.',
    },
    revenue: {
      title: 'Revenue',
      body: 'AdSense revenue is in your AdSense account (Management API not connected). This dashboard never estimates earnings.',
      open: 'Open AdSense',
    },
    android: {
      title: 'Android app',
      body: 'The Android app’s AdMob ad units belong to the app only: AdMob app units don’t serve on the website, and these website settings don’t change the app.',
    },
    checklist: {
      title: 'Launch checklist',
      done: 'Done',
      todo: 'To do',
      owner: 'Owner',
      approved: {
        item: 'AdSense account approved',
        note: 'Shown in your AdSense account only (no API connected).',
      },
      siteAdded: {
        item: 'Site added and verified in AdSense (Sites)',
        note: 'AdSense → Sites → add pdf-nova.com; verification uses the ads.txt line or the AdSense code.',
      },
      publisherSet: {
        item: 'ADSENSE_PUBLISHER_ID set and site rebuilt',
        noteOk: 'Set.',
        noteTodo: 'Server .env, then rebuild (the CSP is built from it).',
      },
      adsTxt: { item: 'ads.txt found' },
      consent: {
        item: 'Consent message published (Privacy & messaging → European regulations)',
        note: 'Google’s certified CMP, configured in AdSense; no banner of our own.',
      },
      privacy: {
        item: 'Privacy policy text about ads and cookies approved',
        note: 'Draft waiting for owner approval in docs/ADVERTISING.md. The current privacy page says the site has no advertising cookies: update it before switching ads on.',
      },
      placements: {
        item: 'Placements configured',
        /** {count} placements are active. */
        noteActive: '{count} active',
        noteNone: 'None yet: add ad unit ids below.',
      },
    },
  },
};

export default adminSystem;
