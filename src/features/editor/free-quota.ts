'use client';
import { useCallback, useEffect, useState } from 'react';
import { withBasePath } from '@/config/base-path';

/** Today's Edit PDF download allowance (limit null = unlimited: a paid plan, or the site has no limit). */
export interface EditQuota {
  used: number;
  limit: number | null;
}

const URL = '/api/usage/claim';

/** The visitor's allowance, read once when the editor opens; null while unknown. */
export function useEditQuota(enabled: boolean): [EditQuota | null, (q: EditQuota) => void] {
  const [quota, setQuota] = useState<EditQuota | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetch(withBasePath(URL), { credentials: 'same-origin', cache: 'no-store' })
      .then((r) => (r.ok ? (r.json() as Promise<EditQuota>) : null))
      .then((q) => {
        if (active && q) setQuota(q);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [enabled]);
  return [quota, useCallback((q: EditQuota) => setQuota(q), [])];
}

/**
 * Takes one download from today's free allowance on the server. A network or server failure lets the download
 * through: the limit must never cost anyone their work.
 */
export async function claimEditDownload(): Promise<EditQuota & { allowed: boolean }> {
  try {
    const response = await fetch(withBasePath(URL), {
      method: 'POST',
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!response.ok) return { allowed: true, used: 0, limit: null };
    return (await response.json()) as EditQuota & { allowed: boolean };
  } catch {
    return { allowed: true, used: 0, limit: null };
  }
}
