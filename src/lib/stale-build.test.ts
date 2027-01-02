import { afterEach, describe, expect, it, vi } from 'vitest';
import { isChunkLoadError, reloadForStaleBuild, staleBuildReloadDue } from './stale-build';

const chunkError = Object.assign(
  new Error('Failed to load chunk /_next/static/chunks/1j5v-o-mrnkct.js from module 1'),
  {
    name: 'ChunkLoadError',
  },
);

describe('stale build after a deploy', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('recognises chunk load failures only', () => {
    expect(isChunkLoadError(chunkError)).toBe(true);
    expect(isChunkLoadError(new TypeError('Failed to fetch dynamically imported module: /x.js'))).toBe(true);
    expect(isChunkLoadError(new TypeError("Cannot read properties of undefined (reading 'x')"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });

  it('reloads once, then lets the error page show while the files are still missing', () => {
    const store = new Map<string, string>();
    const reload = vi.fn();
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
    vi.stubGlobal('window', { location: { reload } });

    expect(staleBuildReloadDue(new Error('boom'), 1_000_000)).toBe(false);
    expect(staleBuildReloadDue(chunkError, 1_000_000)).toBe(true);
    reloadForStaleBuild(1_000_000);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(staleBuildReloadDue(chunkError, 1_010_000)).toBe(false); // 10 s later: no loop
    expect(staleBuildReloadDue(chunkError, 1_040_000)).toBe(true); // a later deploy: reload again
  });

  it('never reloads without storage (no loop guard)', () => {
    expect(staleBuildReloadDue(chunkError)).toBe(false);
  });
});
