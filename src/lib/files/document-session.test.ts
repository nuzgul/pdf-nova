import { afterEach, describe, expect, it, vi } from 'vitest';

/** The part of IndexedDB document-session.ts uses, in memory. `failPuts`: keys whose writes fail (storage full). */
function fakeIndexedDB(data = new Map<string, unknown>()) {
  const failPuts = new Set<string>();
  const db = {
    transaction() {
      const tx: Record<string, ((...args: unknown[]) => void) | unknown> = {};
      const finish = (fn: () => void) =>
        setTimeout(() => {
          try {
            fn();
            (tx.oncomplete as () => void)?.();
          } catch (error) {
            tx.error = error;
            (tx.onabort as () => void)?.();
          }
        });
      tx.objectStore = () => ({
        get(key: string) {
          const req: { result?: unknown } = {};
          finish(() => (req.result = data.get(key)));
          return req;
        },
        put(value: unknown, key: string) {
          finish(() => {
            if (failPuts.has(key)) throw new Error('QuotaExceededError');
            data.set(key, value);
          });
          return {};
        },
        delete(key: string) {
          finish(() => data.delete(key));
          return {};
        },
      });
      return tx;
    },
    close() {},
  };
  const indexedDB = {
    open() {
      const req: { result: typeof db; onsuccess?: () => void } = { result: db };
      setTimeout(() => req.onsuccess?.());
      return req;
    },
  };
  return { indexedDB, data, failPuts };
}

/** A fresh copy of the module (a new tab, or the same tab after a reload) on `data`. */
async function load(data?: Map<string, unknown>) {
  vi.resetModules();
  const idb = fakeIndexedDB(data);
  vi.stubGlobal('indexedDB', idb.indexedDB);
  vi.stubGlobal('window', new EventTarget());
  return { idb, session: await import('./document-session') };
}

const pdf = (name: string) => new File(['%PDF-1.7'], name, { type: 'application/pdf' });
const HOUR = 60 * 60 * 1000;

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('document session records', () => {
  it('rewrites the records another tab removed, so a reload still restores the work (ED-3)', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: ['first'], saved: [] });
    expect([...idb.data.keys()].sort()).toEqual(['active', 'draft', 'draft-base']);
    // Another tab opened another PDF tool: getActiveDocumentFor there removed every record.
    idb.data.clear();
    await session.saveDraft({ base: file, objects: ['first', 'second'], saved: [] });
    const id = session.getActiveDocument()!.id;
    expect(idb.data.get('active')).toMatchObject({ id, tool: 'pdf-editor' });
    expect(idb.data.get('draft-base')).toEqual({ id, base: 'original' });

    const reloaded = (await load(idb.data)).session;
    await reloaded.restoreDocumentSession();
    expect(reloaded.getActiveDocument()?.id).toBe(id);
    expect(reloaded.getDraft()).toMatchObject({ id, objects: ['first', 'second'], base: file });
  });

  it('keeps the storage warning until the failed record is stored, and retries it (ED-4)', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    const base = pdf('flattened.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    idb.failPuts.add('draft-base');
    await session.saveDraft({ base, objects: ['first'], saved: [] });
    // The small objects record was stored; the file was not, so the warning stays.
    expect(idb.data.has('draft')).toBe(true);
    expect(session.getDocumentSessionError()).toBe('storageFull');
    await session.saveDraft({ base, objects: ['first', 'second'], saved: [] });
    expect(session.getDocumentSessionError()).toBe('storageFull');

    idb.failPuts.clear();
    await session.saveDraft({ base, objects: ['first', 'second', 'third'], saved: [] });
    expect(idb.data.get('draft-base')).toMatchObject({ base });
    expect(session.getDocumentSessionError()).toBeNull();
  });

  it('extends the 24 h recovery while the work keeps being written (ED-13)', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const start = Date.now();
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    vi.setSystemTime(start + HOUR);
    await session.saveDraft({ base: file, objects: ['first'], saved: [] });
    // Still most of a day left: the record holding the files is not rewritten.
    expect((idb.data.get('active') as { expiresAt: number }).expiresAt).toBe(start + 24 * HOUR);
    vi.setSystemTime(start + 20 * HOUR);
    await session.saveDraft({ base: file, objects: ['first', 'second'], saved: [] });
    expect((idb.data.get('active') as { expiresAt: number }).expiresAt).toBe(start + 44 * HOUR);

    // A day after opening, a reload still brings the work back.
    vi.setSystemTime(start + 30 * HOUR);
    const reloaded = (await load(idb.data)).session;
    await reloaded.restoreDocumentSession();
    expect(reloaded.getDraft()).toMatchObject({ objects: ['first', 'second'] });
  });

  it('Close Document removes draft records this tab did not load (PDF-12)', async () => {
    const data = new Map<string, unknown>();
    const { session: first } = await load(data);
    const file = pdf('a.pdf');
    await first.openActiveDocument(file, 'pdf-editor');
    // A draft left by an older document: its id does not match, so the restore ignores it.
    data.set('draft', { id: 'older', objects: ['old'], saved: [] });
    data.set('draft-base', { id: 'older', base: pdf('older.pdf') });

    const { session } = await load(data);
    await session.restoreDocumentSession();
    expect(session.getActiveDocument()).not.toBeNull();
    expect(session.getDraft()).toBeNull();
    await session.closeActiveDocument();
    expect([...data.keys()]).toEqual([]);
  });
});
