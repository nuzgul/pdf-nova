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
/**
 * Unsaved editor work on the active document (the editor only): the file it was made on and its objects, and the
 * objects as last saved, so a reload brings both back. `id` is the ActiveDocument's.
 */
export interface DocumentDraft {
  id: string;
  base: File;
  objects: unknown;
  saved: unknown;
}
const TTL = 24 * 60 * 60 * 1000;
/** Storage problem, shown by DocumentSessionGuard (text: `ui.documentGuard.<code>` in the client dictionary). */
type DocumentSessionError = 'storageFull' | 'recoveryUnavailable';
const EMPTY = {
  document: null as ActiveDocument | null,
  draft: null as DocumentDraft | null,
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
async function run<T>(mode: IDBTransactionMode, op: (store: IDBObjectStore) => IDBRequest) {
  const db = await database();
  try {
    return await new Promise<T | undefined>((resolve, reject) => {
      const tx = db.transaction('session', mode);
      const req = op(tx.objectStore('session'));
      tx.oncomplete = () => resolve(mode === 'readonly' ? req.result : undefined);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}
/**
 * Read (readonly) or write one record; null deletes it. 'active': ActiveDocument. A DocumentDraft is 'draft-base'
 * (its file, written once; 'original' when it is the active document's original), 'draft' (the objects, written
 * on every change) and a 'blob:' record for each picture or font in the objects (written once).
 */
function transaction<T>(mode: IDBTransactionMode, value?: T | null, key = 'active') {
  return run<T>(mode, (store) =>
    mode === 'readonly' ? store.get(key) : value ? store.put(value, key) : store.delete(key),
  );
}
async function storedKeys() {
  return new Set(((await run<IDBValidKey[]>('readonly', (store) => store.getAllKeys())) ?? []).map(String));
}

/**
 * The bytes of the draft's pictures and fonts (often megabytes) are records of their own, written once, which the
 * 'draft' record names as { [BLOB]: key }: a change copies and writes only the objects (ED-14). A key is given to
 * each byte array once (objects are never changed in place, so the same bytes keep the same array).
 */
const BLOB = 'blob:';
const blobKeys = new WeakMap<Uint8Array, string>();
type BlobRef = { [BLOB]: string };
const isRef = (v: unknown): v is BlobRef =>
  !!v && typeof v === 'object' && typeof (v as BlobRef)[BLOB] === 'string' && Object.keys(v).length === 1;
/** `value` with what `swap` replaces, copying only the objects and arrays on the way to a replaced part. */
// `memo`: an object reached twice (the same object in `objects` and `saved`) becomes ONE copy, as structured clone
// keeps it; separate copies made saved work look changed after a reload.
function replaced(value: unknown, swap: (v: unknown) => unknown, memo = new Map<object, unknown>()): unknown {
  const swapped = swap(value);
  if (swapped !== value || !value || typeof value !== 'object') return swapped;
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype) return value;
  if (memo.has(value)) return memo.get(value);
  memo.set(value, value); // a cycle points back at the original (none expected)
  let copy: Record<string, unknown> | undefined;
  for (const [k, v] of Object.entries(value)) {
    const to = replaced(v, swap, memo);
    if (to !== v)
      (copy ??= (Array.isArray(value) ? [...value] : { ...value }) as Record<string, unknown>)[k] = to;
  }
  memo.set(value, copy ?? value);
  return copy ?? value;
}
/** The objects with each byte array as a reference to its record, collected in `blobs`. */
function withRefs(value: unknown, blobs: Map<string, Uint8Array>, memo: Map<object, unknown>) {
  return replaced(
    value,
    (v) => {
      if (!(v instanceof Uint8Array)) return v;
      let key = blobKeys.get(v);
      if (!key) blobKeys.set(v, (key = BLOB + crypto.randomUUID()));
      blobs.set(key, v);
      return { [BLOB]: key };
    },
    memo,
  );
}
/**
 * A stored draft with its bytes back, or null when a record it names is missing. A draft with its bytes inline
 * (written before ED-14) comes back as it is.
 */
async function withBytes<T extends { objects: unknown; saved: unknown }>(draft: T): Promise<T | null> {
  const bytes = new Map<string, Uint8Array | undefined>();
  const find = (v: unknown) => {
    if (isRef(v)) bytes.set(v[BLOB], undefined);
    return v;
  };
  replaced(draft.objects, find);
  replaced(draft.saved, find);
  for (const key of bytes.keys()) {
    const value = await transaction<Uint8Array>('readonly', undefined, key);
    if (!(value instanceof Uint8Array)) return null;
    blobKeys.set(value, key);
    bytes.set(key, value);
  }
  const back = (v: unknown) => (isRef(v) ? bytes.get(v[BLOB]) : v);
  const memo = new Map<object, unknown>();
  return { ...draft, objects: replaced(draft.objects, back, memo), saved: replaced(draft.saved, back, memo) };
}
/** Remove the blob records `keep` does not name, and forget failed writes of ones no longer needed. */
async function dropBlobs(keep: ReadonlySet<string>, stored?: Set<string>) {
  stored ??= await storedKeys().catch(() => new Set<string>());
  for (const key of new Set([...stored, ...failed]))
    if (key.startsWith(BLOB) && !keep.has(key)) await write(null, key);
}
/** Records whose last write failed (storage full): the warning stays until they are stored; saveDraft retries. */
const failed = new Set<string>();
async function write<T>(value: T | null, key: string) {
  try {
    await transaction('readwrite', value, key);
    failed.delete(key);
    if (state.error && !failed.size) emit({ error: null });
  } catch {
    failed.add(key);
    emit({ error: 'storageFull' });
  }
}
function persist<T>(value: T | null, key = 'active') {
  writes = writes.then(() => write(value, key));
  return writes;
}
export function restoreDocumentSession() {
  if (!loading) {
    const started = generation;
    loading = (async () => {
      try {
        const saved = await transaction<ActiveDocument>('readonly');
        const stored = await transaction<Omit<DocumentDraft, 'base'>>('readonly', undefined, 'draft');
        const objects = stored && stored.id === saved?.id ? await withBytes(stored) : null;
        const kept = await transaction<{ id: string; base: File | 'original' }>(
          'readonly',
          undefined,
          'draft-base',
        );
        if (started !== generation) return;
        if (saved && saved.expiresAt > Date.now() && saved.committedDocument instanceof Blob) {
          const base = kept?.base === 'original' ? saved.originalDocument : kept?.base;
          const ours = objects?.id === saved.id && kept?.id === saved.id && base instanceof Blob;
          emit({ document: saved, draft: ours ? { ...objects, base } : null });
        } else if (saved) {
          await transaction('readwrite', null);
          await transaction('readwrite', null, 'draft');
          await transaction('readwrite', null, 'draft-base');
          for (const key of await storedKeys())
            if (key.startsWith(BLOB)) await transaction('readwrite', null, key);
        }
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
/** The storage problem DocumentSessionGuard shows (it reads it through useActiveDocument). */
export function getDocumentSessionError() {
  return state.error;
}
/** The editor's unsaved work on the active document, when there is some (see DocumentDraft). */
export function getDraft() {
  return state.draft?.id === state.document?.id ? state.draft : null;
}
/** Keep the editor's work on the active document, so a reload or a crash does not lose it. */
export function saveDraft({ base, objects, saved }: Omit<DocumentDraft, 'id'>) {
  const document = state.document;
  if (!document) return Promise.resolve();
  const { id } = document;
  const previous = state.draft;
  state = { ...state, draft: { id, base, objects, saved } };
  const newBase = previous?.id !== id || previous.base !== base;
  writes = writes.then(async () => {
    // The file once (the original by reference), pictures and fonts once, the objects on every change. A record
    // another tab removed (it opened another tool: getActiveDocumentFor) or whose write failed is written again,
    // so a reload or a crash still brings this tab's work back.
    const stored = await storedKeys().catch(() => new Set<string>());
    const missing = (key: string) => failed.has(key) || !stored.has(key);
    let current = state.document;
    if (current?.id === id) {
      // Work written keeps the document for another day, however long the tab stays open. The record holds the
      // files, so it is rewritten for that only once half its time has passed.
      const renew = current.expiresAt - Date.now() < TTL / 2;
      if (renew) {
        current = { ...current, expiresAt: Date.now() + TTL };
        emit({ document: current });
      }
      if (renew || missing('active')) await write(current, 'active');
      if (newBase || missing('draft-base'))
        await write({ id, base: base === document.originalDocument ? 'original' : base }, 'draft-base');
    }
    const blobs = new Map<string, Uint8Array>();
    const memo = new Map<object, unknown>();
    const draft = { id, objects: withRefs(objects, blobs, memo), saved: withRefs(saved, blobs, memo) };
    for (const [key, bytes] of blobs) if (missing(key)) await write(bytes, key);
    // A draft naming bytes that are not stored could not be brought back: the last one stays until they are.
    if ([...blobs.keys()].some((key) => failed.has(key))) return;
    await write(draft, 'draft');
    if (!failed.has('draft')) await dropBlobs(new Set(blobs.keys()), stored);
  });
  return writes;
}
/** Remove the draft records, also ones this tab did not load (a superseded or mismatched restore). */
function dropDraft() {
  state = { ...state, draft: null };
  void persist(null, 'draft');
  void persist(null, 'draft-base');
  writes = writes.then(() => dropBlobs(new Set()));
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
  dropDraft();
  emit({ document: null });
  void persist(null);
  return null;
}
export function openActiveDocument(file: File, tool: string) {
  const current = state.document;
  if (
    current &&
    (current.committedDocument === file || current.originalDocument === file || state.draft?.base === file)
  ) {
    if (current.tool !== tool) {
      const document = { ...current, tool };
      emit({ document });
      return persist(document);
    }
    return Promise.resolve();
  }
  generation++;
  dropDraft();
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
  dropDraft();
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
  /** A revision saved on this device but never downloaded: leaving the tool or closing the document removes it. */
  undownloaded?: boolean;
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
/** Work that leaving the tool or closing the document would lose (the unsaved-changes prompt asks first). */
export function hasWorkToProtect() {
  return Boolean(changes?.dirty || changes?.undownloaded);
}
export function setNavigationGuard(handler: typeof request) {
  request = handler;
}
export function withDocumentGuard(action: () => void, removing = false) {
  if (hasWorkToProtect() && request) request(action, removing);
  else action();
}
