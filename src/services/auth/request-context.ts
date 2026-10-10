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

export const authRequestState = new AsyncLocalStorage<AuthRequestState>();
