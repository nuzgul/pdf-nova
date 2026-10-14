import { fmt } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages/en';
import { PLANS } from '@/lib/entitlements/plans';

type Cell = string | boolean;

export interface MatrixSection {
  title: string;
  rows: { feature: string; free: Cell; pro: Cell; enterprise: Cell }[];
}

/**
 * Feature comparison for the pricing page (Stitch "Feature Comparison Matrix"), in the page's language.
 * Limits are read from the plan config so the table never drifts from what EntitlementService enforces;
 * only the surrounding words come from the messages.
 */
export function pricingMatrix(p: Messages['pricing'], locale: Locale): MatrixSection[] {
  const c = p.matrix.cells;
  const num = (n: number) => n.toLocaleString(locale);
  const gb = (n: number) => (n >= 1024 ? fmt(c.tb, { size: num(n / 1024) }) : fmt(c.gb, { size: num(n) }));
  const mb = (n: number) =>
    n >= 1024 ? fmt(c.gbPerFile, { size: num(n / 1024) }) : fmt(c.mbPerFile, { size: num(n) });
  const planned = (value: string) => fmt(c.withPlanned, { value });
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
          pro: planned(mb(pro.limits.cloudFileMb)),
          enterprise: planned(mb(enterprise.limits.cloudFileMb)),
        },
        {
          feature: m.processing.batch,
          free: c.notAvailable,
          pro: fmt(c.filesPerJobPlanned, { count: num(pro.limits.batchFiles) }),
          enterprise: fmt(c.filesPerJobPlanned, { count: num(enterprise.limits.batchFiles) }),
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
        { feature: m.security.sso, free: false, pro: false, enterprise: c.planned },
      ],
    },
    {
      title: m.ai.title,
      rows: [
        {
          feature: m.ai.askPdf,
          free: false,
          pro: c.providerAccess,
          enterprise: c.providerAccess,
        },
        { feature: m.ai.translation, free: false, pro: c.planned, enterprise: c.planned },
        {
          feature: m.ai.askMultiple,
          free: false,
          pro: c.providerAccess,
          enterprise: c.providerAccess,
        },
        { feature: m.ai.ocr, free: c.inBrowser, pro: c.inBrowser, enterprise: c.inBrowser },
        { feature: m.ai.pdfToWord, free: c.inBrowser, pro: c.inBrowser, enterprise: c.inBrowser },
      ],
    },
    {
      title: m.storage.title,
      rows: [
        {
          feature: m.storage.cloudStorage,
          free: false,
          pro: planned(gb(pro.limits.storageGb)),
          enterprise: planned(gb(enterprise.limits.storageGb)),
        },
        { feature: m.storage.simpleSignatures, free: true, pro: true, enterprise: true },
        {
          feature: m.storage.certificateSignatures,
          free: false,
          pro: c.notImplemented,
          enterprise: c.notImplemented,
        },
        {
          feature: m.storage.history,
          free: false,
          pro: fmt(c.daysPlanned, { count: num(pro.limits.historyDays) }),
          enterprise: fmt(c.daysPlanned, { count: num(enterprise.limits.historyDays) }),
        },
      ],
    },
  ];
}
