import { EntitlementService } from '@/lib/entitlements/service';
import { apiRoute, ApiError, NO_STORE } from '@/services/api/errors';
import { assertRateLimit } from '@/services/api/rate-limit';
import { resolveSubject } from '@/services/api/subject';
import {
  checkSignature,
  getSignature,
  MAX_SIGNATURE_BYTES,
  putSignature,
  removeSignature,
} from '@/services/account/signature';
import { getAppDatabase } from '@/services/auth/instance';
import { readJsonBody } from '@/services/auth/handler';
import { readSession } from '@/services/auth/session';
import { assertSameOrigin } from '@/services/auth/sessions';

export const dynamic = 'force-dynamic';

/** JSON body cap: 200 KB of PNG as base64 (+ 1/3) plus the envelope. */
const MAX_BODY_BYTES = 300 * 1024;

async function signedIn(request: Request) {
  assertRateLimit(request, 'auth');
  const session = await readSession(request.headers);
  const db = await getAppDatabase();
  if (!session || !db) throw new ApiError('UNAUTHORIZED', { text: 'Sign in to use your saved signature.' });
  return { userId: session.user.id, db };
}

/** GET /api/account/signature → the saved signature as image/png (404 when none). Width and height in headers. */
export const GET = apiRoute('account/signature', async (request) => {
  const { userId, db } = await signedIn(request);
  const sig = getSignature(db, userId);
  if (!sig) throw new ApiError('NOT_FOUND', { text: 'No saved signature.' });
  return new Response(Buffer.from(sig.png), {
    headers: {
      ...NO_STORE,
      'Content-Type': 'image/png',
      'X-Content-Type-Options': 'nosniff',
      'X-Signature-Width': String(sig.width),
      'X-Signature-Height': String(sig.height),
    },
  });
});

/**
 * PUT /api/account/signature { png: base64, width, height } — saves (replaces) the signature. Pro and up
 * (`invoice.signature-cloud`, checked here on every request); PNG only, at most 200 KB.
 */
export const PUT = apiRoute('account/signature', async (request) => {
  assertSameOrigin(request);
  const { userId, db } = await signedIn(request);
  EntitlementService.assert(await resolveSubject(request), 'invoice.signature-cloud');
  const body = (await readJsonBody(request, MAX_BODY_BYTES)) as {
    png?: unknown;
    width?: unknown;
    height?: unknown;
  } | null;
  const bad = () => new ApiError('BAD_REQUEST', { text: 'The signature must be a PNG image under 200 KB.' });
  if (
    !body ||
    typeof body.png !== 'string' ||
    body.png.length > Math.ceil((MAX_SIGNATURE_BYTES * 4) / 3) + 8 ||
    !/^[A-Za-z0-9+/]+={0,2}$/.test(body.png)
  )
    throw bad();
  const png = new Uint8Array(Buffer.from(body.png, 'base64'));
  const width = Number(body.width),
    height = Number(body.height);
  if (checkSignature(png, width, height) !== 'ok') throw bad();
  putSignature(db, userId, { png, width, height });
  return Response.json({ ok: true }, { headers: NO_STORE });
});

/** DELETE /api/account/signature — removes the saved signature (always allowed, whatever the plan). */
export const DELETE = apiRoute('account/signature', async (request) => {
  assertSameOrigin(request);
  const { userId, db } = await signedIn(request);
  removeSignature(db, userId);
  return Response.json({ ok: true }, { headers: NO_STORE });
});
