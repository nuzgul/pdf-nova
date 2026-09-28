import 'server-only';
import type { ToolDefinition } from '@/features/tools/types';
import { isCapabilityConfigured } from '@/services/capabilities';

/**
 * Whether a tool can actually be used in this deployment.
 * - live tools: always.
 * - needs-backend tools: only when their provider is configured.
 * - planned tools: never.
 */
export function isToolAvailable(tool: ToolDefinition): boolean {
  if (tool.status === 'live') return true;
  if (tool.status === 'needs-backend') return tool.backend ? isCapabilityConfigured(tool.backend) : false;
  return false;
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
