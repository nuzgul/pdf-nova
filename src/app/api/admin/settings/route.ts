import { adminRoute, audit, badRequest, readJson, requirePermission } from '@/services/admin/guard';
import type { Permission } from '@/services/admin/rbac';
import { SETTING_KEYS, writeSetting, type SettingKey } from '@/services/admin/settings';
import { NO_STORE } from '@/services/api/errors';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Which permission each setting needs. */
const NEEDS: Record<SettingKey, Permission> = {
  registrationsOpen: 'settings.write',
  serverProcessingEnabled: 'settings.write',
  notice: 'settings.write',
  aiEnabled: 'ai.write',
  aiDailyCapPerUser: 'ai.write',
  aiPrices: 'ai.write',
  disabledTools: 'tools.write',
};

/** POST /api/admin/settings  { key, value } — validated, audited with a before/after summary. */
export const POST = adminRoute('overview.read', async (request, admin) => {
  const body = await readJson(request);
  const key = body.key as SettingKey;
  if (!SETTING_KEYS.includes(key)) badRequest('Unknown setting.');
  requirePermission(admin, NEEDS[key], key);
  let change: { before: unknown; after: unknown };
  try {
    change = writeSetting(admin.db, key, body.value, admin.userId);
  } catch (error) {
    return badRequest(error instanceof Error ? error.message : 'Invalid value.');
  }
  const show = (v: unknown) => JSON.stringify(v).slice(0, 400);
  audit(
    admin,
    `setting.${key}`,
    { type: 'setting', id: key },
    `${show(change.before)} → ${show(change.after)}`,
  );
  return Response.json({ ok: true }, { headers: NO_STORE });
});
