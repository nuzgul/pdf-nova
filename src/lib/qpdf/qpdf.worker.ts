/// <reference lib="webworker" />
/**
 * Dedicated worker for qpdf (WASM). The module is compiled once per worker and
 * a fresh instance is created per command (see engine.ts). Files and passwords
 * stay in this worker; only results and user-facing messages are posted back.
 */
import createModule from '@neslinesli93/qpdf-wasm';
import type { QpdfInstance, QpdfLoader } from './engine';
import { inspect, protect, SecurityError, unlock } from './security';
import type { SecurityRequest, SecurityResponse } from './client';
import { withBasePath } from '@/config/base-path';

const wasmUrl = new URL(withBasePath('/vendor/qpdf/qpdf.wasm'), self.location.origin).href;
let compiled: Promise<WebAssembly.Module> | null = null;

function compile(): Promise<WebAssembly.Module> {
  compiled ??= WebAssembly.compileStreaming(fetch(wasmUrl))
    .catch(async () => WebAssembly.compile(await (await fetch(wasmUrl)).arrayBuffer()))
    .catch((error: unknown) => {
      compiled = null; // allow a retry after a network error
      throw error;
    });
  return compiled;
}

const load: QpdfLoader = async () => {
  const wasm = await compile();
  const factory = createModule as unknown as (options: object) => Promise<QpdfInstance>;
  // If instantiation fails (e.g. the browser cannot reserve memory for another WASM instance),
  // reject instead of leaving the module promise pending forever.
  let fail: (error: unknown) => void = () => {};
  const failed = new Promise<never>((_, reject) => (fail = reject));
  return Promise.race([
    factory({
      noInitialRun: true,
      locateFile: () => wasmUrl,
      instantiateWasm(
        imports: WebAssembly.Imports,
        done: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void,
      ) {
        WebAssembly.instantiate(wasm, imports).then((instance) => done(instance, wasm), fail);
        return {};
      },
    }),
    failed,
  ]);
};

// One command at a time: each run captures the console and holds its own WASM instance.
let queue: Promise<void> = Promise.resolve();
self.onmessage = (event: MessageEvent<SecurityRequest>) => {
  queue = queue.then(() => handle(event.data)).catch(() => {});
};

async function handle(request: SecurityRequest): Promise<void> {
  let response: SecurityResponse;
  try {
    if (request.op === 'inspect') {
      response = { id: request.id, ok: true, info: await inspect(load, request.bytes, request.password) };
    } else {
      const bytes =
        request.op === 'protect'
          ? await protect(load, request.bytes, request.options)
          : await unlock(load, request.bytes, request.password);
      response = { id: request.id, ok: true, bytes };
      self.postMessage(response, [bytes.buffer]);
      return;
    }
  } catch (error) {
    response =
      error instanceof SecurityError
        ? { id: request.id, ok: false, code: error.code, message: error.message }
        : {
            id: request.id,
            ok: false,
            code: 'ENGINE',
            message: 'The encryption engine could not start. Check your connection and try again.',
          };
  }
  self.postMessage(response);
}
