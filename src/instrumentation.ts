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
