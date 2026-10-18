import 'server-only';
import type { DatabaseSync } from 'node:sqlite';
import { AD_PLACEMENTS, type AdPlacement } from '@/config/ads';
import { AdminMessageError, type AdminErrorKey } from './errors';

/**
 * Typed site switches the admin dashboard edits (Settings, AI and PDF Tools pages). Stored as JSON in
 * `site_setting`; every value is validated on write and parsed defensively on read, so a bad row falls back
 * to the default instead of breaking the site. Secrets never live here (they stay in the server .env).
 *
 * Public: `notice` and the per-tool `disabledTools` messages (shown on pages). Admin-only: the rest.
 */
export interface SiteSettings {
  /** New accounts can be created (sign-up and first social sign-in). */
  registrationsOpen: boolean;
  /** Emergency switch for every AI tool (the /api/ai routes answer "temporarily unavailable"). */
  aiEnabled: boolean;
  /** Server conversions and processing (/api/convert, /api/process). Browser tools are not affected. */
  serverProcessingEnabled: boolean;
  /** Fair-use cap: AI requests per signed-in user per UTC day, on top of the plan. null = plan only. */
  aiDailyCapPerUser: number | null;
  /** Short operational notice shown on tool pages, or null. */
  notice: string | null;
  /**
   * Tools switched off for maintenance: slug → the admin's own note, shown under the translated "Under
   * maintenance" message ('' = no note). A slug present here is off, whatever its note.
   */
  disabledTools: Record<string, string>;
  /**
   * Model prices the admin entered (USD per 1M tokens) for cost ESTIMATES on the AI page. Empty = no estimate:
   * prices are never assumed. Provider invoices stay the authority.
   */
  aiPrices: Record<string, { input: number; output: number }>;
  /**
   * Google AdSense (docs/ADVERTISING.md): global switch + one ad unit (slot id, digits) per placement. Ads are
   * served only when this is on, ADSENSE_PUBLISHER_ID is set and the visitor is on the Free plan (/api/ads/config).
   */
  ads: AdsSettings;
}

export interface AdsSettings {
  enabled: boolean;
  placements: Record<AdPlacement, { enabled: boolean; slot: string | null }>;
}

const defaultAds = (): AdsSettings => ({
  enabled: false,
  placements: Object.fromEntries(
    AD_PLACEMENTS.map((p) => [p, { enabled: false, slot: null }]),
  ) as AdsSettings['placements'],
});

export const DEFAULT_SETTINGS: SiteSettings = {
  registrationsOpen: true,
  aiEnabled: true,
  serverProcessingEnabled: true,
  // Fair-use default so one (shared or stolen) account can't run up the AI bill; the admin can raise or clear it.
  aiDailyCapPerUser: 200,
  notice: null,
  disabledTools: {},
  aiPrices: {},
  ads: defaultAds(),
};

export type SettingKey = keyof SiteSettings;
export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS) as SettingKey[];

const SLUG = /^[a-z0-9-]{1,60}$/;
const clean = (text: string, max: number) =>
  text
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max);

