import 'server-only';
import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Platform details for running LibreOffice (`soffice`). Pure apart from the
 * default `exists` check — unit tested for Linux, macOS and Windows.
 */

/** Standard install locations, checked in order when LIBREOFFICE_PATH=auto. */
export function sofficeCandidates(platform: NodeJS.Platform, env: NodeJS.ProcessEnv): string[] {
  if (platform === 'win32') {
    const roots = [
      env.ProgramFiles,
      env['ProgramFiles(x86)'],
      'C:\\Program Files',
      'C:\\Program Files (x86)',
    ];
    return [...new Set(roots.filter(Boolean))].map((root) =>
      path.win32.join(root!, 'LibreOffice', 'program', 'soffice.exe'),
    );
  }
  if (platform === 'darwin') return ['/Applications/LibreOffice.app/Contents/MacOS/soffice'];
  return [
    '/usr/bin/soffice',
    '/usr/bin/libreoffice',
    '/usr/local/bin/soffice',
    '/usr/lib/libreoffice/program/soffice',
    '/opt/libreoffice/program/soffice',
    '/snap/bin/libreoffice',
  ];
}

/**
 * The soffice binary to use: the configured path, or with `auto` the first
 * standard install found on this machine. Null when nothing usable is set.
 */
export function resolveSoffice(
  configured: string | undefined,
  {
    platform = process.platform,
    env = process.env,
    exists = existsSync,
  }: { platform?: NodeJS.Platform; env?: NodeJS.ProcessEnv; exists?: (p: string) => boolean } = {},
): string | null {
  const value = configured?.trim().replace(/^"(.*)"$/, '$1');
  if (!value) return null;
  if (value.toLowerCase() !== 'auto') return value;
  return sofficeCandidates(platform, env).find((p) => exists(p)) ?? null;
}

/**
 * The child process environment: only what LibreOffice needs, never the app's
 * secrets. Windows programs also need SystemRoot and a temp folder; everything
 * writable points into the conversion's own temporary directory.
 */
export function sofficeEnv(
  platform: NodeJS.Platform,
  env: NodeJS.ProcessEnv,
  dir: string,
): NodeJS.ProcessEnv {
  if (platform === 'win32') {
    return {
      NODE_ENV: env.NODE_ENV,
      PATH: env.PATH ?? env.Path ?? '',
      SystemRoot: env.SystemRoot ?? 'C:\\Windows',
      windir: env.windir ?? env.SystemRoot ?? 'C:\\Windows',
      TEMP: dir,
      TMP: dir,
      USERPROFILE: dir,
      APPDATA: dir,
      LOCALAPPDATA: dir,
    };
  }
  return {
    NODE_ENV: env.NODE_ENV,
    PATH: env.PATH ?? '/usr/bin:/bin',
    HOME: dir,
    TMPDIR: dir,
    LANG: 'C.UTF-8',
  };
}

/**
 * How to stop a conversion and everything it started: `soffice` launches
 * `soffice.bin`, so POSIX kills the whole process group and Windows kills the
 * process tree.
 */
export function stopCommand(
  platform: NodeJS.Platform,
  pid: number,
): { kind: 'group'; pid: number } | { kind: 'spawn'; file: string; args: string[] } {
  if (platform === 'win32')
    return { kind: 'spawn', file: 'taskkill', args: ['/pid', String(pid), '/T', '/F'] };
  return { kind: 'group', pid: -pid };
}
