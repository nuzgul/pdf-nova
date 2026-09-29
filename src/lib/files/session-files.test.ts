import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/preferences/preferences', () => ({ getPreferences: () => ({ sessionFiles: true }) }));

const {
  recordSessionFiles,
  removeSessionFiles,
  clearSessionFiles,
  setSessionPageCount,
  getSessionFiles,
  SESSION_LIMITS,
} = await import('./session-files');

const file = (name: string, size = 10) => new File([new Uint8Array(size)], name, { type: 'application/pdf' });

describe('session files', () => {
  afterEach(() => clearSessionFiles());

  it('records newest first and skips duplicates', () => {
    const a = file('a.pdf');
    recordSessionFiles([a], 'opened', 'merge-pdf');
    recordSessionFiles([a, file('b.pdf')], 'opened', 'split-pdf');
    const list = getSessionFiles();
    expect(list.map((e) => e.file.name)).toEqual(['b.pdf', 'a.pdf']);
    expect(list[1].tool).toBe('merge-pdf');
  });

  it('updates page counts and removes entries', () => {
    const a = file('a.pdf');
    recordSessionFiles([a], 'created', 'compress-pdf');
    setSessionPageCount(a, 4);
    let list = getSessionFiles();
    expect(list[0].pageCount).toBe(4);
    removeSessionFiles([list[0].id]);
    list = getSessionFiles();
    expect(list).toHaveLength(0);
  });

  it('caps the number of files kept in memory', () => {
    recordSessionFiles(
      Array.from({ length: SESSION_LIMITS.files + 5 }, (_, i) => file(`f${i}.pdf`)),
      'opened',
      'merge-pdf',
    );
    const list = getSessionFiles();
    expect(list).toHaveLength(SESSION_LIMITS.files);
    expect(list[0].file.name).toBe(`f${SESSION_LIMITS.files + 4}.pdf`);
  });
});
