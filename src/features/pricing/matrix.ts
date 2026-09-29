import { PLANS } from '@/lib/entitlements/plans';

type Cell = string | boolean;

export interface MatrixSection {
  title: string;
  rows: { feature: string; free: Cell; pro: Cell; enterprise: Cell }[];
}

const gb = (n: number) => (n >= 1024 ? `${n / 1024} TB` : `${n} GB`);
const mb = (n: number) => (n >= 1024 ? `${n / 1024} GB per file` : `${n} MB per file`);

/**
 * Feature comparison for the pricing page (Stitch "Feature Comparison Matrix").
 * Limits are read from the plan config so the table never drifts from what
 * EntitlementService enforces.
 */
export const PRICING_MATRIX: MatrixSection[] = [
  {
    title: 'Processing',
    rows: [
      {
        feature: 'In-browser tools (merge, split, compress…)',
        free: 'Unlimited',
        pro: 'Unlimited',
        enterprise: 'Unlimited',
      },
      {
        feature: 'Cloud processing file size',
        free: mb(PLANS.free.limits.cloudFileMb),
        pro: mb(PLANS.pro.limits.cloudFileMb),
        enterprise: mb(PLANS.enterprise.limits.cloudFileMb),
      },
      {
        feature: 'Batch processing',
        free: `Up to ${PLANS.free.limits.batchFiles} files`,
        pro: `${PLANS.pro.limits.batchFiles} files per job`,
        enterprise: `${PLANS.enterprise.limits.batchFiles.toLocaleString('en-US')} files per job`,
      },
    ],
  },
  {
    title: 'Security & privacy',
    rows: [
      { feature: 'Local processing for core tools', free: true, pro: true, enterprise: true },
      { feature: 'Password protection', free: true, pro: true, enterprise: true },
      {
        feature: 'Permanent redaction',
        free: 'In your browser',
        pro: 'In your browser',
        enterprise: 'In your browser',
      },
      { feature: 'SSO / SAML', free: false, pro: false, enterprise: true },
    ],
  },
  {
    title: 'AI & OCR',
    rows: [
      { feature: 'Ask PDF, summaries & translation', free: false, pro: true, enterprise: true },
      { feature: 'Ask across multiple PDFs', free: false, pro: true, enterprise: true },
      {
        feature: 'OCR & searchable PDFs',
        free: 'In your browser',
        pro: 'In your browser',
        enterprise: 'In your browser',
      },
      {
        feature: 'PDF to Word',
        free: 'In your browser',
        pro: 'In your browser',
        enterprise: 'In your browser',
      },
    ],
  },
  {
    title: 'Storage & signatures',
    rows: [
      {
        feature: 'Cloud storage',
        free: false,
        pro: gb(PLANS.pro.limits.storageGb),
        enterprise: `${gb(PLANS.enterprise.limits.storageGb)} per seat`,
      },
      { feature: 'Simple e-signatures', free: true, pro: true, enterprise: true },
      { feature: 'Certificate-based digital signatures', free: false, pro: true, enterprise: true },
      {
        feature: 'Version history',
        free: false,
        pro: `${PLANS.pro.limits.historyDays} days`,
        enterprise: `${PLANS.enterprise.limits.historyDays} days`,
      },
    ],
  },
];

export const PRICING_FAQS = [
  {
    q: 'Can I use PDF NOW without paying?',
    a: 'Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.',
  },
  {
    q: 'Does PDF NOW store or inspect my documents?',
    a: 'Tools marked “Runs in your browser” never upload your file. Tools that need a server process your file only to produce the result and delete it automatically afterwards.',
  },
  {
    q: 'What does Pro add?',
    a: 'Pro adds AI features with page citations (Ask PDF, summaries, translation, study guides), larger cloud conversions, batch processing and cloud storage with version history.',
  },
  {
    q: 'Can I cancel Pro at any time?',
    a: 'Yes. You will be able to cancel from your account settings at any time and keep Pro features until the end of the paid period.',
  },
];
