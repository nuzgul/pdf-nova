import { blockEmail, normalizeEmail, unblockEmail } from '@/services/admin/blocklist';
import { adminError } from '@/services/admin/errors';
import { adminRoute, audit, badRequest, readJson } from '@/services/admin/guard';
import { setSuspended } from '@/services/admin/users';
import { NO_STORE } from '@/services/api/errors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,63}$/;

/**
 * POST /api/admin/blocklist  { action: 'block' | 'unblock', email, reason? } (users.suspend)
 * block: the address can no longer sign up or become an account's email, and the account using it is suspended
 * (an admin's account cannot be blocked this way). unblock: lifts the block only. Both are audited.
 */
export const POST = adminRoute('users.suspend', async (request, admin) => {
  const body = await readJson(request);
  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : '';
  if (!EMAIL.test(email)) badRequest('emailInvalid');
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
  const ref = { type: 'email', id: email };
  if (body.action === 'block') {
    if (!reason) badRequest('blockReason');
    const member = admin.db
      .prepare(
        `SELECT 1 FROM admin_member m JOIN user u ON u.id = m.user_id WHERE lower(u.email) = ? AND m.status = 'active'`,
      )
      .get(email);
    if (member) badRequest('deleteAdminFirst');
    const userId = blockEmail(admin.db, email, admin.userId, reason);
    if (userId) setSuspended(admin.db, userId, true);
    audit(admin, 'email.block', ref, `${email}${userId ? ' (account suspended)' : ''} — ${reason}`);
  } else if (body.action === 'unblock') {
    if (!unblockEmail(admin.db, email)) throw adminError('NOT_FOUND', 'notBlocked');
    audit(admin, 'email.unblock', ref, email);
  } else badRequest('unknownAction');
  return Response.json({ ok: true }, { headers: NO_STORE });
});
