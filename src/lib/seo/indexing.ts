import 'server-only';
import { siteConfig } from '@/config/site';
import type { ToolDefinition } from '@/features/tools/types';
import { EntitlementService } from '@/lib/entitlements/service';
import { getAnonymousSubject } from '@/services/api/subject';
import { isCapabilityConfigured } from '@/services/capabilities';
import { getAuthStatus } from '@/services/auth/instance';
import { canConvert, CONVERSION_TOOLS } from '@/services/conversion';

/** Also used for optional cloud engines on otherwise local tool pages. */
export function isConversionAvailable(tool: ToolDefinition): boolean {
  const conversion = CONVERSION_TOOLS[tool.slug];
  return Boolean(
    conversion &&
    EntitlementService.can(getAnonymousSubject(), conversion.feature ?? tool.feature) &&
    // A visitor plan without billed providers only counts the self-hosted converters.
    canConvert(tool.slug, EntitlementService.can(getAnonymousSubject(), 'providers.metered')),
  );
}

/**
 * Whether a tool can actually be used in this deployment.
 * - live tools: always.
 * - needs-backend tools: only when the visitor plan permits them and their provider is configured
 *   (e.g. PDF → PDF/A needs Gotenberg; Office → PDF needs Gotenberg, LibreOffice or CloudConvert).
 * - AI tools: whenever the AI provider is configured and the visitor plan or a signed-in account can unlock
 *   them (owner, 2026-10-16: AI stays Pro-only; the page shows the tool and asks for a Pro account).
 * - planned tools: never.
 */
export function isToolAvailable(tool: ToolDefinition): boolean {
  if (tool.status === 'live') return true;
  if (tool.status !== 'needs-backend') return false;
  if (tool.slug in CONVERSION_TOOLS) return isConversionAvailable(tool);
  if (tool.backend === 'ai')
    return (
      isCapabilityConfigured('ai') &&
      (EntitlementService.can(getAnonymousSubject(), tool.feature) || getAuthStatus().configured)
    );
  if (!EntitlementService.can(getAnonymousSubject(), tool.feature)) return false;
  return tool.backend ? isCapabilityConfigured(tool.backend) : false;
}

/**
 * Indexing policy: only tools that work are indexable and listed in the sitemap.
 * Unavailable tool pages still render (with an honest "not available yet" state
 * and internal links) but carry `noindex, follow` so they never rank as broken pages.
 * Public indexing additionally requires a public canonical origin and no preview opt-out.
 * Configuring a provider and an eligible visitor plan takes effect after rebuilding.
 */
export function isToolIndexable(tool: ToolDefinition): boolean {
  return siteConfig.allowIndexing && isToolAvailable(tool);
}
