/**
 * Admin dashboard: Analytics and Visitor logs (see admin.ts for the shared strings).
 * Markup: `**bold**` in `notes` items is rendered as bold.
 */
const adminAnalytics = {
  page: {
    title: 'Analytics',
    /** {tz} is a time zone name. */
    intro:
      'Visitors, accounts and PDF tool runs from PDF NOVA’s own cookieless analytics. Days are calendar days in {tz}.',
    /** {since} is a date (YYYY-MM-DD). */
    since: 'Collected since {since}; there is no earlier history.',
    noData: 'Nothing collected yet: numbers start with the first visit after this release.',
    processing: 'Server processing times and errors are under PDF Tools and Processing Jobs.',
    /** {range} is a date or "date → date". */
    showingDay: 'Showing {range}; changes compare with the day before.',
    showingRange: 'Showing {range}; changes compare with the same number of days before.',
  },
  range: {
    label: 'Date range',
    today: 'Today',
    last7: 'Last 7 days',
    last30: 'Last 30 days',
    customLabel: 'Custom date range',
    from: 'From',
    to: 'To',
    apply: 'Apply',
  },
  /** Plan / segment names (brand names stay). */
  segment: {
    guest: 'Guests (no account)',
    free: 'Free',
    pro: 'Pro',
    enterprise: 'Enterprise',
    registered: 'Registered (signed in)',
  },
  /** Per-segment "runs" column heads. */
  runsBy: {
    guest: 'Guest runs',
    free: 'Free runs',
    pro: 'Pro runs',
    enterprise: 'Enterprise runs',
  },
  /** Why a Pro limit was hit. */
  limit: {
    upgrade: 'Pro-only tool',
    fileSize: 'File over plan size',
    aiDaily: 'AI limit (daily cap or monthly allowance)',
  },
  /** Device types. */
  device: {
    desktop: 'Desktop',
    mobile: 'Mobile',
    tablet: 'Tablet',
  },
  pageHome: 'Home (/)',
  /** {tool} is a tool name, {path} a URL path. */
  pageTool: '{tool} ({path})',
  directSource: 'Direct / unknown',
  /** Change column of the tools table: "new" = no earlier runs. */
  changeNew: 'new',
  visitors: {
    title: 'Visitors and accounts',
    pageViews: 'Page views',
    sessions: 'Sessions',
    unique: 'Unique visitors',
    anonymous: 'Anonymous visitors',
    /** {share} is a percentage. */
    anonymousHint: '{share} of visitors',
    active: 'Active users',
    newRegistrations: 'New registrations',
    registered: 'Registered users',
    registeredHint: 'all accounts, today',
    perDay: 'Unique visitors per day',
    perWeek: 'Unique visitors per week (last 8 weeks)',
    /** Chart names (read by screen readers). */
    chartDay: 'Unique visitors',
    chartWeek: 'Unique visitors per week',
    guestsTitle: 'Guests and registered users',
    guestsHead: ['Segment', 'Visitors / users', 'Successful tool runs', 'Share of runs'],
    plansTitle: 'Free and Pro',
    plansHead: ['Plan', 'Accounts (today)', 'Active in range', 'Successful tool runs'],
    plansNote: '“Active” and runs use the plan at the time of each visit or run.',
  },
  tools: {
    title: 'PDF tools',
    topToday: 'Most used today',
    top7: 'Most used, last 7 days',
    /** {n} is a number. */
    successfulRuns: '{n} successful runs',
    noRunsToday: 'No runs today yet',
    noRuns7: 'No runs in the last 7 days',
    ok: 'Successful runs',
    failed: 'Failed runs',
    /** {share} is a percentage. */
    failedHint: '{share} of all runs',
    retries: 'Retries',
    retriesHint: 'run again within 10 min of a failure',
    perDay: 'Tool runs per day (failures in red)',
    perWeek: 'Successful tool runs per week (last 8 weeks)',
    chartDay: 'Successful tool runs',
    chartWeek: 'Successful tool runs per week',
    /** {range} is a date or "date → date". */
    tableTitle: 'Most used PDF tools — {range}',
    tableHead: {
      tool: 'Tool',
      successful: 'Successful',
      failed: 'Failed',
      retries: 'Retries',
      visitors: 'Unique visitors',
      accounts: 'Accounts',
      change: 'Change',
    },
    tableEmpty: 'No tool runs in this range.',
  },
  geo: {
    title: 'Where visitors come from',
    /** {range} is a date or "date → date". */
    countryTitle: 'Visitors by country — {range}',
    countryHead: [
      'Country',
      'Unique visitors',
      'Page views',
      'Successful runs',
      'Failed runs',
      'Most used tool',
    ],
    noVisits: 'No visits in this range.',
    note: 'Country of the visitor’s IP address at the time of the visit (VPNs, proxies and mobile networks can show another country). “Unknown”: reserved addresses, addresses not in the database, and visits recorded before country detection was switched on (October 2026).',
    /** Attribution link text. */
    attribution: 'IP Geolocation by DB-IP',
    pagesTitle: 'Top pages',
    pagesHead: ['Page', 'Views', 'Share'],
    noViews: 'No page views in this range.',
    sourcesTitle: 'Traffic sources (first page of a visit)',
    sourcesHead: ['Source', 'Visits', 'Share'],
    languagesTitle: 'Languages (page views)',
    languagesHead: ['Language', 'Views', 'Share'],
    devicesTitle: 'Devices (visitors)',
    devicesHead: ['Device', 'Visitors', 'Share'],
    noVisitors: 'No visitors in this range.',
  },
  limits: {
    title: 'Pro limits',
    hit: 'Visitors who hit a limit',
    hitHint: 'Free users and guests',
    toPricing: '…then opened Pricing',
    /** {share} is a percentage. */
    toPricingHint: '{share} of them, same day',
    pricing: 'Visitors on Pricing',
    pricingHint: 'for any reason',
    tableTitle: 'What made people want Pro',
    tableHead: ['Limit', 'Tool', 'Visitors', 'Guests', 'Times refused', 'Opened Pricing'],
    tableEmpty: 'No plan limits were hit in this range.',
  },
  funnel: {
    title: 'Upgrade funnel',
    tableTitle: 'Upgrade prompts, Buy clicks and checkouts',
    tableHead: ['Step', 'Tool', 'Product', 'Source', 'Count'],
    tableEmpty: 'No upgrade steps in this range.',
    step: { paywall: 'Upgrade prompt shown', buy: 'Buy clicked', checkout: 'Checkout started' },
  },
  howCounted: {
    title: 'How these numbers are counted',
    notes: [
      '**Page view**: one page opened in a browser with JavaScript (crawlers, link previews and admin pages are not counted).',
      '**Session**: a series of page views by one visitor with less than 30 minutes between them (a session crossing midnight counts on both days).',
      '**Unique visitor**: a guest is one browser (IP address + browser version) on one day; a signed-in user is one account. No cookie is used and the guests’ daily key is deleted at midnight, so a guest who returns on another day counts again (over several days the guest figure is visitor-days), and a guest who signs in counts once as a guest and once as a user that day.',
      '**Anonymous visitor**: a visitor who was not signed in. **Authenticated users** (“Active users”) are counted by account.',
      '**Active user**: a registered account that opened the site while signed in during the range. **Registered users**: all accounts that exist today.',
      '**Tool run**: one finished processing job in a tool (e.g. a merge, a compression, an OCR pass, an AI answer), reported once with a random id so it is never counted twice. Opening a tool page or clicking a button is not a run; cancelled jobs are not counted. Failed runs are counted separately; a run within 10 minutes after a failure of the same tool by the same visitor is a retry.',
      '**Pages** are known routes only (ids, tokens and query strings are dropped). **Source**: the referring site of the first page of a visit (“Direct / unknown” when the browser sends none). **Device**: from the browser’s User-Agent, once per visitor per day.',
      '**Pro limits**: a Free user or guest refused by the server — a Pro-only tool, a file over the plan’s size, or the daily AI cap — counted once per visitor, day, limit and tool (“Times refused” counts every attempt). These are not counted as failed runs. “Opened Pricing” means the same visitor viewed /pricing the same day (before or after).',
      'Visitors with Global Privacy Control or Do Not Track, and visitors whose browser blocks the request, are not counted. Nothing about files is collected: no names, contents, text, sizes or options.',
      'IP addresses are kept only in the Visitor Logs (Super Admin and Admin), for 30 days; the statistics on this page keep the country, never the address.',
    ],
  },
  error: {
    title: 'Analytics could not be loaded',
    body: 'The numbers could not be read from the database. Try again; if it keeps failing, check System Health.',
    retry: 'Try again',
  },
  loading: 'Loading analytics…',
  logs: {
    title: 'Visitor logs',
    /** {days} is a number. */
    intro:
      'One row per page view and per finished tool run, with the visitor’s public IP address and its country. Kept {days} days, then deleted. Visitors with Global Privacy Control or Do Not Track and blocked requests are not logged. A country comes from the IP address and can be wrong (VPNs, proxies, mobile networks, shared addresses).',
    from: 'From',
    to: 'To',
    ip: 'IP address',
    ipPlaceholder: 'e.g. 203.0.113.',
    country: 'Country',
    all: 'All',
    unknown: 'Unknown',
    userType: 'User type',
    guest: 'Guest',
    registered: 'Registered',
    plan: 'Plan',
    tool: 'Tool',
    status: 'Status',
    statusView: 'Page view',
    statusOk: 'Success',
    statusError: 'Failure',
    apply: 'Apply',
    reset: 'Reset',
    /** {tz} is a time zone name. */
    colDate: 'Date & time ({tz})',
    colIp: 'IP address',
    colCountry: 'Country',
    colDevice: 'Device',
    colOs: 'System',
    colBrowser: 'Browser',
    colSource: 'Came from',
    colUserType: 'User type',
    colAccount: 'Account',
    colPlan: 'Plan',
    colPage: 'Page / tool',
    colStatus: 'Status',
    /** {id} is the start of an account id. */
    deletedAccount: 'deleted account ({id}…)',
    empty: 'No visitor activity matches these filters.',
    hiddenTitle: 'Your own visits',
    hiddenIntro:
      'Hidden addresses are not recorded and their rows are left out of this log; nothing is deleted. An IPv6 address hides its whole /64 block (one home line or phone). Open this page once on each of your devices and press the button: that browser also stops sending visits.',
    yourAddress: 'This device’s address:',
    hideMine: 'Hide this device’s address',
    hideIp: 'Hide',
    /** {address} is an IP address or an IPv6 /64 block. */
    hideIpConfirm:
      'Hide {address} from the visitor log and stop recording it? Other people using this address are hidden too.',
    hiddenList: 'Hidden addresses:',
    hiddenNone: 'none yet.',
    showAgain: 'Show again',
    footer:
      'Only the IP address Apache received the request from is used (never a header the browser can set).',
  },
};

export default adminAnalytics;
