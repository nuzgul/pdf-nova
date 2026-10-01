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
        feature: 'Cloud file size (provider required; current cap 100 MB)',
        free: mb(PLANS.free.limits.cloudFileMb),
        pro: `${mb(PLANS.pro.limits.cloudFileMb)} planned`,
        enterprise: `${mb(PLANS.enterprise.limits.cloudFileMb)} planned`,
      },
      {
        feature: 'Batch processing (not available yet)',
        free: 'Not available',
        pro: `${PLANS.pro.limits.batchFiles} files per job planned`,
        enterprise: `${PLANS.enterprise.limits.batchFiles.toLocaleString('en-US')} files per job planned`,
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
      { feature: 'SSO / SAML', free: false, pro: false, enterprise: 'Planned' },
    ],
  },
  {
    title: 'AI & OCR',
    rows: [
      {
        feature: 'Ask PDF, summaries & study guides',
        free: false,
        pro: 'Provider + access required',
        enterprise: 'Provider + access required',
      },
      { feature: 'Translation', free: false, pro: 'Planned', enterprise: 'Planned' },
      {
        feature: 'Ask across multiple PDFs',
        free: false,
        pro: 'Provider + access required',
        enterprise: 'Provider + access required',
      },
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
        pro: `${gb(PLANS.pro.limits.storageGb)} planned`,
        enterprise: `${gb(PLANS.enterprise.limits.storageGb)} planned`,
      },
      { feature: 'Simple e-signatures', free: true, pro: true, enterprise: true },
      {
        feature: 'Certificate-based digital signatures',
        free: false,
        pro: 'Not implemented',
        enterprise: 'Not implemented',
      },
      {
        feature: 'Version history',
        free: false,
        pro: `${PLANS.pro.limits.historyDays} days planned`,
        enterprise: `${PLANS.enterprise.limits.historyDays} days planned`,
      },
    ],
  },
];

export const PRICING_FAQS = [
  {
    q: 'Can I use PDF NOVA without paying?',
    a: 'Yes. Core tools such as Merge, Split, Compress, Organize and PDF to JPG are free, need no account and add no watermark.',
  },
  {
    q: 'Does PDF NOVA store or inspect my documents?',
    a: 'Local processing does not upload your file. Cloud tools send files or extracted text to the configured provider to produce your result. PDF NOVA does not keep a document history; external providers have their own retention terms.',
  },
  {
    q: 'What does Pro add?',
    a: 'Pro is a planned paid offer. AI and some conversion tools have integrations that require a configured provider and access. Translation, batch processing, cloud storage and version history are not available yet. Browser OCR and PDF to Word are already free.',
  },
  {
    q: 'Can I subscribe to Pro now?',
    a: 'Paid subscriptions are not open yet. Prices and paid features shown here are a preview. Purchase, cancellation and refund terms will be provided when billing launches.',
  },
];
