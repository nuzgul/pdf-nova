'use client';

import type { ToolIndexEntry } from '@/app/tools-index.json/route';
import { withBasePath } from '@/config/base-path';

export type { ToolIndexEntry };

let indexPromise: Promise<ToolIndexEntry[]> | null = null;

/** Load the static tool index once per page session (shared by finder + list view). */
export function loadToolIndex(): Promise<ToolIndexEntry[]> {
  indexPromise ??= fetch(withBasePath('/tools-index.json')).then((r) => {
    if (!r.ok) {
      indexPromise = null;
      throw new Error('Failed to load tool index');
    }
    return r.json() as Promise<ToolIndexEntry[]>;
  });
  return indexPromise;
}
