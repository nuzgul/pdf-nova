import { fmt } from '@/i18n/format';
import type { PlanId } from '@/lib/entitlements/plans';
import type { WorkspaceMessages } from '@/i18n/messages/en/workspaces';
import { can, type AdminRole } from '@/services/admin/rbac';
import { ActionButton } from './AdminActions';

/**
 * Verify email, make Pro / stop Pro, suspend / reactivate, block email and delete for one account: the user page header and each row of the Users
 * table. Buttons the admin's role lacks are hidden; the API routes re-check every rule (self, admins, last Super
 * Admin, running subscription) on the server.
 */
export function UserActions({
  role,
  adminUserId,
  user,
  blocked,
  t,
  afterDelete,
}: {
  role: AdminRole;
  adminUserId: string;
  user: {
    id: string;
    email: string;
    suspended: boolean;
    adminRole: AdminRole | null;
    plan: PlanId;
    emailVerified: boolean;
  };
  blocked: boolean;
  t: WorkspaceMessages['admin-overview']['user'];
  /** Page to open once the account is deleted (the user page goes back to the list). */
  afterDelete?: string;
}) {
  const endpoint = `/api/admin/users/${encodeURIComponent(user.id)}`;
  const self = user.id === adminUserId;
  // Admin team members are removed from the team first (Admin Team page); nobody acts on their own account here.
  const protectedAccount = self || Boolean(user.adminRole);
  const email = { email: user.email };
  return (
    <>
      {can(role, 'users.suspend') && !user.emailVerified && (
        <ActionButton
          endpoint={endpoint}
          body={{ action: 'verify-email' }}
          label={t.verifyEmail}
          confirm={fmt(t.verifyEmailConfirm, email)}
          tone="primary"
        />
      )}
      {/* Stop Pro removes only the complimentary grant; a paid subscription keeps the account on Pro. */}
      {can(role, 'users.plan.grant') && (user.plan === 'free' || user.plan === 'pro') && (
        <ActionButton
          endpoint={endpoint}
          body={{ action: 'set-plan', plan: user.plan === 'free' ? 'pro' : 'free' }}
          label={user.plan === 'free' ? t.makePro : t.stopPro}
          confirm={fmt(user.plan === 'free' ? t.makeProConfirm : t.stopProConfirm, email)}
          reason={t.suspendReason}
          tone={user.plan === 'free' ? 'primary' : 'danger'}
        />
      )}
      {can(role, 'users.suspend') &&
        !self &&
        (user.suspended ? (
          <ActionButton
            endpoint={endpoint}
            body={{ action: 'reactivate' }}
            label={t.reactivate}
            confirm={fmt(t.reactivateConfirm, email)}
            tone="primary"
          />
        ) : (
          <ActionButton
            endpoint={endpoint}
            body={{ action: 'suspend' }}
            label={t.suspend}
            confirm={fmt(t.suspendConfirm, email)}
            reason={t.suspendReason}
            tone="danger"
          />
        ))}
      {can(role, 'users.suspend') &&
        !protectedAccount &&
        (blocked ? (
          <ActionButton
            endpoint="/api/admin/blocklist"
            body={{ action: 'unblock', email: user.email }}
            label={t.unblockEmail}
            confirm={fmt(t.unblockEmailConfirm, email)}
          />
        ) : (
          <ActionButton
            endpoint="/api/admin/blocklist"
            body={{ action: 'block', email: user.email }}
            label={t.blockEmail}
            confirm={fmt(t.blockEmailConfirm, email)}
            reason={t.suspendReason}
            tone="danger"
          />
        ))}
      {can(role, 'users.delete') && !protectedAccount && (
        <ActionButton
          endpoint={endpoint}
          body={{ action: 'delete' }}
          label={t.delete}
          confirm={fmt(t.deleteConfirm, email)}
          reason={t.deleteReason}
          tone="danger"
          redirectTo={afterDelete}
        />
      )}
    </>
  );
}
