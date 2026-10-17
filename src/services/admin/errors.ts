import 'server-only';
import { renderError, type ErrorParams } from '@/i18n/errors';
import en from '@/i18n/messages/en/workspaces/admin-errors';
import { ApiError, type ApiErrorCode } from '@/services/api/errors';

/**
 * Admin API errors with a message key (src/i18n/messages/en/workspaces/admin-errors.ts): the JSON carries the
 * English `message` plus `key: 'admin.<key>'` and `params`, and the admin dashboard shows it in its language
 * (AdminActions → errorText). Kept out of the shared errors namespace so tool pages never ship admin text.
 */
export type AdminErrorKey = keyof (typeof en)['admin'];

export const englishAdminError = (key: AdminErrorKey, params?: ErrorParams): string =>
  renderError(en, `admin.${key}`, params, 'en') ?? key;

export function adminError(code: ApiErrorCode, key: AdminErrorKey, params?: ErrorParams): ApiError {
  return new ApiError(code, { text: englishAdminError(key, params), key: `admin.${key}` }, params);
}

/** An error of an admin service (team, settings, content) that the route turns into a 400 with its key. */
export class AdminMessageError extends Error {
  constructor(
    readonly key: AdminErrorKey,
    readonly params?: ErrorParams,
  ) {
    super(englishAdminError(key, params));
  }
}
