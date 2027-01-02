import { mkdtemp, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTempStore } from './temp-store';

describe('temp store retention', () => {
  let dir: string;
  let clock: number;
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'pdfnow-test-'));
    clock = Date.now();
  });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it('stores, reads and removes files by random id', async () => {
    const store = createTempStore({ dir, ttlMs: 60_000, now: () => clock });
    const id = await store.put(new Uint8Array([1, 2, 3]));
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(await store.get(id)).toEqual(new Uint8Array([1, 2, 3]));
    await store.remove(id);
    expect(await store.get(id)).toBeNull();
  });

  it('treats files older than the TTL as gone', async () => {
    const store = createTempStore({ dir, ttlMs: 60_000, now: () => clock });
    const id = await store.put(new Uint8Array([9]));
    clock += 61_000;
    expect(await store.get(id)).toBeNull();
    expect(await readdir(dir)).toHaveLength(0);
  });

  it('sweeps expired files from disk', async () => {
    const store = createTempStore({ dir, ttlMs: 60_000, now: () => clock });
    await store.put(new Uint8Array([1]));
    await store.put(new Uint8Array([2]));
    expect(await store.sweepExpired()).toBe(0);
    clock += 61_000;
    expect(await store.sweepExpired()).toBe(2);
    expect(await readdir(dir)).toHaveLength(0);
  });

  it('rejects ids that could escape the storage directory', async () => {
    const store = createTempStore({ dir });
    await expect(store.remove('../etc/passwd')).rejects.toThrow('Invalid temp file id');
  });
});
