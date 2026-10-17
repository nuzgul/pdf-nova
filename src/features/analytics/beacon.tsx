'use client';

import { usePathname } from 'next/navigation';
import { createContext, useEffect } from 'react';
import { withBasePath } from '@/config/base-path';

/**
 * Cookieless first-party analytics beacons (docs/ANALYTICS.md). Nothing is stored in the browser; the body is
 * only "page /x was viewed" (path without query) or "tool X finished ok/with an error" — never files, names,
 * text or options. Each beacon has a random id so a resent one is counted once.
 */
function send(body: object) {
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

/** One page view per client-side navigation. Admin pages are not counted. */
export function PageViewBeacon() {
  const pathname = usePathname();
  useEffect(() => {
    if (!/\/admin(\/|$)/.test(pathname)) send({ kind: 'view', id: crypto.randomUUID(), path: pathname });
  }, [pathname]);
  return null;
}
