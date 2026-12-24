import { isPlural } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/repair';

type Report = typeof en.report;
type ReportKey = keyof Report;

const escape = (text: string) => text.replace(/[.*+?^${}()[\]\\|]/g, '\\$&');

/** One pattern per English text of `en.report`; `{count}` matches the engine's number (1,234 or 1234). */
const PATTERNS = (Object.keys(en.report) as ReportKey[]).flatMap((key) => {
  const message = en.report[key];
  const texts = isPlural(message) ? [message.one ?? message.other, message.other] : [message];
  return texts.map((text) => ({
    key,
    pattern: new RegExp(`^${escape(text).replace('\\{count\\}', '([\\d,]+)')}$`),
  }));
});

/**
 * The repair engine (src/lib/pdf/repair.ts) reports problems and repairs as English sentences. This finds
 * which `en.report` entry a sentence is and returns the entry with the number the sentence carried.
 */
export function reportKey(text: string): { key: ReportKey; count?: number } | undefined {
  for (const { key, pattern } of PATTERNS) {
    const match = pattern.exec(text);
    if (match) return { key, count: match[1] ? Number(match[1].replace(/,/g, '')) : undefined };
  }
  return undefined;
}

/** `text` from the engine in the page language; unknown sentences stay as the engine wrote them. */
export function reportText(text: string, report: Report, locale: string): string {
  const found = reportKey(text);
  if (!found) return text;
  const message = report[found.key];
  return isPlural(message) ? plural(locale, message, found.count ?? 0) : message;
}
