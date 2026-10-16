import 'server-only';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { getServerEnv } from '@/lib/env';
import { aiEngineInfo } from '@/services/ai/provider';
import { getPublicAuthInfo } from '@/services/auth/instance';
import { isBillingConfigured } from '@/services/billing';

/**
 * Real checks for the System Health page. Each check reports what it actually measured; a service that is not
 * configured says so instead of "operational". Provider checks call free metadata endpoints only (no model calls,
 * no cost) and report the HTTP status — never keys or response bodies.
 */
export type CheckState = 'ok' | 'degraded' | 'down' | 'not-configured';

export interface HealthCheck {
  name: string;
  state: CheckState;
  detail: string;
  ms?: number;
}

async function timed(name: string, url: string, init: RequestInit = {}): Promise<HealthCheck> {
  const started = Date.now();
  try {
    const res = await fetch(url, { ...init, signal: AbortSignal.timeout(5000), cache: 'no-store' });
    const ms = Date.now() - started;
    return {
      name,
      state: res.ok ? (ms > 3000 ? 'degraded' : 'ok') : 'down',
      detail: `HTTP ${res.status}`,
      ms,
    };
  } catch (error) {
    return {
      name,
      state: 'down',
      detail:
        error instanceof Error && error.name === 'TimeoutError' ? 'No answer within 5 s' : 'Unreachable',
      ms: Date.now() - started,
    };
  }
}

export async function runHealthChecks(
  db: DatabaseSync,
): Promise<{ checks: HealthCheck[]; build: Record<string, string> }> {
  const env = getServerEnv();
  const checks: HealthCheck[] = [];

  const started = Date.now();
  try {
    db.prepare('SELECT 1').get();
    const pages = db.prepare('PRAGMA page_count').get() as { page_count: number };
    const size = db.prepare('PRAGMA page_size').get() as { page_size: number };
    checks.push({
      name: 'Accounts database (SQLite)',
      state: 'ok',
      detail: `${((pages.page_count * size.page_size) / 1024 / 1024).toFixed(1)} MB`,
      ms: Date.now() - started,
    });
  } catch {
    checks.push({ name: 'Accounts database (SQLite)', state: 'down', detail: 'Query failed' });
  }

  const auth = getPublicAuthInfo();
  checks.push({
    name: 'Sign-in & email',
    state: auth.configured ? (auth.canSendEmail ? 'ok' : 'degraded') : 'not-configured',
    detail: auth.configured
      ? `Providers: ${['email', ...auth.providers].join(', ')} · email ${auth.canSendEmail ? 'configured' : 'NOT configured'}`
      : 'AUTH_SECRET not set',
  });

  const ai = aiEngineInfo();
  if (ai.provider === 'groq' && env.GROQ_API_KEY)
    checks.push(
      await timed('AI provider (Groq)', 'https://api.groq.com/openai/v1/models', {
        headers: { authorization: `Bearer ${env.GROQ_API_KEY}` },
      }),
    );
  else if (ai.provider === 'anthropic' && env.ANTHROPIC_API_KEY)
    checks.push(
      await timed('AI provider (Anthropic)', 'https://api.anthropic.com/v1/models?limit=1', {
        headers: { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      }),
    );
  else
    checks.push({
      name: 'AI provider',
      state: 'not-configured',
      detail: 'No ANTHROPIC_API_KEY or GROQ_API_KEY',
    });

  if (env.GOTENBERG_URL)
    checks.push(
      await timed('Document conversion (Gotenberg)', `${env.GOTENBERG_URL.replace(/\/$/, '')}/health`),
    );
  else
    checks.push({
      name: 'Document conversion (Gotenberg)',
      state: 'not-configured',
      detail: 'GOTENBERG_URL not set',
    });

  checks.push(
    env.PROCESSING_SERVICE_URL
      ? { name: 'Processing service', state: 'ok', detail: 'Configured (no health endpoint to call)' }
      : { name: 'Processing service', state: 'not-configured', detail: 'PROCESSING_SERVICE_URL not set' },
  );
  checks.push({
    name: 'Billing (Stripe)',
    state: isBillingConfigured() ? 'ok' : 'not-configured',
    detail: 'Checkout, subscriptions and webhooks are not built yet',
  });

  // Server work errors in the last 24 h (usage_event), as an error rate.
  const since = Date.now() - 86_400_000;
  const r = db
    .prepare("SELECT COUNT(*) AS n, SUM(outcome = 'error') AS e FROM usage_event WHERE at >= ?")
    .get(since) as { n: number; e: number | null };
  const rate = r.n ? (r.e ?? 0) / r.n : 0;
  checks.push({
    name: 'Server jobs, last 24 h',
    state: r.n === 0 ? 'ok' : rate > 0.2 ? 'down' : rate > 0.05 ? 'degraded' : 'ok',
    detail: r.n
      ? `${r.n} requests, ${r.e ?? 0} errors (${(rate * 100).toFixed(1)}%)`
      : 'No server jobs recorded',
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
      'Build ID': buildId,
      Node: process.version,
      'Started at': new Date(Date.now() - process.uptime() * 1000).toISOString(),
      Environment: env.NODE_ENV,
    },
  };
}
