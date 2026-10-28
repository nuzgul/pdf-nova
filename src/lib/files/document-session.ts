'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { clearHandedOffFiles } from './handoff';
import { clearSessionFiles } from './session-files';

export interface ActiveDocument {
  id: string;
  originalDocument: File;
  committedDocument: File;
  revision: number;
  tool: string;
  expiresAt: number;
}
const TTL = 24 * 60 * 60 * 1000;
/** Storage problem, shown by DocumentSessionGuard (text: `ui.documentGuard.<code>` in the client dictionary). */
type DocumentSessionError = 'storageFull' | 'recoveryUnavailable';
const EMPTY = {
  document: null as ActiveDocument | null,
  ready: false,
  error: null as DocumentSessionError | null,
};
let state = EMPTY;
const listeners = new Set<() => void>();
let loading: Promise<void> | undefined;
let writes = Promise.resolve();
let generation = 0;
function emit(patch: Partial<typeof state>) {
  state = { ...state, ...patch };
  listeners.forEach((fn) => fn());
}
function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('pdf-nova-document-session', 1);
    req.onupgradeneeded = () => req.result.createObjectStore('session');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function transaction(mode: IDBTransactionMode, value?: ActiveDocument | null) {
  const db = await database();
  try {
    return await new Promise<ActiveDocument | undefined>((resolve, reject) => {
      const tx = db.transaction('session', mode);
      const store = tx.objectStore('session');
      const req =
        mode === 'readonly'
          ? store.get('active')
          : value
            ? store.put(value, 'active')
            : store.delete('active');
      tx.oncomplete = () => resolve(mode === 'readonly' ? req.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
function persist(document: ActiveDocument | null) {
  writes = writes.then(async () => {
    try {
      await transaction('readwrite', document);
      emit({ error: null });
    } catch {
      emit({ error: 'storageFull' });
    }
  });
  return writes;
}
export function restoreDocumentSession() {
  if (!loading) {
    const started = generation;
    loading = (async () => {
      try {
        const saved = await transaction('readonly');
        if (started !== generation) return;
        if (saved && saved.expiresAt > Date.now() && saved.committedDocument instanceof Blob) {
          emit({ document: saved });
        } else if (saved) await transaction('readwrite', null);
      } catch {
        emit({ error: 'recoveryUnavailable' });
      } finally {
        emit({ ready: true });
      }
    })();
  }
  return loading;
}
export function getActiveDocument() {
  return state.document;
}
/**
 * The active document for `tool`'s workspace to reopen (after a reload). Owner rule (2026-10-16): every tool opens
 * empty and asks for a file - a document is never carried into another tool; only an explicit hand-off
 * (handoff.ts) does that. A document left by another tool is dropped here.
 */
export function getActiveDocumentFor(tool: string) {
  const document = state.document;
  if (!document || document.tool === tool) return document;
  generation++;
  emit({ document: null });
  void persist(null);
  return null;
}
export function openActiveDocument(file: File, tool: string) {
  const current = state.document;
  if (current && (current.committedDocument === file || current.originalDocument === file)) {
    if (current.tool !== tool) {
      const document = { ...current, tool };
      emit({ document });
      return persist(document);
    }
    return Promise.resolve();
  }
  generation++;
  const document: ActiveDocument = {
    id: crypto.randomUUID(),
    originalDocument: file,
    committedDocument: file,
    revision: 0,
    tool,
    expiresAt: Date.now() + TTL,
  };
  emit({ document, ready: true });
  return persist(document);
}
export async function commitActiveDocument(file: File, tool: string) {
  const current = state.document;
  if (!current) {
    openActiveDocument(file, tool);
    await writes;
    return;
  }
  const document = {
    ...current,
    committedDocument: file,
    revision: current.revision + 1,
    tool,
    expiresAt: Date.now() + TTL,
  };
  emit({ document });
  await persist(document);
}
export async function closeActiveDocument() {
  generation++;
  emit({ document: null, ready: true });
  clearSessionFiles();
  clearHandedOffFiles();
  window.dispatchEvent(new Event('pdf-nova-document-closed'));
  await persist(null);
}
export function useActiveDocument() {
  const snapshot = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    () => state,
    () => EMPTY,
  );
  useEffect(() => {
    void restoreDocumentSession();
  }, []);
  return snapshot;
}

export interface DocumentChanges {
  dirty: boolean;
  save?: () => Promise<boolean>;
  discard?: () => void;
}
let changes: DocumentChanges | null = null;
let request: ((action: () => void, removing?: boolean) => void) | undefined;
export function getDocumentChanges() {
  return changes;
}
export function useDocumentChanges(value: DocumentChanges) {
  useEffect(() => {
    changes = value;
    return () => {
      if (changes === value) changes = null;
    };
  }, [value]);
}
export function setNavigationGuard(handler: typeof request) {
  request = handler;
}
export function withDocumentGuard(action: () => void, removing = false) {
  if (changes?.dirty && request) request(action, removing);
  else action();
}
