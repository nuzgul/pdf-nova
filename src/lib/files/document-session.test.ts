import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * The part of IndexedDB document-session.ts uses, in memory. `failPuts`: key prefixes whose writes fail (storage
 * full). `puts`: every key written, in order.
 */
function fakeIndexedDB(data = new Map<string, unknown>()) {
  const failPuts = new Set<string>();
  const puts: string[] = [];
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
        getAllKeys() {
          const req: { result?: unknown } = {};
          finish(() => (req.result = [...data.keys()]));
          return req;
        },
        put(value: unknown, key: string) {
          finish(() => {
            if ([...failPuts].some((p) => key.startsWith(p))) throw new Error('QuotaExceededError');
            puts.push(key);
            // Like a browser: the record is a structured clone (shared objects inside it stay shared).
            let stored = value;
            try {
              stored = structuredClone(value);
            } catch {
              // a value Node cannot clone (a File inside it): kept as is
            }
            data.set(key, stored);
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
  return { indexedDB, data, failPuts, puts };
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

/** Byte arrays anywhere in `v`. */
const bytesIn = (v: unknown): Uint8Array[] =>
  v instanceof Uint8Array ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(bytesIn) : [];
const blobKeys = (data: Map<string, unknown>) => [...data.keys()].filter((k) => k.startsWith('blob:'));

describe('pictures and fonts of a draft (ED-14)', () => {
  const photo = new Uint8Array([1, 2, 3]);
  const font = new Uint8Array([4, 5]);
  const image = { id: 'i', type: 'image', x: 0, bytes: photo };
  const face = { id: 'f', bytes: font };
  const text = {
    id: 't',
    type: 'text',
    text: 'a',
    embeddedFont: face,
    source: { fonts: [{ standIn: face }] },
  };

  it('writes each one once across saves, and the objects record names them', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: [image, text], saved: [image] });
    await session.saveDraft({ base: file, objects: [image, { ...text, text: 'ab' }], saved: [image] });
    await session.saveDraft({
      base: file,
      objects: [
        { ...image, x: 5 },
        { ...text, text: 'abc' },
      ],
      saved: [image],
    });
    expect(idb.puts.filter((k) => k.startsWith('blob:'))).toHaveLength(2);
    expect(idb.puts.filter((k) => k === 'draft')).toHaveLength(3);
    expect(bytesIn(idb.data.get('draft'))).toEqual([]);

    const reloaded = await load(idb.data);
    await reloaded.session.restoreDocumentSession();
    const back = reloaded.session.getDraft()!;
    const [picture, line] = back.objects as [typeof image, typeof text];
    expect(picture).toMatchObject({ x: 5, bytes: photo });
    expect(line.embeddedFont.bytes).toEqual(font);
    expect(line.source.fonts[0].standIn.bytes).toBe(line.embeddedFont.bytes);
    // A save after the reload writes no bytes again; one without the picture removes its record.
    await reloaded.session.saveDraft({ base: back.base, objects: back.objects, saved: back.saved });
    expect(reloaded.idb.puts).toEqual(['draft']);
    await reloaded.session.saveDraft({ base: back.base, objects: [line], saved: [] });
    expect(blobKeys(idb.data)).toHaveLength(1);
    expect(bytesIn(idb.data.get(blobKeys(idb.data)[0]))).toEqual([font]);
  });

  it('keeps an object shared by the work and the saved revision shared after a reload (saved stays saved)', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: [image, text], saved: [image, text] });
    const reloaded = await load(idb.data);
    await reloaded.session.restoreDocumentSession();
    const back = reloaded.session.getDraft()!;
    const [objects, saved] = [back.objects, back.saved] as unknown[][];
    // The editor compares the two lists object by object: separate copies looked like unsaved changes.
    expect(objects[0]).toBe(saved[0]);
    expect(objects[1]).toBe(saved[1]);
  });

  it('restores a draft written with its bytes inline (before ED-14)', async () => {
    const data = new Map<string, unknown>();
    const file = pdf('a.pdf');
    const { session: first } = await load(data);
    await first.openActiveDocument(file, 'pdf-editor');
    const id = first.getActiveDocument()!.id;
    data.set('draft', { id, objects: [image], saved: [] });
    data.set('draft-base', { id, base: 'original' });

    const { idb, session } = await load(data);
    await session.restoreDocumentSession();
    const draft = session.getDraft()!;
    expect(draft).toMatchObject({ id, objects: [{ bytes: photo }], base: file });
    // Its next save moves the bytes to a record of their own.
    await session.saveDraft({ base: draft.base, objects: draft.objects, saved: draft.saved });
    expect(idb.puts).toEqual([expect.stringMatching(/^blob:/), 'draft']);
    expect(bytesIn(data.get('draft'))).toEqual([]);
  });

  it('Close Document and another tool remove the blob records', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: [image, text], saved: [] });
    expect(blobKeys(idb.data)).toHaveLength(2);
    await session.closeActiveDocument();
    expect([...idb.data.keys()]).toEqual([]);

    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: [image], saved: [] });
    expect(session.getActiveDocumentFor('compress-pdf')).toBeNull();
    await session.openActiveDocument(pdf('b.pdf'), 'compress-pdf'); // after the queued removals
    expect([...idb.data.keys()]).toEqual(['active']);
  });

  it('keeps the warning and the last draft while a picture cannot be stored, and retries it', async () => {
    const { idb, session } = await load();
    const file = pdf('a.pdf');
    await session.openActiveDocument(file, 'pdf-editor');
    await session.saveDraft({ base: file, objects: ['first'], saved: [] });
    idb.failPuts.add('blob:');
    await session.saveDraft({ base: file, objects: ['first', image], saved: [] });
    expect(session.getDocumentSessionError()).toBe('storageFull');
    // A draft naming a picture that is not stored could not be restored: the last one stays.
    expect(idb.data.get('draft')).toMatchObject({ objects: ['first'] });
    await session.saveDraft({ base: file, objects: ['first', image, 'second'], saved: [] });
    expect(session.getDocumentSessionError()).toBe('storageFull');

    idb.failPuts.clear();
    await session.saveDraft({ base: file, objects: ['first', image, 'third'], saved: [] });
    expect(session.getDocumentSessionError()).toBeNull();
    expect(blobKeys(idb.data)).toHaveLength(1);
    const reloaded = await load(idb.data);
    await reloaded.session.restoreDocumentSession();
    expect(reloaded.session.getDraft()).toMatchObject({ objects: ['first', { bytes: photo }, 'third'] });

    // A picture that failed and was then removed is no longer waited for.
    reloaded.idb.failPuts.add('blob:');
    const other = { ...image, bytes: new Uint8Array([7]) };
    await reloaded.session.saveDraft({ base: file, objects: [other], saved: [] });
    expect(reloaded.session.getDocumentSessionError()).toBe('storageFull');
    await reloaded.session.saveDraft({ base: file, objects: ['fourth'], saved: [] });
    expect(reloaded.session.getDocumentSessionError()).toBeNull();
    expect(blobKeys(idb.data)).toEqual([]);
  });
});
