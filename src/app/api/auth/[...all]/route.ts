import { apiRoute } from '@/services/api/errors';
import { handleAuthRequest } from '@/services/auth/handler';

export const dynamic = 'force-dynamic';

/**
 * Better Auth: sign-in, sign-up, OAuth callbacks, sign-out, password and account changes.
 * Served at /api/auth (under the base path in production: /pdf-nova/api/auth). Policy lives in
 * src/services/auth; see docs/ACCOUNTS.md.
 */
export const GET = apiRoute('auth', handleAuthRequest);
export const POST = apiRoute('auth', handleAuthRequest);
