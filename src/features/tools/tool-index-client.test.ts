import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadToolIndex } from './tool-index-client';

afterEach(() => vi.unstubAllGlobals());

describe('loadToolIndex', () => {
  it('retries after a rejected fetch instead of caching the failure', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('offline'))
      .mockResolvedValueOnce({ ok: true, json: async () => [{ slug: 'merge-pdf' }] });
    vi.stubGlobal('fetch', fetchMock);
    await expect(loadToolIndex('en')).rejects.toThrow('offline');
    await expect(loadToolIndex('en')).resolves.toEqual([{ slug: 'merge-pdf' }]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await loadToolIndex('en'); // success stays cached
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
