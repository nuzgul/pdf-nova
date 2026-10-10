import 'server-only';
import { EntitlementError } from '@/lib/entitlements/service';
import { PLANS } from '@/lib/entitlements/plans';

/**
 * Error contract shared by every /api route. Responses are JSON:
 *   { "error": { "code": "NOT_CONFIGURED", "message": "…" } }
 * Clients branch on `code`; `message` is safe to show to users.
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
  INTERNAL: 500,
};

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
    readonly details?: Record<string, string | number | boolean>,
    readonly headers?: Record<string, string>,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get status(): number {
    return STATUS[this.code];
  }
}

export const NO_STORE = { 'Cache-Control': 'no-store' } as const;

export function errorResponse(error: unknown, route: string): Response {
  let apiError: ApiError;
  if (error instanceof ApiError) {
    apiError = error;
  } else if (error instanceof EntitlementError) {
    apiError = new ApiError(
      'UPGRADE_REQUIRED',
      `This tool is part of the ${PLANS[error.requiredPlan].name} plan.`,
      { requiredPlan: error.requiredPlan },
    );
  } else {
    // Never log request bodies, file names or document text — only what failed where.
    console.error(`[api] ${route}: unexpected ${error instanceof Error ? error.name : typeof error}`);
    apiError = new ApiError('INTERNAL', 'Something went wrong. Please try again.');
  }
  return Response.json(
    { error: { code: apiError.code, message: apiError.message, ...(apiError.details ?? {}) } },
    { status: apiError.status, headers: { ...NO_STORE, ...apiError.headers } },
  );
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
 * fetch() to an upstream provider; network failures (DNS, refused, reset)
 * become a PROVIDER_ERROR instead of an unexplained 500. Aborts propagate.
 */
export async function providerFetch(label: string, url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    console.error(`[provider] ${label} unreachable`);
    throw new ApiError(
      'PROVIDER_ERROR',
      'The processing service is unavailable right now. Please try again later.',
    );
  }
}
