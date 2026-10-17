/**
 * Admin roles and permissions. The server decides every admin page and action with `can()`; nothing in the
 * browser can grant or widen access. Pure module (no server-only imports) so it is unit-tested directly.
 */
export const ADMIN_ROLES = [
  'SUPER_ADMIN',
  'ADMIN',
  'BILLING_MANAGER',
  'SUPPORT_AGENT',
  'CONTENT_EDITOR',
  'READ_ONLY_ANALYST',
] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const PERMISSIONS = [
  'overview.read',
  'users.read',
  'users.suspend',
  'users.sessions.revoke',
  'users.plan.grant',
  'billing.read',
  'billing.refund',
  'ai.read',
  'ai.write',
  'tools.read',
  'tools.write',
  'jobs.read',
  // Visitor log with IP addresses (personal data): Super Admin and Admin only.
  'visitors.read',
  'storage.read',
  'health.read',
  'audit.read',
  'team.read',
  'team.write',
  'settings.read',
  'settings.write',
  'support.read',
  'support.write',
  'ads.read',
  'ads.write',
  'content.read',
  'content.write',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const READ_ONLY: Permission[] = [
  'overview.read',
  'ai.read',
  'tools.read',
  'jobs.read',
  'storage.read',
  'health.read',
  'support.read',
  'ads.read',
  'content.read',
];

export const ROLE_PERMISSIONS: Record<AdminRole, readonly Permission[]> = {
  SUPER_ADMIN: PERMISSIONS,
  // Everything except the team (who is an admin), manual plan grants and refunds.
  ADMIN: PERMISSIONS.filter((p) => p !== 'team.write' && p !== 'users.plan.grant' && p !== 'billing.refund'),
  BILLING_MANAGER: ['overview.read', 'billing.read', 'billing.refund', 'users.read'],
  // Answers support tickets and helps people sign in again; no billing, infrastructure or settings.
  SUPPORT_AGENT: ['overview.read', 'users.read', 'users.sessions.revoke', 'support.read', 'support.write'],
  // Edits page SEO, tool texts, homepage text and the blog (Content & SEO); reads the tool registry.
  CONTENT_EDITOR: ['overview.read', 'tools.read', 'content.read', 'content.write'],
  READ_ONLY_ANALYST: READ_ONLY,
};

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: 'Super Admin',
  ADMIN: 'Admin',
  BILLING_MANAGER: 'Billing manager',
  SUPPORT_AGENT: 'Support agent',
  CONTENT_EDITOR: 'Content editor',
  READ_ONLY_ANALYST: 'Read-only analyst',
};

export function isAdminRole(value: unknown): value is AdminRole {
  return typeof value === 'string' && (ADMIN_ROLES as readonly string[]).includes(value);
}

export function can(role: AdminRole | null | undefined, permission: Permission): boolean {
  return Boolean(role && ROLE_PERMISSIONS[role]?.includes(permission));
}
