import { fmt, isPlural, type Plural } from './format';
import { plural } from './intl';
import type en from './messages/en/workspaces/errors';

/**
 * Errors with a message key. The PDF engine, the range parser and the API throw/return a key from the
 * `errors` workspace namespace (src/i18n/messages/en/workspaces/errors.ts) plus parameters, with the English
 * text built by ./english-errors.ts; the page shows `errorText()` in its own language. This module holds no
 * dictionary, so pages that only translate errors do not ship the English one.
 */
type ErrorMessages = typeof en;
export type ErrorParams = Record<string, string | number>;
/** `section.name`, e.g. `pdf.encrypted`, `ranges.invalidPart`. */
export type ErrorKey = {
  [S in keyof ErrorMessages]: `${S & string}.${keyof ErrorMessages[S] & string}`;
}[keyof ErrorMessages];

/** The text of `key` in `messages` (a whole errors namespace or some of its sections), if it is there. */
export function renderError(
  messages: unknown,
  key: string,
  params: ErrorParams | undefined,
  locale: string,
): string | undefined {
  const [section, name] = key.split('.');
  const template = (messages as Record<string, Record<string, unknown> | undefined> | undefined)?.[section]?.[
    name
  ];
  if (isPlural(template)) return plural(locale, template as Plural, Number(params?.count ?? 0), params);
  return typeof template === 'string' ? fmt(template, params ?? {}) : undefined;
}

/**
 * The text to show for an error in the page language: its key translated when the page has it, else its own
 * (English) message. `messages`: `useWorkspaceMessages('errors', en)`, or `useScopedMessages('errors')` when
 * every error shown carries an English message (thrown errors, API bodies). `locale`: `useI18n().locale`.
 * Works for thrown errors (PdfOpError, PageRangeError, PdfTaskError), `{ key, params }` refs (linkError) and
 * API error bodies (`{ key, params, message }`).
 */
export function errorText(
  error: { key?: string; params?: ErrorParams; message?: string },
  messages: unknown,
  locale: string,
): string {
  return (error.key && renderError(messages, error.key, error.params, locale)) || error.message || '';
}
