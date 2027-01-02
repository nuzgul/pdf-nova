/**
 * Minimal runner for qpdf compiled to WebAssembly (@neslinesli93/qpdf-wasm,
 * qpdf 12). Environment-agnostic: the caller supplies `load`, which creates a
 * fresh module instance (the browser worker compiles the WASM once and
 * re-instantiates it; tests load it from node_modules).
 *
 * A fresh instance per command keeps runs independent: Emscripten `callMain`
 * is meant to run once, and nothing from one document stays in the next run's
 * memory or virtual file system.
 */

export interface QpdfInstance {
  callMain(args: string[]): number;
  FS: {
    writeFile(path: string, data: Uint8Array): void;
    readFile(path: string): Uint8Array;
  };
}

export type QpdfLoader = () => Promise<QpdfInstance>;

export interface QpdfRun {
  /** qpdf exit status: 0 ok, 2 error, 3 ok with warnings. */
  code: number;
  /** stdout + stderr lines (never logged: they can mention the document). */
  lines: string[];
  output: Uint8Array | null;
}

export const INPUT = '/in.pdf';
export const OUTPUT = '/out.pdf';

/**
 * Run one qpdf command. The glue prints through `console.*` directly, so the
 * console is captured for the duration of the run (the worker is dedicated to
 * qpdf, so nothing else writes meanwhile) and never forwarded.
 */
export async function runQpdf(load: QpdfLoader, args: string[], input?: Uint8Array): Promise<QpdfRun> {
  const lines: string[] = [];
  const saved = { log: console.log, error: console.error, warn: console.warn };
  const capture = (...parts: unknown[]) => lines.push(parts.map(String).join(' '));
  console.log = console.error = console.warn = capture;
  try {
    const qpdf = await load();
    if (input) qpdf.FS.writeFile(INPUT, input);
    let code: number;
    try {
      code = qpdf.callMain(args);
    } catch (error) {
      const status = (error as { status?: unknown })?.status;
      code = typeof status === 'number' ? status : 2;
    }
    let output: Uint8Array | null = null;
    try {
      output = qpdf.FS.readFile(OUTPUT);
    } catch {
      // no output written
    }
    return { code, lines, output };
  } finally {
    Object.assign(console, saved);
  }
}
