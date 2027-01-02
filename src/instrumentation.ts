import type { Instrumentation } from 'next';

/**
 * Runs once when the Node.js server starts. Opens the account database and applies its schema right
 * away (idempotent), so a missing volume or a read-only file shows up in the start-up log instead of on
 * someone's first sign-in. Does nothing during `next build` or on the edge runtime, and never stops the
 * server from starting: the free tools do not need accounts.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  const { getAuth } = await import('@/services/auth/instance');
  await getAuth().catch(() => undefined); // already logged by getAuth
}

/**
 * Server errors Next.js caught while rendering a page or running a route (API routes log their own through
 * apiRoute): one line in the container log with the route, the error name and where it was thrown. The path
 * (query string dropped), message and headers are left out — they can carry personal data.
 */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { errorTrace } = await import('@/services/api/errors');
  console.error(
    `[server] ${request.method} ${context.routePath} (${context.routeType}): ${errorTrace(error)}`,
  );
};
