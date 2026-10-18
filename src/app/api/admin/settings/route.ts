import { revalidatePath } from 'next/cache';
import { LOCALES } from '@/i18n/config';
import { adminError, AdminMessageError } from '@/services/admin/errors';
import { adminRoute, audit, badRequest, readJson, requirePermission } from '@/services/admin/guard';
import type { Permission } from '@/services/admin/rbac';
import { getTool } from '@/features/tools/registry';
import { AD_PLACEMENTS, type AdPlacement } from '@/config/ads';
import {
  readSettings,
  SETTING_KEYS,
  writeSetting,
  type SettingKey,
  type SiteSettings,
} from '@/services/admin/settings';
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
  ads: 'ads.write',
};

/**
 * The new value for a map setting from a one-entry operation, so forms never resend the whole map:
 * disabledTools { op: 'set', slug, message } | { op: 'clear', slug };
 * aiPrices { op: 'set', model, input, output } | { op: 'clear', model };
 * ads { op: 'set', enabled } (global switch) | { op: 'set', placement, enabled, slot } (one placement).
 */
function mapValue(key: SettingKey, body: Record<string, unknown>, current: SiteSettings): unknown {
  if (key === 'disabledTools') {
    const next = { ...current.disabledTools };
    const slug = String(body.slug ?? '');
    if (!getTool(slug)) badRequest('unknownTool');
    if (body.op === 'clear') delete next[slug];
    else next[slug] = String(body.message ?? '');
    return next;
  }
  if (key === 'aiPrices') {
    const next = { ...current.aiPrices };
    const model = String(body.model ?? '').trim();
    if (body.op === 'clear') delete next[model];
    else next[model] = { input: body.input as number, output: body.output as number };
    return next;
  }
  if (key === 'ads') {
    const next = structuredClone(current.ads);
    // ActionForm sends select values as text.
    const enabled = body.enabled === true || body.enabled === 'true';
    if (body.placement === undefined) next.enabled = enabled;
    else {
      const placement = String(body.placement) as AdPlacement;
      if (!AD_PLACEMENTS.includes(placement)) badRequest('unknownPlacement');
      next.placements[placement] = { enabled, slot: String(body.slot ?? '').trim() || null };
    }
    return next;
  }
  return badRequest('noOperations');
}

/** POST /api/admin/settings  { key, value } or { key, op, … } — validated, audited with a before/after summary. */
export const POST = adminRoute('overview.read', async (request, admin) => {
  const body = await readJson(request);
  const key = body.key as SettingKey;
  if (!SETTING_KEYS.includes(key)) badRequest('unknownSetting');
  requirePermission(admin, NEEDS[key], key);
  const value =
    body.op === 'set' || body.op === 'clear' ? mapValue(key, body, readSettings(admin.db)) : body.value;
  let change: { before: unknown; after: unknown };
  try {
    change = writeSetting(admin.db, key, value, admin.userId);
  } catch (error) {
    if (error instanceof AdminMessageError) throw adminError('BAD_REQUEST', error.key, error.params);
    return badRequest('invalidValue');
  }
  // Tool pages are statically generated: regenerate each switched tool's page in every language.
  if (key === 'disabledTools') {
    const before = change.before as Record<string, string>;
    const after = change.after as Record<string, string>;
    for (const slug of new Set([...Object.keys(before), ...Object.keys(after)]))
      if (before[slug] !== after[slug]) for (const l of LOCALES) revalidatePath(`/${l}/${slug}`);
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
