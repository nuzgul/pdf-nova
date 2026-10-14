import 'server-only';
import { getCategory, TOOL_CATEGORIES, TOOLS } from '@/features/tools/registry';
import type { ToolCategory, ToolCategoryId, ToolDefinition } from '@/features/tools/types';
import { LOCALE_READY, LOCALES, type Locale } from './config';
import { mergeMessages, type DeepPartial } from './format';
import en, { type Messages } from './messages/en';
import { isToolTranslated, localizeCategory, localizeTool, type ToolDictionary } from './tools';

/**
 * Server-side dictionaries, loaded per locale on first use and merged over English once. Usable anywhere on
 * the server (pages, sitemap, route handlers). Pages normally call `getT()` from ./server instead.
 * Nothing here reaches the browser unless a component passes a string down as a prop.
 */

type Loader<T> = () => Promise<{ default: T }>;

const MESSAGES: Record<Locale, Loader<DeepPartial<Messages>>> = {
  en: async () => ({ default: en }),
  fr: () => import('./messages/fr'),
  es: () => import('./messages/es'),
  de: () => import('./messages/de'),
  it: () => import('./messages/it'),
  ar: () => import('./messages/ar'),
};

const EMPTY_TOOLS: ToolDictionary = { categories: {}, tools: {} };

/** English tool text comes from the registry itself; en/tools/* is a generated copy for translators. */
const TOOL_TEXTS: Record<Locale, Loader<ToolDictionary>> = {
  en: async () => ({ default: EMPTY_TOOLS }),
  fr: () => import('./messages/fr/tools'),
  es: () => import('./messages/es/tools'),
  de: () => import('./messages/de/tools'),
  it: () => import('./messages/it/tools'),
  ar: () => import('./messages/ar/tools'),
};

/** A locale's own dictionary, before the English fallback is applied (for the i18n check). */
export function rawMessages(locale: Locale): Promise<DeepPartial<Messages>> {
  return MESSAGES[locale]().then((mod) => mod.default);
}

const messageCache = new Map<Locale, Promise<Messages>>();

export function getMessages(locale: Locale): Promise<Messages> {
  let messages = messageCache.get(locale);
  if (!messages) {
    messages = MESSAGES[locale]().then((mod) => mergeMessages(en, mod.default));
    messageCache.set(locale, messages);
  }
  return messages;
}

export function getToolDictionary(locale: Locale): Promise<ToolDictionary> {
  return TOOL_TEXTS[locale]().then((mod) => mod.default);
}

export interface LocalizedTools {
  locale: Locale;
  list: ToolDefinition[];
  categories: ToolCategory[];
  get(slug: string): ToolDefinition | undefined;
  require(slug: string): ToolDefinition;
  category(id: ToolCategoryId): ToolCategory;
  inCategory(id: ToolCategoryId): ToolDefinition[];
  related(tool: ToolDefinition): ToolDefinition[];
  /** Whether this tool's landing page is translated in this locale (always true for English). */
  translated(slug: string): boolean;
}

const toolsCache = new Map<Locale, Promise<LocalizedTools>>();

/** The registry with names, summaries and SEO copy in `locale` (English where a translation is missing). */
export function getLocalizedTools(locale: Locale): Promise<LocalizedTools> {
  let cached = toolsCache.get(locale);
  if (!cached) {
    cached = getToolDictionary(locale).then((dict) => {
      const list = TOOLS.map((t) => localizeTool(t, dict.tools[t.slug]));
      const bySlug = new Map(list.map((t) => [t.slug, t]));
      const categories = TOOL_CATEGORIES.map((c) => localizeCategory(c, dict.categories[c.id]));
      const require = (slug: string) => {
        const tool = bySlug.get(slug);
        if (!tool) throw new Error(`Unknown tool slug: ${slug}`);
        return tool;
      };
      return {
        locale,
        list,
        categories,
        get: (slug) => bySlug.get(slug),
        require,
        category: (id) => categories.find((c) => c.id === id) ?? getCategory(id),
        inCategory: (id) => list.filter((t) => t.category === id),
        related: (tool) => tool.related.map(require),
        translated: (slug) => locale === 'en' || isToolTranslated(dict.tools[slug]),
      };
    });
    toolsCache.set(locale, cached);
  }
  return cached;
}

/**
 * Locales in which a page is published (hreflang targets, sitemap entries, indexable): ready locales,
 * and for a tool page only those where the tool's landing text is translated.
 */
export async function pageLocales(toolSlug?: string): Promise<Locale[]> {
  const ready = LOCALES.filter((l) => LOCALE_READY[l]);
  if (!toolSlug) return ready;
  const checks = await Promise.all(ready.map(async (l) => (await getLocalizedTools(l)).translated(toolSlug)));
  return ready.filter((_, i) => checks[i]);
}