/** Validates one value for `key`; returns the normalized value or throws with a short English reason. */
export function validateSetting<K extends SettingKey>(key: K, value: unknown): SiteSettings[K] {
  const fail = (why: AdminErrorKey, params: Record<string, string> = {}): never => {
    throw new AdminMessageError(why, { key, ...params });
  };
  switch (key) {
    case 'registrationsOpen':
    case 'aiEnabled':
    case 'serverProcessingEnabled':
      if (typeof value !== 'boolean') fail('settingBool');
      return value as SiteSettings[K];
    case 'aiDailyCapPerUser':
      if (value === null) return null as SiteSettings[K];
      if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 100_000)
        fail('settingCap');
      return value as SiteSettings[K];
    case 'notice': {
      if (value === null || value === '') return null as SiteSettings[K];
      if (typeof value !== 'string') fail('settingText');
      return (clean(value as string, 300) || null) as SiteSettings[K];
    }
    case 'disabledTools': {
      if (!value || typeof value !== 'object' || Array.isArray(value)) fail('settingObject');
      const out: Record<string, string> = {};
      for (const [slug, message] of Object.entries(value as Record<string, unknown>)) {
        if (!SLUG.test(slug)) fail('settingToolId', { id: slug.slice(0, 40) });
        if (typeof message !== 'string') return fail('settingToolMessage');
        out[slug] = clean(message, 300);
      }
      return out as SiteSettings[K];
    }
    case 'aiPrices': {
      if (!value || typeof value !== 'object' || Array.isArray(value)) fail('settingObject');
      const out: Record<string, { input: number; output: number }> = {};
      const ok = (n: unknown): n is number =>
        typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1000;
      for (const [model, price] of Object.entries(value as Record<string, unknown>)) {
        if (!/^[A-Za-z0-9._:/-]{1,80}$/.test(model)) fail('settingModelId', { id: model.slice(0, 40) });
        const p = price as { input?: unknown; output?: unknown } | null;
        if (!p || !ok(p.input) || !ok(p.output)) return fail('settingPrices', { model });
        out[model] = { input: p.input, output: p.output };
      }
      return out as SiteSettings[K];
    }
    case 'ads': {
      const v = value as { enabled?: unknown; placements?: unknown } | null;
      if (!v || typeof v !== 'object' || Array.isArray(v)) return fail('settingObject');
      if (typeof v.enabled !== 'boolean') return fail('settingAdsEnabled');
      const given = (v.placements ?? {}) as Record<string, unknown>;
      if (!given || typeof given !== 'object' || Array.isArray(given)) fail('settingPlacements');
      const out = defaultAds();
      out.enabled = v.enabled;
      for (const [name, raw] of Object.entries(given)) {
        if (!(AD_PLACEMENTS as readonly string[]).includes(name))
          fail('settingPlacement', { name: name.slice(0, 40) });
        const p = raw as { enabled?: unknown; slot?: unknown } | null;
        if (!p || typeof p.enabled !== 'boolean') return fail('settingPlacementEnabled', { name });
        const slot = p.slot === null || p.slot === undefined || p.slot === '' ? null : p.slot;
        if (slot !== null && (typeof slot !== 'string' || !/^\d{6,20}$/.test(slot)))
          fail('settingSlot', { name });
        if (p.enabled && slot === null) fail('settingSlotNeeded', { name });
        out.placements[name as AdPlacement] = { enabled: p.enabled, slot: slot as string | null };
      }
      return out as SiteSettings[K];
    }
  }
  return fail('settingUnknown');
}

export function readSettings(db: DatabaseSync | null): SiteSettings {
  const settings: SiteSettings = {
    ...DEFAULT_SETTINGS,
    disabledTools: {},
    aiPrices: {},
    ads: defaultAds(),
  };
  if (!db) return settings;
  let rows: { key: string; value: string }[];
  try {
    rows = db.prepare('SELECT key, value FROM site_setting').all() as { key: string; value: string }[];
  } catch {
    return settings; // admin tables not created (yet): defaults
  }
  for (const row of rows) {
    if (!(SETTING_KEYS as string[]).includes(row.key)) continue;
    try {
      const key = row.key as SettingKey;
      (settings as unknown as Record<string, unknown>)[key] = validateSetting(key, JSON.parse(row.value));
    } catch {
      // A malformed row keeps the default.
    }
  }
  return settings;
}

/** Writes a validated value. Returns the previous value (for the audit summary). */
export function writeSetting<K extends SettingKey>(
  db: DatabaseSync,
  key: K,
  value: unknown,
  actorId: string,
): { before: SiteSettings[K]; after: SiteSettings[K] } {
  const after = validateSetting(key, value);
  const before = readSettings(db)[key];
  db.prepare(
    `INSERT INTO site_setting (key, value, updated_at, updated_by) VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at, updated_by = excluded.updated_by`,
  ).run(key, JSON.stringify(after), Date.now(), actorId);
  return { before, after };
}
