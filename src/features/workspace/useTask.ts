'use client';

import { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { reportLimit, reportToolRun, ToolRunContext } from '@/features/analytics/beacon';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { useScopedMessages } from '@/i18n/workspace';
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
 * are shown (translated when they carry a message key); anything else gets a generic message.
 */
export function useTask<R>() {
  const { locale, m } = useI18n();
  const { preparing, genericError } = m.workspace.task;
  // Errors shown here carry their English message: no English dictionary needed as a fallback.
  const errors = useScopedMessages('errors');
  const [state, setState] = useState<TaskState<R>>({ status: 'idle' });
  const runId = useRef(0);
  const tool = useContext(ToolRunContext);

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
        if (runId.current === id) {
          setState({ status: 'done', result });
          reportToolRun(tool, 'ok');
        }
        return result;
      } catch (err) {
        if (abort.signal.aborted || (err instanceof PdfTaskError && err.code === 'CANCELLED'))
          return undefined;
        const message =
          err instanceof PdfTaskError || err instanceof PageRangeError || err instanceof UserFacingError
            ? errorText(err, errors, locale)
            : genericError;
        if (runId.current === id) {
          setState({ status: 'error', message });
          // A plan refusal (Pro tool, plan file size, daily AI cap) is counted as a limit, not a failed run.
          if (!reportLimit(tool, err)) reportToolRun(tool, 'error');
        }
        return undefined;
      } finally {
        if (controller.current === abort) controller.current = null;
      }
    },
    [preparing, genericError, errors, locale, tool],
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

/** Throw this from a job for a message that is safe to show as-is (already in the page language). */
export class UserFacingError extends Error {}
