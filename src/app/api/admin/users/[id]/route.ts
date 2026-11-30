import { adminError } from '@/services/admin/errors';
import { parsePlanId, PLAN_ORDER } from '@/lib/entitlements/plans';
import {
  adminRoute,
  audit,
  badRequest,
  readJson,
  requirePermission,
  requireRecentSignIn,
} from '@/services/admin/guard';
import {
  deleteUser,
  getUser,
  hasRunningSubscription,
  markEmailVerified,
  revokeSessions,
  setSuspended,
} from '@/services/admin/users';
import { isLastSuperAdmin } from '@/services/admin/team';
import { setGrant } from '@/services/billing/entitlements';
import { NO_STORE } from '@/services/api/errors';
import { getAuth } from '@/services/auth/instance';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/admin/users/:id  { action, reason?, sessionId?, plan? }
 * suspend / reactivate / verify-email (users.suspend), revoke-sessions / revoke-session (users.sessions.revoke),
 * set-plan (users.plan.grant — Super Admin, complimentary plan on top of any paid one),
 * delete (users.delete — Super Admin: the account, its sessions and sign-in methods, like a self-service deletion;
 * refused for admins, for yourself and while a Stripe subscription still renews; payments stay for accounting; needs a
 * sign-in from the last hour). Signing out an admin's sessions, like suspending an admin, is for Super Admins only.
 * Every success is audited; refusals by role are audited by the guard.
 */
export const POST = adminRoute(
  'users.read',
  async (request, admin, { params }: { params: Promise<{ id: string }> }) => {
    const { id } = await params;
    const body = await readJson(request);
    const target = getUser(admin.db, id);
    if (!target) throw adminError('NOT_FOUND', 'noSuchUser');
    const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 300) : '';
    const ref = { type: 'user', id };
    switch (body.action) {
      case 'suspend':
      case 'reactivate': {
        requirePermission(admin, 'users.suspend', id);
        if (id === admin.userId) badRequest('cannotSuspendSelf');
        if (target.adminMember && admin.role !== 'SUPER_ADMIN')
          throw adminError('FORBIDDEN', 'onlySuperSuspendAdmin');
        if (body.action === 'suspend' && !reason) badRequest('suspendReason');
        if (body.action === 'suspend' && isLastSuperAdmin(admin.db, id)) badRequest('lastSuperAdmin');
        setSuspended(admin.db, id, body.action === 'suspend');
        audit(admin, `user.${body.action}`, ref, `${target.email}${reason ? ` — ${reason}` : ''}`);
        break;
      }
      case 'verify-email': {
        requirePermission(admin, 'users.suspend', id);
        markEmailVerified(admin.db, id);
        audit(admin, 'user.email.verify', ref, target.email);
        break;
      }
      case 'revoke-sessions': {
        requirePermission(admin, 'users.sessions.revoke', id);
        if (target.adminMember && admin.role !== 'SUPER_ADMIN')
          throw adminError('FORBIDDEN', 'onlySuperRevokeAdmin');
        const n = revokeSessions(admin.db, id);
        audit(admin, 'user.sessions.revoke-all', ref, `${target.email}: ${n} session(s)`);
        break;
      }
      case 'revoke-session': {
        requirePermission(admin, 'users.sessions.revoke', id);
        if (target.adminMember && admin.role !== 'SUPER_ADMIN')
          throw adminError('FORBIDDEN', 'onlySuperRevokeAdmin');
        if (typeof body.sessionId !== 'string') badRequest('missingSession');
        const n = revokeSessions(admin.db, id, body.sessionId as string);
        if (!n) throw adminError('NOT_FOUND', 'sessionEnded');
        audit(admin, 'user.sessions.revoke', ref, `${target.email}: 1 session`);
        break;
      }
      case 'set-plan': {
        requirePermission(admin, 'users.plan.grant', id);
        if (!(PLAN_ORDER as readonly unknown[]).includes(body.plan)) badRequest('unknownPlan');
        if (!reason) badRequest('planReason');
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
      case 'delete': {
        requirePermission(admin, 'users.delete', id);
        requireRecentSignIn(admin);
        if (id === admin.userId) badRequest('cannotDeleteSelf');
        if (target.adminMember) badRequest('deleteAdminFirst');
        if (!reason) badRequest('deleteReason');
        if (hasRunningSubscription(admin.db, id)) badRequest('deleteHasSubscription');
        const auth = await getAuth();
        if (!auth) throw adminError('NOT_CONFIGURED', 'accountsOff');
        await deleteUser(auth, id);
        audit(admin, 'user.delete', ref, `${target.email} — ${reason}`);
        break;
      }
      default:
        badRequest('unknownAction');
    }
    return Response.json({ ok: true }, { headers: NO_STORE });
  },
);
