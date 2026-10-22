import 'server-only';
import { AsyncLocalStorage } from 'node:async_hooks';
import type { DatabaseSync } from 'node:sqlite';
import { getAppDatabase } from '@/services/auth/instance';
import { ApiError } from '@/services/api/errors';
import { recordSecurityEvent } from '@/services/security/events';

/**
 * Privacy-safe usage telemetry for server work (admin dashboard: AI, jobs, tools). One row per request:
 * kind, tool, provider/model, outcome, duration, token counts, the account id when signed in. Never file
 * names, document text, prompts or answers. Collected from 2026-10-16 on; older history does not exist.
 * Without accounts (no database) nothing is recorded.
 */
export type UsageKind = 'ai' | 'convert' | 'process';

interface Pending {
  provider?: string;
  model?: string;
  inputTokens: number;
  outputTokens: number;
}

const current = new AsyncLocalStorage<Pending>();

/** Called by the AI providers after each model call, inside `trackUsage`. */
export function noteModelUsage(provider: string, model: string, inputTokens = 0, outputTokens = 0): void {
  const pending = current.getStore();
  if (!pending) return;
  pending.provider = provider;
  pending.model = model;
  pending.inputTokens += Math.max(0, Math.round(inputTokens) || 0);
  pending.outputTokens += Math.max(0, Math.round(outputTokens) || 0);
}

/** Runs `work` and records one usage_event for it, whatever the outcome. Recording never fails the request. */
export async function trackUsage<T>(
  event: { kind: UsageKind; tool: string; provider?: string; userId?: string | null; plan?: string | null },
  work: () => Promise<T>,
): Promise<T> {
  const pending: Pending = { provider: event.provider, inputTokens: 0, outputTokens: 0 };
  const started = Date.now();
  let outcome: 'ok' | 'error' = 'ok';
  let errorCode: string | null = null;
  try {
    return await current.run(pending, work);
  } catch (error) {
    outcome = 'error';
    errorCode =
      error instanceof ApiError
        ? error.code
        : error instanceof Error && error.name === 'AbortError'
          ? 'ABORTED'
          : 'INTERNAL';
    if (errorCode === 'INTERNAL' || errorCode === 'PROVIDER_ERROR' || errorCode === 'PROVIDER_REFUSED') {
      recordSecurityEvent('processing_error');
    }
    throw error;
  } finally {
    try {
      const db = await getAppDatabase();
      db?.prepare(
        `INSERT INTO usage_event (at, kind, tool, provider, model, outcome, error_code, duration_ms, input_tokens, output_tokens, user_id, plan)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ).run(
        started,
        event.kind,
        event.tool.slice(0, 60),
        pending.provider ?? null,
        pending.model ?? null,
        outcome,
        errorCode,
        Date.now() - started,
        pending.inputTokens,
        pending.outputTokens,
        event.userId ?? null,
        event.plan ?? null,
      );
    } catch {
      // Telemetry must never break a user's request.
    }
  }
}

/** Start of the calendar month (UTC) containing `now`, and of the next one: the AI allowance period. */
export function monthBounds(now = Date.now()): { start: number; next: number } {
  const d = new Date(now);
  return {
    start: Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1),
    next: Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1),
  };
}

/** AI tokens (read + written) this account used this calendar month (UTC), for the plan's allowance. */
export async function aiTokensThisMonth(userId: string, now = Date.now()): Promise<number> {
  const db = await getAppDatabase();
  return db ? aiTokensInMonth(db, userId, now) : 0;
}

export function aiTokensInMonth(db: DatabaseSync, userId: string, now = Date.now()): number {
  const row = db
    .prepare(
      "SELECT SUM(input_tokens + output_tokens) AS n FROM usage_event WHERE user_id = ? AND kind = 'ai' AND at >= ?",
    )
    .get(userId, monthBounds(now).start) as { n: number | null };
  return row.n ?? 0;
}

/** AI requests this account made today (UTC), for the fair-use cap. */
export async function aiRequestsToday(userId: string): Promise<number> {
  const db = await getAppDatabase();
  if (!db) return 0;
  const midnight = new Date();
  midnight.setUTCHours(0, 0, 0, 0);
  return (
    db
      .prepare("SELECT COUNT(*) AS n FROM usage_event WHERE user_id = ? AND kind = 'ai' AND at >= ?")
      .get(userId, midnight.getTime()) as { n: number }
  ).n;
}
