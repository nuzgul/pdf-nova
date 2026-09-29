import 'server-only';
import type { ToolDefinition } from '@/features/tools/types';
import { AI_TOOLS } from '@/services/ai/types';
import { isCapabilityConfigured } from '@/services/capabilities';
import { canConvert, CONVERSION_TOOLS } from '@/services/conversion';

/**
 * Whether a tool can actually be used in this deployment.
 * - live tools: always.
 * - needs-backend tools: only when the provider that serves *this* tool is configured
 *   (e.g. PDF → Word needs CloudConvert; Gotenberg alone only does Office → PDF).
 * - planned tools: never.
 */
export function isToolAvailable(tool: ToolDefinition): boolean {
  if (tool.status === 'live') return true;
  if (tool.status !== 'needs-backend') return false;
  if (tool.slug in CONVERSION_TOOLS) return canConvert(tool.slug);
  if (tool.slug in AI_TOOLS) return isCapabilityConfigured('ai');
  return tool.backend ? isCapabilityConfigured(tool.backend) : false;
}

/**
 * Indexing policy: only tools that work are indexable and listed in the sitemap.
 * Unavailable tool pages still render (with an honest "not available yet" state
 * and internal links) but carry `noindex, follow` so they never rank as broken pages.
 * Configuring a provider and rebuilding flips them to indexable automatically.
 */
export function isToolIndexable(tool: ToolDefinition): boolean {
  return isToolAvailable(tool);
}
