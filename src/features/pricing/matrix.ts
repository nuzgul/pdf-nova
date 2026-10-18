import { fmt } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages/en';
import { PLANS } from '@/lib/entitlements/plans';

type Cell = string | boolean;

export interface MatrixSection {
  title: string;
  rows: { feature: string; free: Cell; pro: Cell; enterprise: Cell }[];
}

/** Rough pages of text per AI token budget (≈ 1,300 tokens per page read and answered), rounded to 500. */
const aiPages = (tokens: number) => Math.round(tokens / 1300 / 500) * 500;

/**
 * Feature comparison for the pricing page (Stitch "Feature Comparison Matrix"), in the page's language.
 * Limits are read from the plan config so the table never drifts from what EntitlementService enforces;
 * only the surrounding words come from the messages. Lists only what works today.
 */
export function pricingMatrix(p: Messages['pricing'], locale: Locale): MatrixSection[] {
  const c = p.matrix.cells;
  const num = (n: number) => n.toLocaleString(locale);
  const mb = (n: number) => fmt(c.mbPerFile, { size: num(n) });
  const ai = (tokens: number) =>
    tokens > 0 ? fmt(c.aiTokens, { count: num(tokens / 1_000_000), pages: num(aiPages(tokens)) }) : false;
  const { free, pro, enterprise } = PLANS;
  const m = p.matrix;

  return [
    {
      title: m.processing.title,
      rows: [
        {
          feature: m.processing.inBrowser,
          free: c.unlimited,
          pro: c.unlimited,
          enterprise: c.unlimited,
        },
        {
          feature: m.processing.cloudFile,
          free: mb(free.limits.cloudFileMb),
          pro: mb(pro.limits.cloudFileMb),
          enterprise: mb(enterprise.limits.cloudFileMb),
        },
      ],
    },
    {
      title: m.security.title,
      rows: [
        { feature: m.security.localCore, free: true, pro: true, enterprise: true },
        { feature: m.security.password, free: true, pro: true, enterprise: true },
        {
          feature: m.security.redaction,
          free: c.inBrowser,
          pro: c.inBrowser,
          enterprise: c.inBrowser,
        },
      ],
    },
    {
      title: m.ai.title,
      rows: [
        {
          feature: m.ai.allowance,
          free: ai(free.limits.aiMonthlyTokens),
          pro: ai(pro.limits.aiMonthlyTokens),
          enterprise: ai(enterprise.limits.aiMonthlyTokens),
        },
        { feature: m.ai.askPdf, free: false, pro: true, enterprise: true },
        { feature: m.ai.translation, free: false, pro: true, enterprise: true },
        { feature: m.ai.askMultiple, free: false, pro: true, enterprise: true },
        { feature: m.ai.ocr, free: c.inBrowser, pro: c.inBrowser, enterprise: c.inBrowser },
        { feature: m.ai.pdfToWord, free: c.inBrowser, pro: c.inBrowser, enterprise: c.inBrowser },
      ],
    },
    {
      title: m.extras.title,
      rows: [
        { feature: m.extras.simpleSignatures, free: true, pro: true, enterprise: true },
        { feature: m.extras.noAds, free: false, pro: true, enterprise: true },
      ],
    },
  ];
}
