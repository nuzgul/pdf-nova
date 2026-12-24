import { afterEach, describe, expect, it, vi } from 'vitest';
import { createOcrEngine } from './tesseract';

/** Stand-in OCR worker: answers `initialize`, and each `recognize` with the next scripted outcome. */
function stubWorkers(scripts: ('ok' | 'crash')[][]) {
  const workers: { terminated: boolean }[] = [];
  class FakeWorker {
    onmessage: ((event: { data: unknown }) => void) | null = null;
    onerror: (() => void) | null = null;
    onmessageerror: (() => void) | null = null;
    terminated = false;
    private readonly script = scripts[workers.length] ?? [];
    constructor() {
      workers.push(this);
    }
    postMessage({ id, operation }: { id: number; operation: string }) {
      queueMicrotask(() => {
        if (this.terminated) return;
        if (operation === 'initialize') return this.onmessage?.({ data: { id, result: null } });
        const outcome = this.script.shift() ?? 'crash';
        this.onmessage?.({
          data: outcome === 'ok' ? { id, result: { text: `page ${id}` } } : { failed: true },
        });
      });
    }
    terminate() {
      this.terminated = true;
    }
  }
  vi.stubGlobal('Worker', FakeWorker);
  return workers;
}

afterEach(() => vi.unstubAllGlobals());

const page = (engine: Awaited<ReturnType<typeof createOcrEngine>>) =>
  engine.recognize(new Blob(), 10, 10, 300).then(
    () => 'done',
    () => 'failed',
  );

describe('OCR engine', () => {
  it('fails the page an engine crash happened on, then carries on with a fresh engine', async () => {
    const workers = stubWorkers([
      ['ok', 'crash'],
      ['ok', 'ok'],
    ]);
    const engine = await createOcrEngine(['eng']);
    expect([await page(engine), await page(engine), await page(engine), await page(engine)]).toEqual([
      'done',
      'failed',
      'done',
      'done',
    ]);
    expect(workers).toHaveLength(2);
    expect(workers[0].terminated).toBe(true);
    await engine.terminate();
    expect(workers[1].terminated).toBe(true);
  });

  it('restarts at most once, so an engine that keeps failing does not reload page after page', async () => {
    const workers = stubWorkers([['crash'], ['crash'], ['ok']]);
    const engine = await createOcrEngine(['eng']);
    expect([await page(engine), await page(engine), await page(engine)]).toEqual([
      'failed',
      'failed',
      'failed',
    ]);
    expect(workers).toHaveLength(2);
  });

  it('does not restart after a cancel', async () => {
    const workers = stubWorkers([['ok'], ['ok']]);
    const controller = new AbortController();
    const engine = await createOcrEngine(['eng'], undefined, controller.signal);
    controller.abort();
    expect(await page(engine)).toBe('failed');
    expect(workers).toHaveLength(1);
  });
});
