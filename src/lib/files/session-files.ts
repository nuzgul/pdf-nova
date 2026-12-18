import { useSyncExternalStore } from 'react';
import { getPreferences } from '@/lib/preferences/preferences';

/**
 * Files opened or created in this browser tab, so they can be reused in other
 * tools and listed on the Dashboard and Files pages without picking them again.
 *
 * Memory only: File objects in a module-level list that lives as long as the
 * tab (client-side navigation keeps it). Nothing is written to localStorage,
 * IndexedDB or a server; reloading or closing the tab clears it. The oldest
 * entries are dropped beyond the count/size caps so memory stays bounded.
 */
export type SessionFileOrigin = 'opened' | 'created';

export interface SessionFile {
  id: string;
  file: File;
  origin: SessionFileOrigin;
  /** Slug of the tool the file was opened in or created by. */
  tool: string;
  addedAt: number;
  /** PDFs: known once a tool has inspected the file. */
  pageCount?: number;
}

export const SESSION_LIMITS = { files: 50, bytes: 1024 * 1024 * 1024 } as const;

const EMPTY: readonly SessionFile[] = [];
let entries: readonly SessionFile[] = EMPTY;
const listeners = new Set<() => void>();
let seq = 0;

function commit(next: readonly SessionFile[]): void {
  entries = next;
  listeners.forEach((l) => l());
}

const sameFile = (a: File, b: File) =>
  a === b ||
  (a.name === b.name && a.size === b.size && a.lastModified === b.lastModified && a.type === b.type);

/** Newest first; evicts the oldest entries beyond SESSION_LIMITS. */
function capped(list: SessionFile[]): SessionFile[] {
  const kept: SessionFile[] = [];
  let bytes = 0;
  for (const e of list) {
    if (kept.length >= SESSION_LIMITS.files || bytes + e.file.size > SESSION_LIMITS.bytes) continue;
    kept.push(e);
    bytes += e.file.size;
  }
  return kept;
}

export function recordSessionFiles(files: File[], origin: SessionFileOrigin, tool: string): void {
  if (files.length === 0 || !getPreferences().sessionFiles) return;
  const now = Date.now();
  const fresh = files
    .filter((f) => !entries.some((e) => sameFile(e.file, f)))
    .map((file) => ({ id: `s${now.toString(36)}${(seq++).toString(36)}`, file, origin, tool, addedAt: now }));
  if (fresh.length) commit(capped([...fresh.reverse(), ...entries]));
}

export function setSessionPageCount(file: File, pageCount: number): void {
  if (!entries.some((e) => e.file === file && e.pageCount !== pageCount)) return;
  commit(entries.map((e) => (e.file === file ? { ...e, pageCount } : e)));
}

export function removeSessionFiles(ids: string[]): void {
  commit(entries.filter((e) => !ids.includes(e.id)));
}

export function clearSessionFiles(): void {
  commit(EMPTY);
}

export function getSessionFiles(): readonly SessionFile[] {
  return entries;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSessionFiles(): readonly SessionFile[] {
  return useSyncExternalStore(subscribe, getSessionFiles, () => EMPTY);
}
