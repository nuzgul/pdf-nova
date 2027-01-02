import { describe, expect, it } from 'vitest';
import { ADMIN_ROLES, can, isAdminRole, PERMISSIONS } from './rbac';

describe('admin RBAC', () => {
  it('gives every permission to Super Admin only', () => {
    for (const p of PERMISSIONS) expect(can('SUPER_ADMIN', p)).toBe(true);
    for (const role of ADMIN_ROLES.filter((r) => r !== 'SUPER_ADMIN'))
      expect(PERMISSIONS.every((p) => can(role, p))).toBe(false);
  });
  it('keeps team management and plan grants with Super Admin', () => {
    for (const role of ADMIN_ROLES.filter((r) => r !== 'SUPER_ADMIN')) {
      expect(can(role, 'team.write')).toBe(false);
      expect(can(role, 'users.plan.grant')).toBe(false);
    }
  });
  it('keeps support away from billing, settings and infrastructure', () => {
    for (const p of ['billing.read', 'settings.write', 'tools.write', 'ai.write', 'audit.read'] as const)
      expect(can('SUPPORT_AGENT', p)).toBe(false);
    expect(can('BILLING_MANAGER', 'settings.write')).toBe(false);
    expect(can('BILLING_MANAGER', 'team.read')).toBe(false);
    expect(can('BILLING_MANAGER', 'billing.refund')).toBe(true);
    for (const role of ['ADMIN', 'SUPPORT_AGENT', 'CONTENT_EDITOR', 'READ_ONLY_ANALYST'] as const)
      expect(can(role, 'billing.refund')).toBe(false);
  });
  it('lets admins and support agents answer tickets, analysts only read them', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN', 'SUPPORT_AGENT'] as const) {
      expect(can(role, 'support.read')).toBe(true);
      expect(can(role, 'support.write')).toBe(true);
    }
    expect(can('READ_ONLY_ANALYST', 'support.read')).toBe(true);
    for (const role of ['READ_ONLY_ANALYST', 'BILLING_MANAGER', 'CONTENT_EDITOR'] as const)
      expect(can(role, 'support.write')).toBe(false);
  });
  it('lets admins change advertising, analysts only read it', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN'] as const) {
      expect(can(role, 'ads.read')).toBe(true);
      expect(can(role, 'ads.write')).toBe(true);
    }
    expect(can('READ_ONLY_ANALYST', 'ads.read')).toBe(true);
    for (const role of ['READ_ONLY_ANALYST', 'BILLING_MANAGER', 'SUPPORT_AGENT', 'CONTENT_EDITOR'] as const)
      expect(can(role, 'ads.write')).toBe(false);
  });

  it('lets content editors and admins edit content, analysts only read it', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN', 'CONTENT_EDITOR'] as const) {
      expect(can(role, 'content.read')).toBe(true);
      expect(can(role, 'content.write')).toBe(true);
    }
    expect(can('READ_ONLY_ANALYST', 'content.read')).toBe(true);
    for (const role of ['READ_ONLY_ANALYST', 'BILLING_MANAGER', 'SUPPORT_AGENT'] as const)
      expect(can(role, 'content.write')).toBe(false);
    for (const role of ['BILLING_MANAGER', 'SUPPORT_AGENT'] as const)
      expect(can(role, 'content.read')).toBe(false);
    expect(can('CONTENT_EDITOR', 'settings.write')).toBe(false);
  });
  it('shows visitor IP logs to Super Admins and Admins only', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN'] as const) expect(can(role, 'visitors.read')).toBe(true);
    for (const role of ['READ_ONLY_ANALYST', 'BILLING_MANAGER', 'SUPPORT_AGENT', 'CONTENT_EDITOR'] as const)
      expect(can(role, 'visitors.read')).toBe(false);
  });
  it('shows the security page to Super Admins and Admins only', () => {
    for (const role of ['SUPER_ADMIN', 'ADMIN'] as const) expect(can(role, 'security.read')).toBe(true);
    for (const role of ['READ_ONLY_ANALYST', 'BILLING_MANAGER', 'SUPPORT_AGENT', 'CONTENT_EDITOR'] as const)
      expect(can(role, 'security.read')).toBe(false);
  });
  it('lets read-only analysts read but never write', () => {
    expect(PERMISSIONS.filter((p) => !p.endsWith('.read')).some((p) => can('READ_ONLY_ANALYST', p))).toBe(
      false,
    );
  });
  it('denies unknown roles and nobody', () => {
    expect(can(null, 'overview.read')).toBe(false);
    expect(can('ROOT' as never, 'overview.read')).toBe(false);
    expect(isAdminRole('SUPER_ADMIN')).toBe(true);
    expect(isAdminRole('super_admin')).toBe(false);
  });
});
