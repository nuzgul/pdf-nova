import 'server-only';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ApiError } from '@/services/api/errors';
import { sofficeEnv, stopCommand } from './soffice';
import { TARGET_TYPES, type ConversionProvider } from './types';

/** Longest a single conversion may run before LibreOffice is killed. */
const TIMEOUT_MS = 90_000;
/** LibreOffice is memory-hungry: run a few at once and queue the rest briefly. */
const MAX_RUNNING = 2;
const MAX_QUEUED = 8;

/**
 * Written into each run's fresh profile. `BlockUntrustedRefererLinks` stops
 * documents from fetching linked remote images (SSRF); macros are disabled.
 * Tested in libreoffice.test.ts. Other external links (DDE/OLE/data links) are
 * not covered by a setting, so run LibreOffice without outbound network in
 * production (see docs/BACKEND_REQUIRED.md).
 */
const HARDENED_PROFILE = `<?xml version="1.0" encoding="UTF-8"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry" xmlns:xs="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<item oor:path="/org.openoffice.Office.Common/Security/Scripting"><prop oor:name="BlockUntrustedRefererLinks" oor:op="fuse"><value>true</value></prop></item>
<item oor:path="/org.openoffice.Office.Common/Security/Scripting"><prop oor:name="MacroSecurityLevel" oor:op="fuse"><value>3</value></prop></item>
<item oor:path="/org.openoffice.Office.Common/Security/Scripting"><prop oor:name="DisableMacrosExecution" oor:op="fuse"><value>true</value></prop></item>
</oor:items>
`;

let running = 0;
const waiting: (() => void)[] = [];

async function acquire(): Promise<() => void> {
  if (running >= MAX_RUNNING) {
    if (waiting.length >= MAX_QUEUED)
      throw new ApiError('RATE_LIMITED', 'The converter is busy right now. Please try again in a minute.');
    await new Promise<void>((resolve) => waiting.push(resolve));
  }
  running++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    running--;
    waiting.shift()?.();
  };
}

class ConversionFailed extends Error {
  constructor(readonly timedOut: boolean) {
    super(timedOut ? 'timed out' : 'failed');
  }
}

/**
 * Run soffice so that it can be stopped completely: the `soffice` launcher
 * starts `soffice.bin`, so a timeout or cancel ends the whole process group
 * (POSIX) or process tree (Windows), not just the parent.
 */
function run(
  binary: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const windows = process.platform === 'win32';
    const child = spawn(binary, args, { env, detached: !windows, stdio: 'ignore', windowsHide: true });
    let timedOut = false;
    let exited = false;
    const stop = () => {
      if (!child.pid) return;
      const how = stopCommand(process.platform, child.pid);
      try {
        if (how.kind === 'group') process.kill(how.pid, 'SIGKILL');
        else if (!exited)
          spawn(how.file, how.args, { stdio: 'ignore', windowsHide: true }).on('error', () => {});
      } catch {
        // already gone
      }
    };
    const timer = setTimeout(() => {
      timedOut = true;
      stop();
    }, timeoutMs);
    const onAbort = () => stop();
    signal?.addEventListener('abort', onAbort, { once: true });
    const done = (error?: Error) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', onAbort);
      if (error) reject(error);
      else resolve();
    };
    child.once('error', () => done(new ConversionFailed(false)));
    child.once('exit', (code) => {
      // On POSIX the launcher can exit before soffice.bin; make sure nothing is left behind.
      if (!windows) stop();
      exited = true;
      if (timedOut) done(new ConversionFailed(true));
      else if (signal?.aborted) done(new DOMException('Cancelled', 'AbortError'));
      else if (code !== 0) done(new ConversionFailed(false));
      else done();
    });
  });
}

/**
 * LibreOffice (headless `soffice`) on this server — Word/Excel/PowerPoint → PDF.
 * Each conversion runs in its own temporary directory with a fresh, hardened
 * profile, under a timeout and a concurrency limit; the directory is deleted
 * afterwards whatever happens. The upload is written under a fixed name, so
 * the user's file name never reaches the file system or the command line.
 */
export function libreOfficeProvider(
  binary: string,
  { timeoutMs = TIMEOUT_MS }: { timeoutMs?: number } = {},
): ConversionProvider {
  return {
    id: 'libreoffice',
    supports(kind, target) {
      // HTML is excluded: it can reference remote resources by design.
      return target === 'pdf' && (kind === 'word' || kind === 'excel' || kind === 'powerpoint');
    },
    async convert({ bytes, name, target }, signal) {
      const extension = (path.extname(name).slice(1).toLowerCase() || 'bin').replace(/[^a-z0-9]/g, '');
      const release = await acquire();
      let dir: string | null = null;
      try {
        signal?.throwIfAborted();
        dir = await mkdtemp(path.join(tmpdir(), 'pdfnow-lo-'));
        const profile = path.join(dir, 'profile');
        const out = path.join(dir, 'out');
        await mkdir(path.join(profile, 'user'), { recursive: true });
        await mkdir(out);
        await writeFile(path.join(profile, 'user', 'registrymodifications.xcu'), HARDENED_PROFILE);
        const input = path.join(dir, `input.${extension}`);
        await writeFile(input, bytes);

        try {
          await run(
            binary,
            [
              '--headless',
              '--norestore',
              '--nolockcheck',
              '--nodefault',
              '--nofirststartwizard',
              `-env:UserInstallation=${pathToFileURL(profile).href}`,
              '--convert-to',
              'pdf',
              '--outdir',
              out,
              input,
            ],
            // Minimal environment: no app secrets are passed to the child process.
            sofficeEnv(process.platform, process.env, dir),
            timeoutMs,
            signal,
          );
        } catch (error) {
          if (!(error instanceof ConversionFailed)) throw error;
          console.error(`[conversion] libreoffice ${error.message}`);
          throw new ApiError(
            'PROVIDER_ERROR',
            error.timedOut
              ? 'This document took too long to convert. Try a smaller file.'
              : 'This document could not be converted.',
          );
        }

        const pdf = await readFile(path.join(out, 'input.pdf')).catch(() => null);
        if (!pdf || !new TextDecoder('latin1').decode(pdf.subarray(0, 1024)).includes('%PDF-')) {
          console.error('[conversion] libreoffice produced no PDF');
          throw new ApiError(
            'PROVIDER_REFUSED',
            'This document could not be converted. It may be damaged or password-protected.',
          );
        }
        return { bytes: new Uint8Array(pdf), ...TARGET_TYPES[target] };
      } finally {
        if (dir) await rm(dir, { recursive: true, force: true }).catch(() => {});
        release();
      }
    },
  };
}
