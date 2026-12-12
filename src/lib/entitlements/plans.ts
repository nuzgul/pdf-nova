import type { FeatureKey } from './features';

export type PlanId = 'free' | 'pro' | 'enterprise';

export interface PlanLimits {
  /** Max size of a single file uploaded to the backend (cloud tools), in MB. */
  cloudFileMb: number;
  /** Max files in one batch job. */
  batchFiles: number;
  /** Cloud storage quota in GB (0 = no cloud storage). */
  storageGb: number;
  /**
   * AI tokens (read + written, as reported by the provider) per account per calendar month (UTC). 0 = no AI.
   * The admin's daily request cap (Admin → AI) applies on top as an abuse guard.
   */
  aiMonthlyTokens: number;
  /** Days of file/version history kept for signed-in users. */
  historyDays: number;
  /** Max simultaneously signed-in sessions/devices (enforced server-side when a session is created). null = unlimited. */
  maxSessions: number | null;
  /** Edit PDF downloads of new edits per UTC day (services/usage/free-quota.ts). null = unlimited. */
  dailyEditExports: number | null;
}

export interface PlanDefinition {
  id: PlanId;
  name: string;
  /** Short label shown above the plan name (Stitch: "Community Tier"). */
  eyebrow: string;
  tagline: string;
  /** USD per month when billed annually. null = contact sales / custom. */
  annualMonthlyPrice: number | null;
  /**
   * USD per month when billed monthly. Stitch shows a Monthly/Annual toggle but
   * does not specify monthly prices — the toggle stays hidden until these are set.
   */
  monthlyPrice: number | null;
  perSeat?: boolean;
  minimumSeats?: number;
  features: readonly FeatureKey[];
  limits: PlanLimits;
  /** Marketing bullet points (keep truthful — only list shipped or committed capabilities). */
  highlights: readonly string[];
}

const FREE_FEATURES = [
  'pages.basic',
  'stamp.basic',
  'convert.image',
  'compress.local',
  'metadata.local',
  'ocr.local',
  'convert.word-local',
  'convert.office-local',
  'redact.local',
  'convert.to-pdf',
  // Runs on the owner's own Gotenberg, so it costs nothing per use (owner's decision, 2026-10-03).
  'convert.pdfa',
  'security.protect',
  'repair',
  'edit.text',
  'forms.fill',
  'sign.simple',
  'create.templates',
  'compare',
  'forms.build',
  // Files move between the browser and the visitor's own drive; costs the server nothing (owner spec §7, §10:
  // drive connections are separate from PDF NOVA storage).
  'cloud.drives',
] as const satisfies readonly FeatureKey[];

const PRO_FEATURES = [
  ...FREE_FEATURES,
  'pages.advanced',
  'create.templates-pro',
  'resume.ats',
  'resume.ai-review',
  'invoice.signature-cloud',
  'invoice.stamp',
  'convert.from-pdf',
  'ocr',
  'security.redact',
  'sign.certified',
  'ai.chat',
  'ai.multi-document',
  'ai.summarize',
  'ai.translate',
  'ai.study',
  'batch',
  'providers.metered',
  'cloud.storage',
  'ads.none',
] as const satisfies readonly FeatureKey[];

/**
 * Plan catalogue. Prices come from the Stitch "Pricing & Subscription Plans"
 * screen and must be confirmed before launch. This file is the ONLY place that
 * decides which plan unlocks which feature.
 */
export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free Forever',
    eyebrow: 'Community Tier',
    tagline: 'Essential document tools for everyday reading and quick light edits.',
    annualMonthlyPrice: 0,
    monthlyPrice: 0,
    features: FREE_FEATURES,
    limits: {
      cloudFileMb: 50,
      batchFiles: 3,
      storageGb: 0,
      aiMonthlyTokens: 0,
      historyDays: 0,
      maxSessions: null,
      dailyEditExports: 3,
    },
    highlights: [
      'Edit PDF text and images: 3 downloads a day',
      'Merge, split, organize, rotate, crop and compress PDFs',
      'Core tools run in your browser — files stay on your device',
      'PDF to JPG/PNG, images to PDF, PDF to text and PDF to Word',
      'OCR and searchable PDFs in your browser',
      'Page numbers, watermarks and metadata cleanup',
      'No account required',
    ],
  },
  pro: {
    id: 'pro',
    name: 'PDF NOVA Pro',
    eyebrow: 'Individual & Pro',
    tagline: 'AI tools with a monthly allowance, larger server conversions and no ads.',
    // Prices of 2026-12-12 (services/billing/catalog.ts): $5.99 a month, $39 a year, 7-day pass $3.99, Lifetime $59.
    annualMonthlyPrice: 3.25,
    monthlyPrice: 5.99,
    features: PRO_FEATURES,
    limits: {
      // The server's in-memory upload cap (IN_MEMORY_UPLOAD_MB); larger files need a storage backend first.
      cloudFileMb: 100,
      batchFiles: 100,
      storageGb: 50,
      // Owner's decision (2026-10-19), also for Lifetime (= the Pro plan).
      aiMonthlyTokens: 2_000_000,
      historyDays: 90,
      maxSessions: null,
      dailyEditExports: null,
    },
    highlights: [
      'Everything in Free',
      'Unlimited Edit PDF downloads (Free: 3 a day)',
      'AI chat, summaries, study guides and PDF translation',
      '2 million AI tokens a month (about 1,500 pages of text)',
      'Office-to-PDF conversions up to 100 MB per file (Free: 50 MB)',
      'No ads',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    eyebrow: 'Teams & Legal',
    tagline: 'For heavy AI use; team administration and SSO are not available yet.',
    // Owner's price (2026-10-16): $19.99 per month per account, up to 4 devices.
    annualMonthlyPrice: null,
    monthlyPrice: 19.99,
    features: PRO_FEATURES,
    limits: {
      cloudFileMb: 100,
      batchFiles: 1000,
      storageGb: 5,
      aiMonthlyTokens: 10_000_000,
      historyDays: 365,
      // Owner's rule: at most four simultaneous sessions/devices per Enterprise user.
      maxSessions: 4,
      dailyEditExports: null,
    },
    highlights: ['Everything in Pro', '10 million AI tokens a month (about 7,500 pages of text)'],
  },
};

export const PLAN_ORDER: readonly PlanId[] = ['free', 'pro', 'enterprise'];

/** The plan id stored for an account, falling back to Free for anything unknown (never trust stored text). */
export function parsePlanId(value: unknown): PlanId {
  return PLAN_ORDER.find((id) => id === value) ?? 'free';
}
