import { renderError, type ErrorKey, type ErrorParams } from './errors';
import en from './messages/en/workspaces/errors';

/** The English text of an error key (engine, server, tests; the fallback shown when a page has no translation). */
export function englishError(key: ErrorKey, params?: ErrorParams): string {
  return renderError(en, key, params, 'en') ?? key;
}

/** An error whose text comes from the errors namespace. Subclass it to add a code. */
export class MessageError extends Error {
  constructor(
    readonly key: ErrorKey,
    readonly params?: ErrorParams,
  ) {
    super(englishError(key, params));
  }
}
