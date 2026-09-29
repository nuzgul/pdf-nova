import { useSyncExternalStore } from 'react';
import { createLocalStore } from '@/lib/storage/local-store';

/** Per-browser workspace preferences (Settings → Privacy & data). */
export interface Preferences {
  /** Keep files opened or created in this tab available across tools (memory only). */
  sessionFiles: boolean;
  /** Remember which tools were opened recently, on this device only. */
  recentTools: boolean;
}

export const DEFAULT_PREFERENCES: Preferences = { sessionFiles: true, recentTools: true };

const store = createLocalStore<Preferences>(
  'pdfnow:preferences',
  (raw) => {
    const r = (raw ?? {}) as Partial<Record<keyof Preferences, unknown>>;
    return {
      sessionFiles: typeof r.sessionFiles === 'boolean' ? r.sessionFiles : DEFAULT_PREFERENCES.sessionFiles,
      recentTools: typeof r.recentTools === 'boolean' ? r.recentTools : DEFAULT_PREFERENCES.recentTools,
    };
  },
  DEFAULT_PREFERENCES,
);

export const getPreferences = store.get;

export function setPreference<K extends keyof Preferences>(key: K, value: Preferences[K]): void {
  store.set({ ...store.get(), [key]: value });
}

export const resetPreferences = store.clear;

export function usePreferences(): Preferences {
  return useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot);
}
