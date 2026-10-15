import type { FeatureKey } from './features';

export type PlanId = 'free' | 'pro' | 'enterprise';

export interface PlanLimits {
  /** Max size of a single file uploaded to the backend (cloud tools), in MB. */
  cloudFileMb: number;
  /** Max files in one batch job. */
  batchFiles: number;
  /** Cloud storage quota in GB (0 = no cloud storage). */
  storageGb: number;
  /** AI requests per day. null = unlimited (subject to fair use). */
  aiDailyRequests: number | null;
  /** Days of file/version history kept for signed-in users. */
  historyDays: number;
  /** Max simultaneously signed-in sessions/devices (enforced server-side when a session is created). null = unlimited. */
  maxSessions: number | null;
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
  'cloud.storage',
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
      aiDailyRequests: 0,
      historyDays: 0,
      maxSessions: null,
    },
    highlights: [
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
    tagline: 'Planned paid offer for AI, batch processing and cloud storage.',
    annualMonthlyPrice: 9,
    monthlyPrice: null,
    features: PRO_FEATURES,
    limits: {
      cloudFileMb: 2048,
      batchFiles: 100,
      storageGb: 50,
      aiDailyRequests: null,
      historyDays: 90,
      maxSessions: null,
    },
    highlights: [
      'Everything in Free',
      'AI chat, summaries and study guides require a provider and access; translation is planned',
      '2 GB cloud conversions planned (current server upload cap: 100 MB)',
      'Batch processing planned (up to 100 files per job)',
      '50 GB cloud storage with 90-day history planned',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    eyebrow: 'Teams & Legal',
    tagline: 'Planned team offer; administration and SSO are not available yet.',
    annualMonthlyPrice: 24,
    monthlyPrice: null,
    perSeat: true,
    minimumSeats: 5,
    features: PRO_FEATURES,
    limits: {
      cloudFileMb: 10240,
      batchFiles: 1000,
      storageGb: 1024,
      aiDailyRequests: null,
      historyDays: 365,
      // Owner's rule: at most four simultaneous sessions/devices per Enterprise user.
      maxSessions: 4,
    },
    highlights: [
      'Everything in Pro',
      'Centralized team administration planned',
      'SSO / SAML integration planned',
      'Audit logging planned',
      'Priority support planned',
    ],
  },
};

export const PLAN_ORDER: readonly PlanId[] = ['free', 'pro', 'enterprise'];

/** The plan id stored for an account, falling back to Free for anything unknown (never trust stored text). */
export function parsePlanId(value: unknown): PlanId {
  return PLAN_ORDER.find((id) => id === value) ?? 'free';
}
