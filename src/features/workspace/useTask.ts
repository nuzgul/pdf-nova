'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '@/i18n/client';
import { cancelPdfTasks, PdfTaskError } from '@/lib/pdf/client';
import { PageRangeError } from '@/lib/pdf/ranges';

export type TaskState<R> =
  | { status: 'idle' }
  | { status: 'running'; step: string }
  | { status: 'done'; result: R }
  | { status: 'error'; message: string };

/**
 * Runs a local processing job with step messages and user-safe errors.
 * Only errors we created (PdfTaskError / PageRangeError / UserFacingError)
 * are shown verbatim; anything else gets a generic message.
 */
export function useTask<R>() {
  const { preparing, genericError } = useI18n().m.workspace.task;
  const [state, setState] = useState<TaskState<R>>({ status: 'idle' });
  const runId = useRef(0);

  const controller = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      if (controller.current) {
        controller.current.abort();
        cancelPdfTasks();
      }
    },
    [],
  );

  const run = useCallback(
    async (job: (step: (message: string) => void, signal: AbortSignal) => Promise<R>) => {
      const id = ++runId.current;
      controller.current?.abort();
      const abort = new AbortController();
      controller.current = abort;
      const step = (message: string) => {
        if (runId.current === id) setState({ status: 'running', step: message });
      };
      step(preparing);
      try {
        const result = await job(step, abort.signal);
        if (abort.signal.aborted) return undefined;
        if (runId.current === id) setState({ status: 'done', result });
        return result;
      } catch (err) {
        if (abort.signal.aborted || (err instanceof PdfTaskError && err.code === 'CANCELLED'))
          return undefined;
        const message =
          err instanceof PdfTaskError || err instanceof PageRangeError || err instanceof UserFacingError
            ? err.message
            : genericError;
        if (runId.current === id) setState({ status: 'error', message });
        return undefined;
      } finally {
        if (controller.current === abort) controller.current = null;
      }
    },
    [preparing, genericError],
  );

  const reset = useCallback(() => {
    runId.current++;
    if (controller.current) {
      controller.current.abort();
      controller.current = null;
      cancelPdfTasks();
    }
    setState({ status: 'idle' });
  }, []);

  /** Stop the running job: aborts requests/loops watching the signal and stops the PDF engine. */
  const cancel = useCallback(() => {
    runId.current++;
    controller.current?.abort();
    controller.current = null;
    cancelPdfTasks();
    setState({ status: 'idle' });
  }, []);

  return { state, run, reset, cancel, running: state.status === 'running' };
}

/** Throw this from a job for a message that is safe to show as-is. */
export class UserFacingError extends Error {}
