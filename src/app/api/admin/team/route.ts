import { adminRoute, audit, badRequest, readJson } from '@/services/admin/guard';
import { isAdminRole } from '@/services/admin/rbac';
import { changeMember, grantRole, TeamError } from '@/services/admin/team';
import { ApiError, NO_STORE } from '@/services/api/errors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/team  (team.write — Super Admin only)
 * { action: 'grant', email, role } | { action: 'disable' | 'enable' | 'remove', userId }
 */
export const POST = adminRoute('team.write', async (request, admin) => {
  const body = await readJson(request);
  try {
    if (body.action === 'grant') {
      if (typeof body.email !== 'string' || !body.email.includes('@')) badRequest('Enter the account email.');
      if (!isAdminRole(body.role)) badRequest('Unknown role.');
      const email = body.email as string;
      const { userId, before } = grantRole(admin.db, admin.userId, email, body.role as never);
      audit(
        admin,
        'team.grant',
        { type: 'user', id: userId },
        `${email}: ${before ?? 'none'} → ${String(body.role)}`,
      );
    } else if (body.action === 'disable' || body.action === 'enable' || body.action === 'remove') {
      if (typeof body.userId !== 'string') badRequest('Missing member.');
      const userId = body.userId as string;
      const { before } = changeMember(admin.db, admin.userId, userId, body.action);
      audit(admin, `team.${body.action}`, { type: 'user', id: userId }, `was ${before}`);
    } else badRequest('Unknown action.');
  } catch (error) {
    if (error instanceof TeamError) throw new ApiError('BAD_REQUEST', { text: error.message });
    throw error;
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
});
