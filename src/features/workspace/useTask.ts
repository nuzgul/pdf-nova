'use client';

import { useCallback, useRef, useState } from 'react';
import { PdfTaskError } from '@/lib/pdf/client';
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
  const [state, setState] = useState<TaskState<R>>({ status: 'idle' });
  const runId = useRef(0);

  const run = useCallback(async (job: (step: (message: string) => void) => Promise<R>) => {
    const id = ++runId.current;
    const step = (message: string) => {
      if (runId.current === id) setState({ status: 'running', step: message });
    };
    step('Preparing…');
    try {
      const result = await job(step);
      if (runId.current === id) setState({ status: 'done', result });
      return result;
    } catch (err) {
      const message =
        err instanceof PdfTaskError || err instanceof PageRangeError || err instanceof UserFacingError
          ? err.message
          : 'Something went wrong while processing your file. Please try again.';
      if (runId.current === id) setState({ status: 'error', message });
      return undefined;
    }
  }, []);

  const reset = useCallback(() => {
    runId.current++;
    setState({ status: 'idle' });
  }, []);

  return { state, run, reset, running: state.status === 'running' };
}

/** Throw this from a job for a message that is safe to show as-is. */
export class UserFacingError extends Error {}
