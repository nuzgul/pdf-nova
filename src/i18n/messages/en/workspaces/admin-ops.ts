import type { Plural } from '@/i18n/format';

/**
 * Admin dashboard, operations modules: AI & APIs, PDF Tools, Processing jobs, Cloud storage, System health
 * (see admin.ts for the shared strings). Keep "PDF NOVA", Stripe, Groq, Gotenberg, Anthropic, env var names
 * (ANTHROPIC_API_KEY, GROQ_API_KEY...), model ids and file formats as they are.
 */
const adminOps = {
  /** Plan names in the quota tables. */
  plans: {
    free: 'Free Forever',
    pro: 'PDF NOVA Pro',
    enterprise: 'Enterprise',
  },
  ai: {
    title: 'AI & APIs',
    intro:
      "Requests and tokens are measured on every AI call (provider-reported token counts). Costs are estimates from the prices you set below; the provider's invoice is the authority.",
    stats: {
      requests: 'Requests',
      /** {count} is a number. */
      failed: '{count} failed',
      tokens: 'Tokens in / out',
      avgDuration: 'Avg duration',
      estimatedCost: 'Estimated cost',
      someUnpriced: 'Some models have no price set',
      fromPriceTable: 'From your price table',
    },
    daily: {
      title: 'Requests per day (errors in red)',
      /** Accessible chart name. */
      chartLabel: 'AI requests',
    },
    engine: {
      title: 'Engine',
      provider: 'Provider',
      documentTools: 'Document tools',
      translate: 'Translate',
      status: 'Status',
      enabled: 'Enabled',
      switchedOff: 'Switched off',
      noKey: 'No AI key is configured on the server (ANTHROPIC_API_KEY or GROQ_API_KEY).',
      note: 'Provider and model come from the server .env (Claude when ANTHROPIC_API_KEY is set, otherwise Groq). Keys are never shown or sent to the browser; changing them is a server change.',
      switchOff: 'Emergency: switch AI off',
      switchOn: 'Switch AI back on',
      confirmOff:
        'Switch every AI tool off now? Visitors see "temporarily unavailable" until you switch it back on.',
      confirmOn: 'Switch the AI tools back on?',
    },
    byModel: {
      title: 'By model',
      head: {
        model: 'Model',
        requests: 'Requests',
        errors: 'Errors',
        tokensIn: 'Tokens in',
        tokensOut: 'Tokens out',
        cost: 'Est. cost',
      },
      empty: 'No AI requests in this range.',
    },
    byTool: {
      title: 'By tool',
      head: { tool: 'Tool', requests: 'Requests', errors: 'Errors', avg: 'Avg' },
      empty: 'No AI requests in this range.',
      /** {codes} is a list like "RATE_LIMIT 3 · TIMEOUT 1". */
      errors: 'Errors: {codes}',
    },
    topAccounts: {
      title: 'Top accounts by AI requests',
      head: { account: 'Account', requests: 'Requests', tokens: 'Tokens' },
      empty: 'No signed-in AI usage in this range.',
      deleted: 'deleted account',
    },
    quotas: {
      title: 'Quotas',
      head: { plan: 'Plan', requests: 'AI requests per day' },
      fairUse: 'Fair use',
      noAi: 'No AI (Pro feature)',
      note: 'Plan quotas are part of the plan catalogue (code). The fair-use cap below applies to every signed-in account on top of it, enforced by /api/ai on the server.',
      saveCap: 'Save cap',
      capLabel: 'Fair-use cap: AI requests per account per day (empty = none)',
    },
    prices: {
      title: 'Price table for cost estimates (USD per 1M tokens)',
      head: { model: 'Model', input: 'Input', output: 'Output' },
      empty: 'No prices set: costs are not estimated.',
      remove: 'Remove',
      save: 'Save price',
      model: 'Model',
      inputLabel: 'Input $/1M',
      outputLabel: 'Output $/1M',
      note: "Copy prices from the provider's pricing page. A free plan (Groq free tier) costs $0 — enter 0 to say so.",
    },
  },
  tools: {
    title: 'PDF Tools',
    intro:
      "Every tool in the registry. Executions are counted for server tools (AI, conversion, processing); browser tools run on the visitor's device and are not tracked.",
    maintenance: {
      title: 'Maintenance',
      body: 'A tool in maintenance shows “Under maintenance — we’ll be back soon with cooler features” (in the visitor’s language) and your note, if any, instead of its workspace; its server API (if any) refuses requests. Browser tools already loaded in an open tab keep working until the page is reloaded.',
      submit: 'Put in maintenance',
      confirm: 'Take this tool offline for visitors now?',
      tool: 'Tool',
      message: 'Note for visitors, shown under the message (optional, not translated)',
      /** Example text in the message field. */
      placeholder: 'Back on Monday.',
      badge: 'Maintenance',
      backOnline: 'Bring back online',
      /** {slug} is the tool path, like "merge-pdf". */
      confirmOnline: 'Bring /{slug} back online?',
    },
    head: {
      tool: 'Tool',
      category: 'Category',
      status: 'Status',
      plan: 'Plan',
      processing: 'Processing',
      runs: 'Runs',
      failures: 'Failures',
      avgTime: 'Avg time',
    },
    /** Per-row buttons of the tools table. */
    rowActions: {
      deactivate: 'Deactivate',
      activate: 'Activate',
      /** {slug} is the tool path, like "merge-pdf". */
      deactivateConfirm:
        'Turn off /{slug} for visitors? Its page will show “Under maintenance — we’ll be back soon with cooler features” and its server API will refuse requests.',
      /** {slug} is the tool path, like "merge-pdf". */
      activateConfirm: 'Turn /{slug} back on for visitors?',
    },
    live: 'Live',
    /** {status} is the tool's implementation status (see toolStatus). */
    notAvailable: 'Not available ({status})',
    toolStatus: {
      live: 'live',
      'needs-backend': 'needs backend',
      planned: 'planned',
    },
    pro: 'Pro',
    free: 'Free',
    processingMode: {
      local: 'local',
      cloud: 'cloud',
      hybrid: 'hybrid',
    },
    /** {backend} is the server capability a tool needs (see backend). */
    needs: 'needs {backend}',
    backend: {
      conversion: 'conversion',
      ai: 'AI',
      ocr: 'OCR',
      'pdf-security': 'PDF security',
      repair: 'repair',
      signing: 'signing',
    },
    /** {count} is a number of failures, {pct} a percentage like "12%". */
    failures: '{count} ({pct})',
  },
  jobs: {
    title: 'Processing jobs',
    intro:
      'One row per server request (AI, conversion, processing). Server jobs are synchronous: each finishes or fails inside its request, the file is deleted right after, and the visitor simply tries again — so there is no queue to retry or cancel. No file names or contents are recorded.',
    filter: {
      type: 'Type',
      all: 'All',
      outcome: 'Outcome',
      apply: 'Apply',
    },
    kind: {
      ai: 'AI',
      convert: 'Conversion',
      process: 'Processing',
    },
    outcome: {
      ok: 'Succeeded',
      error: 'Failed',
    },
    head: {
      job: 'Job',
      time: 'Time',
      type: 'Type',
      tool: 'Tool',
      provider: 'Provider / model',
      state: 'State',
      duration: 'Duration',
    },
    empty: 'No server jobs recorded yet.',
  },
  storage: {
    title: 'Cloud storage',
    intro:
      "PDF NOVA-managed storage only. Users' own Google Drive, Dropbox and OneDrive are never accessible here.",
    none: {
      title: 'PDF NOVA cloud storage does not exist yet',
      /** {minutes} is a number (e.g. 30). */
      body1:
        'No document is stored by PDF NOVA: browser tools never upload files, and server tools keep an upload only in a private temporary folder during the request (deleted right after, and swept after {minutes} minutes at the latest). There is therefore no used capacity, no orphaned files and no sync jobs to show.',
      body2:
        'The plan catalogue already reserves storage quotas (below). Building PDF NOVA storage needs a storage provider (e.g. S3-compatible object storage), per-account accounting and a retention policy first.',
    },
    quota: {
      title: 'Storage quota by plan (entitlement configuration)',
      head: { plan: 'Plan', quota: 'Quota', accounts: 'Accounts', allocated: 'Allocated if built' },
      /** {n} is a number of gigabytes. */
      gb: '{n} GB',
    },
  },
  health: {
    title: 'System health',
    intro:
      'Checks run now, from the server, each time this page loads. Not-configured services are shown as such, never as operational.',
    failing: { one: '{count} check failing', other: '{count} checks failing' } as Plural,
    degraded: { one: '{count} check degraded', other: '{count} checks degraded' } as Plural,
    allOk: 'All configured checks passed',
    checksTitle: 'Checks',
    head: { service: 'Service', state: 'State', detail: 'Detail', time: 'Time' },
    deployment: 'Deployment',
    checks: {
      db: 'Accounts database (SQLite)',
      auth: 'Sign-in & email',
      aiGroq: 'AI provider (Groq)',
      aiAnthropic: 'AI provider (Anthropic)',
      ai: 'AI provider',
      gotenberg: 'Document conversion (Gotenberg)',
      processing: 'Processing service',
      billing: 'Billing (Stripe)',
      jobs: 'Server jobs, last 24 h',
    },
    state: {
      ok: 'ok',
      degraded: 'degraded',
      down: 'down',
      'not-configured': 'not configured',
    },
    /** Placeholders: {status} HTTP code, {mb} size in megabytes, {providers} a list, {requests} {errors} counts, {rate} a percentage number. */
    detail: {
      httpStatus: 'HTTP {status}',
      noAnswer: 'No answer within 5 s',
      unreachable: 'Unreachable',
      dbSize: '{mb} MB',
      queryFailed: 'Query failed',
      authEmailOn: 'Providers: {providers} · email configured',
      authEmailOff: 'Providers: {providers} · email NOT configured',
      authNotSet: 'AUTH_SECRET not set',
      noAiKey: 'No ANTHROPIC_API_KEY or GROQ_API_KEY',
      gotenbergNotSet: 'GOTENBERG_URL not set',
      processingConfigured: 'Configured (no health endpoint to call)',
      processingNotSet: 'PROCESSING_SERVICE_URL not set',
      billingTest: 'Stripe connected in test mode (no real payments)',
      billingLive: 'Stripe connected in live mode (real payments)',
      billingNotSet: 'STRIPE_SECRET_KEY, webhook secret or prices not set',
      jobsSummary: '{requests} requests, {errors} errors ({rate}%)',
      jobsNone: 'No server jobs recorded',
    },
    build: {
      buildId: 'Build ID',
      node: 'Node',
      startedAt: 'Started at',
      environment: 'Environment',
    },
  },
};

export default adminOps;
