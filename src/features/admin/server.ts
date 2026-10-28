import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminGate, type AdminContext, type AdminGate } from '@/services/admin/guard';
import type { IconName } from '@/components/icons/paths';
import { can, type Permission } from '@/services/admin/rbac';
import type en from '@/i18n/messages/en/workspaces/admin';
import { adminSignInPath } from './i18n';

/** The gate for the current page request (session cookie → admin row → MFA). */
export async function currentGate(): Promise<AdminGate> {
  return getAdminGate(new Headers(await headers()));
}

/**
 * Every admin page calls this first (layouts are not re-run on every navigation, so the layout's check alone
 * is not enough). Signed-out visitors go to sign-in; anyone else without the permission gets null and the page
 * renders <NoAccess /> without loading any data.
 */
export async function adminPage(permission: Permission): Promise<AdminContext | null> {
  const gate = await currentGate();
  if (gate.state === 'signed-out') redirect(await adminSignInPath());
  if (gate.state !== 'ok' || !can(gate.admin.role, permission)) return null;
  return gate.admin;
}

/** Admin modules in the sidebar (names: `a.nav[key]`), with the permission that opens each. */
export const ADMIN_NAV: {
  href: string;
  key: keyof (typeof en)['nav'];
  icon: IconName;
  permission: Permission;
}[] = [
  { href: '/admin', key: 'dashboard', icon: 'space_dashboard', permission: 'overview.read' },
  { href: '/admin/users', key: 'users', icon: 'group', permission: 'users.read' },
  { href: '/admin/subscriptions', key: 'subscriptions', icon: 'credit_card', permission: 'billing.read' },
  { href: '/admin/ai', key: 'ai', icon: 'auto_awesome', permission: 'ai.read' },
  { href: '/admin/tools', key: 'tools', icon: 'construction', permission: 'tools.read' },
  { href: '/admin/jobs', key: 'jobs', icon: 'work_history', permission: 'jobs.read' },
  { href: '/admin/storage', key: 'storage', icon: 'cloud', permission: 'storage.read' },
  { href: '/admin/advertising', key: 'advertising', icon: 'campaign', permission: 'ads.read' },
  { href: '/admin/content', key: 'content', icon: 'article', permission: 'content.read' },
  { href: '/admin/support', key: 'support', icon: 'support_agent', permission: 'support.read' },
  { href: '/admin/analytics', key: 'analytics', icon: 'monitoring', permission: 'jobs.read' },
  { href: '/admin/visitors', key: 'visitors', icon: 'public', permission: 'visitors.read' },
  { href: '/admin/health', key: 'health', icon: 'monitor_heart', permission: 'health.read' },
  { href: '/admin/security', key: 'security', icon: 'shield_lock', permission: 'security.read' },
  { href: '/admin/audit', key: 'audit', icon: 'history', permission: 'audit.read' },
  { href: '/admin/team', key: 'team', icon: 'admin_panel_settings', permission: 'team.read' },
  { href: '/admin/settings', key: 'settings', icon: 'settings', permission: 'settings.read' },
];
