import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAdminGate, type AdminContext, type AdminGate } from '@/services/admin/guard';
import type { IconName } from '@/components/icons/paths';
import { can, type Permission } from '@/services/admin/rbac';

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
  if (gate.state === 'signed-out') redirect('/sign-in?next=%2Fadmin');
  if (gate.state !== 'ok' || !can(gate.admin.role, permission)) return null;
  return gate.admin;
}

/** Admin modules in the sidebar, with the permission that opens each. */
export const ADMIN_NAV: { href: string; label: string; icon: IconName; permission: Permission }[] = [
  { href: '/admin', label: 'Dashboard', icon: 'space_dashboard', permission: 'overview.read' },
  { href: '/admin/users', label: 'Users', icon: 'group', permission: 'users.read' },
  { href: '/admin/subscriptions', label: 'Subscriptions', icon: 'credit_card', permission: 'billing.read' },
  { href: '/admin/ai', label: 'AI & APIs', icon: 'auto_awesome', permission: 'ai.read' },
  { href: '/admin/tools', label: 'PDF Tools', icon: 'construction', permission: 'tools.read' },
  { href: '/admin/jobs', label: 'Processing Jobs', icon: 'work_history', permission: 'jobs.read' },
  { href: '/admin/storage', label: 'Cloud Storage', icon: 'cloud', permission: 'storage.read' },
  { href: '/admin/advertising', label: 'Advertising', icon: 'campaign', permission: 'ads.read' },
  { href: '/admin/content', label: 'Content & SEO', icon: 'article', permission: 'content.read' },
  { href: '/admin/support', label: 'Support', icon: 'support_agent', permission: 'support.read' },
  { href: '/admin/analytics', label: 'Analytics', icon: 'monitoring', permission: 'jobs.read' },
  { href: '/admin/visitors', label: 'Visitor Logs', icon: 'public', permission: 'visitors.read' },
  { href: '/admin/health', label: 'System Health', icon: 'monitor_heart', permission: 'health.read' },
  { href: '/admin/audit', label: 'Audit Logs', icon: 'history', permission: 'audit.read' },
  { href: '/admin/team', label: 'Admin Team', icon: 'admin_panel_settings', permission: 'team.read' },
  { href: '/admin/settings', label: 'Settings', icon: 'settings', permission: 'settings.read' },
];
