import { withBasePath } from '@/config/base-path';
import type { Locale } from '@/i18n/config';

export type ThemeChoice = 'light' | 'dark';
export interface Preferences {
  locale: Locale | null;
  theme: ThemeChoice | null;
}

/** localStorage key of a manual theme choice; also read by the inline script in app/[lang]/layout.tsx. */
export const THEME_STORAGE_KEY = 'pdfnova-theme';

/**
 * Saves a manual language/theme choice to the signed-in account so other devices pick it up
 * (PATCH /api/account/me). Fire and forget: guests get 401 and the local choice still applies.
 */
export function savePreferences(patch: Partial<Preferences>): void {
  void fetch(withBasePath('/api/account/me'), {
    method: 'PATCH',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch),
    credentials: 'same-origin',
    keepalive: true, // the language switch navigates away right after
  }).catch(() => {});
}
