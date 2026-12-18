import type { ToolCategory, ToolCategoryId, ToolDefinition } from '@/features/tools/types';
import { mergeMessages, type DeepPartial } from './format';

/**
 * Translatable text of one tool. The registry (src/features/tools/registry) is the English source;
 * translations live in src/i18n/messages/<locale>/tools/<category>.ts, keyed by slug, in this shape.
 * Arrays follow the registry order (benefits/FAQs include the shared blocks from registry/shared.ts).
 */
export interface ToolText {
  name: string;
  summary: string;
  cta: string;
  seo: { title: string; description: string; h1: string; intro: string };
  howTo: string[];
  benefits: { title: string; body: string }[];
  faqs: { q: string; a: string }[];
}

export interface CategoryText {
  name: string;
  description: string;
}

/** What a locale's tools/index.ts exports. */
export interface ToolDictionary {
  categories: Partial<Record<ToolCategoryId, DeepPartial<CategoryText>>>;
  tools: Record<string, DeepPartial<ToolText>>;
}

/** The English text of a tool, read from the registry. */
export function toolText(tool: ToolDefinition): ToolText {
  return {
    name: tool.name,
    summary: tool.summary,
    cta: tool.cta,
    seo: { ...tool.seo },
    howTo: [...tool.howTo],
    benefits: tool.benefits.map(({ title, body }) => ({ title, body })),
    faqs: tool.faqs.map(({ q, a }) => ({ q, a })),
  };
}

/** A registry entry with its text replaced by a translation (field by field; gaps stay English). */
export function localizeTool(tool: ToolDefinition, text: DeepPartial<ToolText> | undefined): ToolDefinition {
  if (!text) return tool;
  const t = mergeMessages(toolText(tool), text);
  return {
    ...tool,
    name: t.name,
    summary: t.summary,
    cta: t.cta,
    seo: t.seo,
    howTo: t.howTo,
    benefits: tool.benefits.map((b, i) => ({ ...b, ...t.benefits[i] })),
    faqs: t.faqs,
  };
}

export function localizeCategory(
  category: ToolCategory,
  text: DeepPartial<CategoryText> | undefined,
): ToolCategory {
  return text
    ? { ...category, ...mergeMessages({ name: category.name, description: category.description }, text) }
    : category;
}

/**
 * A tool page counts as translated (indexable and listed in hreflang/sitemap for that locale) when its
 * landing-page text is: name, title, description, H1 and intro. Anything less would show English
 * content under a non-English URL.
 */
export function isToolTranslated(text: DeepPartial<ToolText> | undefined): boolean {
  return Boolean(
    text?.name?.trim() &&
    text.seo?.title?.trim() &&
    text.seo.description?.trim() &&
    text.seo.h1?.trim() &&
    text.seo.intro?.trim(),
  );
}
