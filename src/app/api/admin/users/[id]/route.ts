import { parsePlanId, PLAN_ORDER } from '@/lib/entitlements/plans';
import { adminRoute, audit, badRequest, readJson, requirePermission } from '@/services/admin/guard';
import { getUser, revokeSessions, setSuspended } from '@/services/admin/users';
import { setGrant } from '@/services/billing/entitlements';
import { ApiError, NO_STORE } from '@/services/api/errors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/users/:id  { action, reason?, sessionId?, plan? }
 * suspend / reactivate (users.suspend), revoke-sessions / revoke-session (users.sessions.revoke),
 * set-plan (users.plan.grant — Super Admin, complimentary plan; there is no billing provider yet).
 * Every success is audited; refusals by role are audited by the guard.
 */
export const POST = adminRoute(
  'users.read',
  async (request, admin, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const body = await readJson(request);
    const target = getUser(admin.db, id);
    if (!target) throw new ApiError('NOT_FOUND', { text: 'No such user.' });
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
    const ref = { type: 'user', id };
    switch (body.action) {
      case 'suspend':
      case 'reactivate': {
        requirePermission(admin, 'users.suspend', id);
        if (id === admin.userId) badRequest('You cannot suspend your own account.');
        if (target.adminRole && admin.role !== 'SUPER_ADMIN')
          throw new ApiError('FORBIDDEN', { text: 'Only a Super Admin can suspend an admin.' });
        if (body.action === 'suspend' && !reason) badRequest('Give a reason for the suspension.');
        setSuspended(admin.db, id, body.action === 'suspend');
        audit(admin, `user.${body.action}`, ref, `${target.email}${reason ? ` — ${reason}` : ''}`);
        break;
      }
      case 'revoke-sessions': {
        requirePermission(admin, 'users.sessions.revoke', id);
        const n = revokeSessions(admin.db, id);
        audit(admin, 'user.sessions.revoke-all', ref, `${target.email}: ${n} session(s)`);
        break;
      }
      case 'revoke-session': {
        requirePermission(admin, 'users.sessions.revoke', id);
        if (typeof body.sessionId !== 'string') badRequest('Missing session.');
        const n = revokeSessions(admin.db, id, body.sessionId as string);
        if (!n) throw new ApiError('NOT_FOUND', { text: 'That session has already ended.' });
        audit(admin, 'user.sessions.revoke', ref, `${target.email}: 1 session`);
        break;
      }
      case 'set-plan': {
        requirePermission(admin, 'users.plan.grant', id);
        if (!(PLAN_ORDER as readonly unknown[]).includes(body.plan)) badRequest('Unknown plan.');
        if (!reason) badRequest('Give a reason for the plan change.');
        const plan = parsePlanId(body.plan);
        const changed = setGrant(admin.db, id, plan, admin.userId, reason);
        audit(
          admin,
          'user.plan.set',
          ref,
          `${target.email}: complimentary ${plan}; effective ${changed?.before} → ${changed?.after} — ${reason}`,
        );
        break;
      }
      default:
        badRequest('Unknown action.');
    }
    return Response.json({ ok: true }, { headers: NO_STORE });
  },
);
