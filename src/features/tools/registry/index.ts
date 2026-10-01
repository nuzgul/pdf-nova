import { EntitlementService } from '@/lib/entitlements/service';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '../types';
import { aiTools } from './ai';
import { convertTools } from './convert';
import { createTools } from './create';
import { editTools } from './edit';
import { organizeTools } from './organize';
import { securityTools } from './security';
import { signTools } from './sign';

/** Category order and copy follow the Stitch "All Tools" directory. */
export const TOOL_CATEGORIES: readonly ToolCategory[] = [
  {
    id: 'edit',
    name: 'Edit & Markup',
    icon: 'draw',
    description: 'Edit text, annotate pages, and add page numbers, headers and footers.',
  },
  {
    id: 'organize',
    name: 'Organize & Pages',
    icon: 'content_copy',
    description: 'Reorder, split, merge, compress and restructure multi-page documents.',
  },
  {
    id: 'ai',
    name: 'AI & Document Intelligence',
    icon: 'psychology',
    description: 'Ask questions, summarize, translate, study and compare documents with cited answers.',
  },
  {
    id: 'convert',
    name: 'Convert & Export',
    icon: 'transform',
    description: 'Convert PDFs to and from Office formats, images and text, and recognise scanned text.',
  },
  {
    id: 'security',
    name: 'Security & Privacy',
    icon: 'encrypted',
    description: 'Protect, unlock, redact, watermark, repair and clean up documents before sharing.',
  },
  {
    id: 'sign-forms',
    name: 'Sign & Forms',
    icon: 'signature',
    description: 'Sign documents, fill in forms and build fillable PDF forms.',
  },
  {
    id: 'create',
    name: 'Templates & Create',
    icon: 'design_services',
    description: 'Create new PDFs from professionally designed templates.',
  },
];

export const TOOLS: readonly ToolDefinition[] = [
  ...editTools,
  ...organizeTools,
  ...aiTools,
  ...convertTools,
  ...securityTools,
  ...signTools,
  ...createTools,
];

const bySlug = new Map(TOOLS.map((t) => [t.slug, t]));

export function getTool(slug: string): ToolDefinition | undefined {
  return bySlug.get(slug);
}

export function requireTool(slug: string): ToolDefinition {
  const tool = bySlug.get(slug);
  if (!tool) throw new Error(`Unknown tool slug: ${slug}`);
  return tool;
}

export function getCategory(id: ToolCategoryId): ToolCategory {
  const category = TOOL_CATEGORIES.find((c) => c.id === id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function toolsInCategory(id: ToolCategoryId): ToolDefinition[] {
  return TOOLS.filter((t) => t.category === id);
}

export function relatedTools(tool: ToolDefinition): ToolDefinition[] {
  return tool.related.map((slug) => requireTool(slug));
}

/** Homepage "Featured Document Utilities" in Stitch order. */
export function featuredTools(): ToolDefinition[] {
  return TOOLS.filter((t) => t.featured !== undefined).sort((a, b) => a.featured! - b.featured!);
}

/** FREE / PRO badge, derived from the central plan config. */
export function toolTier(tool: ToolDefinition): 'free' | 'pro' {
  return EntitlementService.isFree(tool.feature) ? 'free' : 'pro';
}
