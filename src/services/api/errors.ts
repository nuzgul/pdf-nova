import 'server-only';
import { englishError } from '@/i18n/english-errors';
import type { ErrorKey, ErrorParams } from '@/i18n/errors';
import { EntitlementError } from '@/lib/entitlements/service';
import { PLANS } from '@/lib/entitlements/plans';

/**
 * Error contract shared by every /api route. Responses are JSON:
 *   { "error": { "code": "NOT_CONFIGURED", "message": "…", "key": "api.toolUnavailable", "params": { … } } }
 * Clients branch on `code`; `message` (English) is safe to show to users; `key` + `params` name the message in
 * the errors namespace (src/i18n/messages/en/workspaces/errors.ts) so the page can show it in its language
 * (`errorText()` in src/i18n/errors.ts).
 */
export type ApiErrorCode =
  | 'NOT_CONFIGURED'
  | 'UPGRADE_REQUIRED'
  | 'BAD_REQUEST'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'RATE_LIMITED'
  | 'PROVIDER_REFUSED'
  | 'PROVIDER_ERROR'
  | 'SERVER_BUSY'
  | 'INTERNAL';

const STATUS: Record<ApiErrorCode, number> = {
  NOT_CONFIGURED: 503,
  UPGRADE_REQUIRED: 402,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  PAYLOAD_TOO_LARGE: 413,
  UNSUPPORTED_MEDIA_TYPE: 415,
  RATE_LIMITED: 429,
  PROVIDER_REFUSED: 422,
  PROVIDER_ERROR: 502,
  SERVER_BUSY: 503,
  INTERNAL: 500,
};

export class ApiError extends Error {
  /**
   * Message key in the errors namespace (or `admin.*` in the admin-errors namespace, see
   * src/services/admin/errors.ts); absent for `{ text }` messages passed through from another service.
   */
  readonly key?: string;

  constructor(
    readonly code: ApiErrorCode,
    /**
     * A message key (`api.*`), or `{ text }`: already user-facing English from another service, shown as is
     * (`{ text, key }`: English built elsewhere for a key of another namespace).
     */
    message: ErrorKey | { text: string; key?: string },
    /** Values for the message's {placeholders}. */
    readonly params?: ErrorParams,
    /** Extra machine-readable fields of the JSON error (e.g. `retryAfter`). */
    readonly details?: Record<string, string | number | boolean>,
    readonly headers?: Record<string, string>,
  ) {
    super(typeof message === 'string' ? englishError(message, params) : message.text);
    this.key = typeof message === 'string' ? message : message.key;
    this.name = 'ApiError';
  }

  get status(): number {
    return STATUS[this.code];
  }
}

export const NO_STORE = { 'Cache-Control': 'no-store' } as const;

function errorResponse(error: unknown, route: string): Response {
  let apiError: ApiError;
  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof EntitlementError) {
    apiError = new ApiError(
      'UPGRADE_REQUIRED',
      'api.upgradeRequired',
      { plan: PLANS[error.requiredPlan].name },
      { requiredPlan: error.requiredPlan },
    );
  } else {
    // Never log request bodies, file names or document text — only what failed where.
    console.error(`[api] ${route}: unexpected ${errorTrace(error)}`);
    apiError = new ApiError('INTERNAL', 'api.internal');
  }
  return Response.json(
    {
      error: {
        code: apiError.code,
        message: apiError.message,
        ...(apiError.key ? { key: apiError.key, params: apiError.params ?? {} } : {}),
        ...(apiError.details ?? {}),
      },
    },
    { status: apiError.status, headers: { ...NO_STORE, ...apiError.headers } },
  );
}

/**
 * An error's name and where it was thrown (the first stack frames), without its message: messages can quote
 * user input or file names, which must never reach the logs.
 */
export function errorTrace(error: unknown): string {
  if (!(error instanceof Error)) return typeof error;
  const frames = (error.stack ?? '')
    .split('\n')
    .filter((line) => line.trimStart().startsWith('at '))
    .slice(0, 4)
    .map((line) => line.trim());
  return [error.name, ...frames].join(' | ');
}

/** Wraps a route handler so every failure becomes a typed JSON error. */
export function apiRoute<Args extends unknown[]>(
  route: string,
  handler: (request: Request, ...args: Args) => Promise<Response>,
): (request: Request, ...args: Args) => Promise<Response> {
  return async (request, ...args) => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      return errorResponse(error, route);
    }
  };
}

/**
 * fetch() to an upstream provider; network failures (DNS, refused, reset) become a PROVIDER_ERROR instead of an
 * unexplained 500, and a provider that does not answer within PROVIDER_TIMEOUT_MS one with `timeoutKey`.
 * Aborts propagate. The timeout also covers reading the response body, so a stalled provider cannot hold a
 * capacity slot: a body read then rejects with a TimeoutError (see providerTimedOut).
 */
const PROVIDER_TIMEOUT_MS = 115_000; // just under Apache's 120 s proxy timeout
export async function providerFetch(
  label: string,
  url: string,
  init: RequestInit,
  timeoutKey: ErrorKey = 'api.serviceUnavailable',
): Promise<Response> {
  const timeout = AbortSignal.timeout(PROVIDER_TIMEOUT_MS);
  try {
    return await fetch(url, {
      ...init,
      signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    if (providerTimedOut(error)) {
      console.error(`[provider] ${label} timed out`);
      throw new ApiError('PROVIDER_ERROR', timeoutKey);
    }
    console.error(`[provider] ${label} unreachable`);
    throw new ApiError('PROVIDER_ERROR', 'api.serviceUnavailable');
  }
}

/** The PROVIDER_TIMEOUT_MS deadline of providerFetch passed (while connecting, or later while reading the body). */
export const providerTimedOut = (error: unknown): boolean =>
  error instanceof DOMException && error.name === 'TimeoutError';
