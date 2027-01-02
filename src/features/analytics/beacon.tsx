'use client';

import { usePathname } from 'next/navigation';
import { createContext, useEffect } from 'react';
import { withBasePath } from '@/config/base-path';

/**
 * Cookieless first-party analytics beacons (docs/ANALYTICS.md). Nothing is stored in the browser; the body is
 * only the page path, where the visit came from (first page only), "tool X finished ok/with an error" or "tool X
 * was refused by the plan" — never files, names, text or options. Views and runs carry a random id so a resent
 * beacon is counted once.
 */
/** Set in the owner's/admins' own browsers (by any admin page): their visits are never sent. */
const EXCLUDED = 'pdfnova:analytics-excluded';

/** Marks this browser as an admin's own device; from then on it sends no analytics at all. */
export function excludeThisBrowser() {
  try {
    localStorage.setItem(EXCLUDED, '1');
  } catch {
    // Storage blocked (private mode): the server still skips signed-in admin accounts.
  }
}

function excluded() {
  try {
    return localStorage.getItem(EXCLUDED) === '1';
  } catch {
    return false;
  }
}

function send(body: object) {
  if (excluded()) return;
  void fetch(withBasePath('/api/analytics'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

/** The slug of the tool workspace on this page (set by ToolWorkspace); useTask reports its finished runs. */
export const ToolRunContext = createContext<string | null>(null);

/** One finished processing job; the random id lets the server ignore a resent beacon. */
export function reportToolRun(tool: string | null, outcome: 'ok' | 'error') {
  if (tool) send({ kind: 'run', id: crypto.randomUUID(), tool, outcome });
}

/**
 * If `error` is an API refusal because of the plan (see services/api/errors.ts and admin/enforce.ts), reports it
 * and returns true: a Pro tool for a Free user or guest, a file over the plan's size, the daily AI cap.
 */
export function reportLimit(tool: string | null, error: unknown): boolean {
  const { code, key } = (error ?? {}) as { code?: unknown; key?: unknown };
  const limit =
    code === 'UPGRADE_REQUIRED'
      ? 'upgrade'
      : code === 'PAYLOAD_TOO_LARGE' && key === 'api.fileTooLarge'
        ? 'file-size'
        : code === 'RATE_LIMITED' && key !== 'api.rateLimited'
          ? 'ai-daily'
          : null;
  if (!limit) return false;
  if (tool) send({ kind: 'limit', limit, tool });
  return true;
}

const SOURCE_KEY = 'pdfnova:landing-source';
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/** Host of this visit's landing source (utm_source, else the referrer), kept for the browser session; null if direct. */
export function landingSource(): string | null {
  try {
    const host = sessionStorage.getItem(SOURCE_KEY);
    return host && HOST.test(host) ? host : null;
  } catch {
    return null;
  }
}

function rememberSource(tag: string | null, referrer: string) {
  try {
    if (sessionStorage.getItem(SOURCE_KEY)) return;
    let host = tag && HOST.test(tag) ? tag : '';
    if (!host && referrer) host = new URL(referrer).hostname;
    host = host.toLowerCase().replace(/^www\./, '');
    if (HOST.test(host) && host !== location.hostname.replace(/^www\./, ''))
      sessionStorage.setItem(SOURCE_KEY, host.slice(0, 100));
  } catch {
    // Storage blocked or odd referrer: the visit just stays "direct" for later events.
  }
}

/** The upgrade prompt was shown ('paywall') or Buy was clicked ('buy'), with the tool and product it was about. */
export function reportFunnel(
  step: 'paywall' | 'buy',
  detail?: { tool?: string | null; product?: string | null },
) {
  try {
    send({
      kind: 'funnel',
      step,
      tool: detail?.tool || undefined,
      product: detail?.product || undefined,
      src: landingSource() ?? undefined,
    });
  } catch {
    // Never breaks the page.
  }
}

let landed = false;

/** One page view per client-side navigation; the first one also says where the visit came from. No admin pages. */
export function PageViewBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (/\/admin(\/|$)/.test(pathname)) return;
    if (!landed) rememberSource(new URLSearchParams(location.search).get('utm_source'), document.referrer);
    send(
      landed
        ? { kind: 'view', id: crypto.randomUUID(), path: pathname }
        : {
            kind: 'view',
            id: crypto.randomUUID(),
            path: pathname,
            landing: true,
            ref: document.referrer,
            // Our own links are labelled with the site they are posted on: apps open links without a referrer.
            src: new URLSearchParams(location.search).get('utm_source'),
          },
    );
    landed = true;
  }, [pathname]);
  return null;
}
