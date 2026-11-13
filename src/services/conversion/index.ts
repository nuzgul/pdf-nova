import 'server-only';
import { getServerEnv } from '@/lib/env';
import type { FeatureKey } from '@/lib/entitlements/features';
import type { UploadKind } from '@/services/api/upload';
import { cloudConvertProvider } from './cloudconvert';
import { gotenbergProvider } from './gotenberg';
import { libreOfficeProvider } from './libreoffice';
import { resolveSoffice } from './soffice';
import type { ConversionProvider, ConversionTarget } from './types';

export type { ConversionTarget } from './types';

/**
 * Conversion tools and what they produce. The single map the API route and docs rely on.
 * `feature` overrides the tool's entitlement for the server path (PDF → Word runs free in
 * the browser; its high-fidelity server conversion is a Pro feature — likewise Excel and PowerPoint).
 */
export const CONVERSION_TOOLS: Record<
  string,
  { target: ConversionTarget; inputs: readonly UploadKind[]; feature?: FeatureKey }
> = {
  'pdf-to-word': { target: 'docx', inputs: ['pdf'], feature: 'convert.from-pdf' },
  'pdf-to-excel': { target: 'xlsx', inputs: ['pdf'], feature: 'convert.from-pdf' },
  'pdf-to-powerpoint': { target: 'pptx', inputs: ['pdf'], feature: 'convert.from-pdf' },
  'pdf-to-pdfa': { target: 'pdfa', inputs: ['pdf'] },
  'word-to-pdf': { target: 'pdf', inputs: ['word'] },
  'excel-to-pdf': { target: 'pdf', inputs: ['excel'] },
  'powerpoint-to-pdf': { target: 'pdf', inputs: ['powerpoint'] },
  'html-to-pdf': { target: 'pdf', inputs: ['html'] },
};

/** Configured providers, in order of preference (self-hosted first). */
function providers(): ConversionProvider[] {
  const env = getServerEnv();
  const list: ConversionProvider[] = [];
  if (env.GOTENBERG_URL) list.push(gotenbergProvider(env.GOTENBERG_URL));
  const soffice = resolveSoffice(env.LIBREOFFICE_PATH);
  if (soffice) list.push(libreOfficeProvider(soffice));
  if (env.CLOUDCONVERT_API_KEY) list.push(cloudConvertProvider(env.CLOUDCONVERT_API_KEY));
  return list;
}

/** Providers that bill per conversion. The self-hosted ones cost nothing per use. */
const METERED: ReadonlySet<ConversionProvider['id']> = new Set(['cloudconvert']);

/**
 * `metered` = the requester may use a provider billed per use (EntitlementService 'providers.metered', paid plans
 * only). Without it only the self-hosted converters are considered, so a Free request can never create a bill.
 */
export function conversionProviderFor(
  kind: UploadKind,
  target: ConversionTarget,
  metered: boolean,
): ConversionProvider | null {
  return providers().find((p) => (metered || !METERED.has(p.id)) && p.supports(kind, target)) ?? null;
}

/** Whether a conversion tool can run with the providers configured in this deployment (see `metered` above). */
export function canConvert(slug: string, metered: boolean): boolean {
  const tool = CONVERSION_TOOLS[slug];
  return Boolean(tool && tool.inputs.some((kind) => conversionProviderFor(kind, tool.target, metered)));
}
