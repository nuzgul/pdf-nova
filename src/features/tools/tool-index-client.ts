'use client';

import type { ToolIndexEntry } from '@/app/tools-index/[file]/route';
import { withBasePath } from '@/config/base-path';
import type { Locale } from '@/i18n/config';

export type { ToolIndexEntry };

const indexes = new Map<Locale, Promise<ToolIndexEntry[]>>();

/** Load the static tool index of a locale once per page session (shared by finder + list view). */
export function loadToolIndex(locale: Locale): Promise<ToolIndexEntry[]> {
  let index = indexes.get(locale);
  if (!index) {
    index = fetch(withBasePath(`/tools-index/${locale}.json`))
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load tool index');
        return r.json() as Promise<ToolIndexEntry[]>;
      })
      .catch((error) => {
        indexes.delete(locale); // a failed load (offline blip, bad status) is retried next time
        throw error;
      });
    indexes.set(locale, index);
  }
  return index;
}
