import { describe, expect, it } from 'vitest';
import { resolveSoffice, sofficeEnv, stopCommand } from './soffice';

const WIN = 'C:\\Program Files\\LibreOffice\\program\\soffice.exe';

describe('soffice platform details', () => {
  it('uses the configured path, or finds a standard install with "auto"', () => {
    const none = () => false;
    expect(resolveSoffice(undefined)).toBeNull();
    expect(resolveSoffice('  ')).toBeNull();
    expect(resolveSoffice('/opt/lo/soffice', { exists: none })).toBe('/opt/lo/soffice');
    // Quotes copied from Windows Explorer are tolerated.
    expect(resolveSoffice(`"${WIN}"`, { exists: none })).toBe(WIN);
    expect(
      resolveSoffice('auto', {
        platform: 'win32',
        env: { NODE_ENV: 'development', ProgramFiles: 'C:\\Program Files' },
        exists: (p) => p === WIN,
      }),
    ).toBe(WIN);
    expect(
      resolveSoffice('AUTO', {
        platform: 'darwin',
        env: { NODE_ENV: 'development' },
        exists: (p) => p.startsWith('/Applications/'),
      }),
    ).toBe('/Applications/LibreOffice.app/Contents/MacOS/soffice');
    expect(
      resolveSoffice('auto', {
        platform: 'linux',
        env: { NODE_ENV: 'production' },
        exists: (p) => p === '/usr/lib/libreoffice/program/soffice',
      }),
    ).toBe('/usr/lib/libreoffice/program/soffice');
    expect(resolveSoffice('auto', { platform: 'linux', env: { NODE_ENV: 'test' }, exists: none })).toBeNull();
  });

  it('passes only what LibreOffice needs, with temp folders inside the conversion directory', () => {
    const secrets = { NODE_ENV: 'production' as const, ANTHROPIC_API_KEY: 'secret', PATH: '/usr/bin' };
    const posix = sofficeEnv('linux', secrets, '/tmp/run1');
    expect(posix).toEqual({
      NODE_ENV: 'production',
      PATH: '/usr/bin',
      HOME: '/tmp/run1',
      TMPDIR: '/tmp/run1',
      LANG: 'C.UTF-8',
    });
    const win = sofficeEnv(
      'win32',
      { ...secrets, SystemRoot: 'C:\\Windows', PATH: 'C:\\Windows\\system32' },
      'C:\\Temp\\run1',
    );
    expect(win).toMatchObject({
      SystemRoot: 'C:\\Windows',
      TEMP: 'C:\\Temp\\run1',
      TMP: 'C:\\Temp\\run1',
      USERPROFILE: 'C:\\Temp\\run1',
    });
    expect(JSON.stringify([posix, win])).not.toContain('secret');
  });

  it('stops the whole process group on POSIX and the process tree on Windows', () => {
    expect(stopCommand('linux', 4321)).toEqual({ kind: 'group', pid: -4321 });
    expect(stopCommand('win32', 4321)).toEqual({
      kind: 'spawn',
      file: 'taskkill',
      args: ['/pid', '4321', '/T', '/F'],
    });
  });
});
