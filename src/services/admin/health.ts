import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { getServerEnv } from '@/lib/env';
import { aiEngineInfo } from '@/services/ai/provider';
import { getPublicAuthInfo } from '@/services/auth/instance';
import { billingMode, isBillingConfigured } from '@/services/billing';

/**
 * Real checks for the System Health page. Each check reports what it actually measured; a service that is not
 * configured says so instead of "operational". Provider checks call free metadata endpoints only (no model calls,
 * no cost) and report the HTTP status — never keys or response bodies. Checks carry stable ids and detail keys
 * (+ numbers/ids as params); the page translates them (admin-ops `health.checks` / `health.detail`).
 */
export type CheckState = 'ok' | 'degraded' | 'down' | 'not-configured';

type CheckId =
  'db' | 'auth' | 'aiGroq' | 'aiAnthropic' | 'ai' | 'gotenberg' | 'processing' | 'billing' | 'jobs';

type DetailKey =
  | 'httpStatus'
  | 'noAnswer'
  | 'unreachable'
  | 'dbSize'
  | 'queryFailed'
  | 'authEmailOn'
  | 'authEmailOff'
  | 'authNotSet'
  | 'noAiKey'
  | 'gotenbergNotSet'
  | 'processingConfigured'
  | 'processingNotSet'
  | 'billingTest'
  | 'billingLive'
  | 'billingNotSet'
  | 'jobsSummary'
  | 'jobsNone';

export interface CheckDetail {
  key: DetailKey;
  params?: Record<string, string | number>;
}

export interface HealthCheck {
  id: CheckId;
  state: CheckState;
  detail: CheckDetail;
  ms?: number;
}

async function timed(id: CheckId, url: string, init: RequestInit = {}): Promise<HealthCheck> {
  const started = Date.now();
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(5000), cache: 'no-store' });
    const ms = Date.now() - started;
    return {
      id,
      state: res.ok ? (ms > 3000 ? 'degraded' : 'ok') : 'down',
      detail: { key: 'httpStatus', params: { status: res.status } },
      ms,
    };
  } catch (error) {
    return {
      id,
      state: 'down',
      detail: {
        key: error instanceof Error && error.name === 'TimeoutError' ? 'noAnswer' : 'unreachable',
      },
      ms: Date.now() - started,
    };
  }
}

export interface BuildInfo {
  buildId: string;
  node: string;
  /** ISO time. */
  startedAt: string;
  environment: string;
}

export async function runHealthChecks(
  db: DatabaseSync,
): Promise<{ checks: HealthCheck[]; build: BuildInfo }> {
  const env = getServerEnv();
  const checks: HealthCheck[] = [];

  const started = Date.now();
  try {
    db.prepare('SELECT 1').get();
    const pages = db.prepare('PRAGMA page_count').get() as { page_count: number };
    const size = db.prepare('PRAGMA page_size').get() as { page_size: number };
    checks.push({
      id: 'db',
      state: 'ok',
      detail: { key: 'dbSize', params: { mb: (pages.page_count * size.page_size) / 1024 / 1024 } },
      ms: Date.now() - started,
    });
  } catch {
    checks.push({ id: 'db', state: 'down', detail: { key: 'queryFailed' } });
  }

  const auth = getPublicAuthInfo();
  checks.push({
    id: 'auth',
    state: auth.configured ? (auth.canSendEmail ? 'ok' : 'degraded') : 'not-configured',
    detail: auth.configured
      ? {
          key: auth.canSendEmail ? 'authEmailOn' : 'authEmailOff',
          params: { providers: ['email', ...auth.providers].join(', ') },
        }
      : { key: 'authNotSet' },
  });

  const ai = aiEngineInfo();
  if (ai.provider === 'groq' && env.GROQ_API_KEY)
    checks.push(
      await timed('aiGroq', 'https://api.groq.com/openai/v1/models', {
        headers: { authorization: `Bearer ${env.GROQ_API_KEY}` },
      }),
    );
  else if (ai.provider === 'anthropic' && env.ANTHROPIC_API_KEY)
    checks.push(
      await timed('aiAnthropic', 'https://api.anthropic.com/v1/models?limit=1', {
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      }),
    );
  else checks.push({ id: 'ai', state: 'not-configured', detail: { key: 'noAiKey' } });

  if (env.GOTENBERG_URL)
    checks.push(await timed('gotenberg', `${env.GOTENBERG_URL.replace(/\/$/, '')}/health`));
  else checks.push({ id: 'gotenberg', state: 'not-configured', detail: { key: 'gotenbergNotSet' } });

  checks.push(
    env.PROCESSING_SERVICE_URL
      ? { id: 'processing', state: 'ok', detail: { key: 'processingConfigured' } }
      : { id: 'processing', state: 'not-configured', detail: { key: 'processingNotSet' } },
  );
  checks.push({
    id: 'billing',
    state: isBillingConfigured() ? 'ok' : 'not-configured',
    detail: {
      key: !isBillingConfigured()
        ? 'billingNotSet'
        : billingMode() === 'live'
          ? 'billingLive'
          : 'billingTest',
    },
  });

  // Server work errors in the last 24 h (usage_event), as an error rate.
  const since = Date.now() - 86_400_000;
  const r = db
    .prepare("SELECT COUNT(*) AS n, SUM(outcome = 'error') AS e FROM usage_event WHERE at >= ?")
    .get(since) as { n: number; e: number | null };
  const rate = r.n ? (r.e ?? 0) / r.n : 0;
  checks.push({
    id: 'jobs',
    state: r.n === 0 ? 'ok' : rate > 0.2 ? 'down' : rate > 0.05 ? 'degraded' : 'ok',
    detail: r.n
      ? { key: 'jobsSummary', params: { requests: r.n, errors: r.e ?? 0, rate: rate * 100 } }
      : { key: 'jobsNone' },
  });

  let buildId = 'unknown';
  try {
    buildId = (await readFile(join(process.cwd(), '.next', 'BUILD_ID'), 'utf8')).trim();
  } catch {
    // Development server: no BUILD_ID file.
  }
  return {
    checks,
    build: {
      buildId,
      node: process.version,
      startedAt: new Date(Date.now() - process.uptime() * 1000).toISOString(),
      environment: env.NODE_ENV,
    },
  };
}
