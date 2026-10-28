import { useSyncExternalStore } from 'react';
import { createLocalStore } from '@/lib/storage/local-store';
import { getPreferences } from './preferences';

/** A tool opened recently on this device. Only the slug and time are kept — never file names or content. */
export interface RecentTool {
  slug: string;
  at: number;
}

const MAX = 8;
const EMPTY: RecentTool[] = [];

const store = createLocalStore<RecentTool[]>(
  'pdfnow:recent-tools',
  (raw) =>
    Array.isArray(raw)
      ? raw
          .filter((r): r is RecentTool => typeof r?.slug === 'string' && typeof r?.at === 'number')
          .slice(0, MAX)
      : EMPTY,
  EMPTY,
);

export function recordToolVisit(slug: string): void {
  if (!getPreferences().recentTools) return;
  store.set([{ slug, at: Date.now() }, ...store.get().filter((r) => r.slug !== slug)].slice(0, MAX));
}

export const clearRecentTools = store.clear;

export function useRecentTools(): RecentTool[] {
  return useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot);
}
