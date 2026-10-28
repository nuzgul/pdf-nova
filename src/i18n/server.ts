import 'server-only';
import { notFound } from 'next/navigation';
import { lang } from 'next/root-params';
import { applyStrings, applyToolText } from '@/services/content/model';
import { getVisible } from '@/services/content/read';
import { isLocale, type Locale } from './config';
import { getLocalizedTools as baseTools, getMessages, type LocalizedTools } from './dictionaries';
import type { Messages } from './messages/en';

export { getMessages, getWorkspaceMessages, getWorkspaceText, pageLocales } from './dictionaries';

/** The current page's locale (the `[lang]` root segment). Unknown values 404. */
export async function getLocale(): Promise<Locale> {
  const value = await lang();
  if (!isLocale(value)) notFound();
  return value;
}

/** `const { locale, m } = await getT()` in any Server Component under app/[lang]. */
export async function getT(): Promise<{ locale: Locale; m: Messages }> {
  const locale = await getLocale();
  return { locale, m: await getMessages(locale) };
}

/**
 * The localized registry with the published Content & SEO tool texts (H1, intro, how-to, FAQ) laid over it, or
 * the drafts in an admin preview. Use this in pages; `@/i18n/dictionaries` has the plain defaults.
 */
export async function getLocalizedTools(locale: Locale): Promise<LocalizedTools> {
  const [tools, texts] = await Promise.all([baseTools(locale), getVisible('tool', locale)]);
  if (texts.size === 0) return tools;
  const patch = <T extends { slug: string } | undefined>(tool: T): T =>
    (tool && texts.has(tool.slug) ? applyToolText(tool as never, texts.get(tool.slug)!.data) : tool) as T;
  const list = tools.list.map(patch);
  return {
    ...tools,
    list,
    get: (slug) => patch(tools.get(slug)),
    require: (slug) => patch(tools.require(slug)),
    inCategory: (id) => tools.inCategory(id).map(patch),
    related: (tool) => tools.related(tool).map(patch),
  };
}

/** getT() with the homepage text (`m.home`) overridden by the published Content & SEO entry (or a preview draft). */
export async function getHomeT(): Promise<{ locale: Locale; m: Messages }> {
  const { locale, m } = await getT();
  const home = (await getVisible('home', locale)).get('home')?.data;
  return home ? { locale, m: { ...m, home: applyStrings(m.home, home) } } : { locale, m };
}
