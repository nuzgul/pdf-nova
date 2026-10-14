import 'server-only';
import { notFound } from 'next/navigation';
import { lang } from 'next/root-params';
import { isLocale, type Locale } from './config';
import { getMessages } from './dictionaries';
import type { Messages } from './messages/en';

export {
  getLocalizedTools,
  getMessages,
  getToolDictionary,
  pageLocales,
  type LocalizedTools,
} from './dictionaries';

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
