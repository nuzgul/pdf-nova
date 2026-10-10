import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';

/**
 * Per-request scratch space shared between the auth route and the session-limit hook, which runs
 * deep inside Better Auth where the route's Response is out of reach.
 */
export interface AuthRequestState {
  /** Set by the session hook when it refused a sign-in because the plan's session limit was reached. */
  limitedUserId?: string;
}

// Next.js can load this module once for the start-up code (which creates the Better Auth instance and
// its hooks) and again for the route handler. Both must see the same storage, so it lives on globalThis.
const globalState = globalThis as typeof globalThis & {
  __pdfNovaAuthRequestState?: AsyncLocalStorage<AuthRequestState>;
};

export const authRequestState = (globalState.__pdfNovaAuthRequestState ??=
  new AsyncLocalStorage<AuthRequestState>());
