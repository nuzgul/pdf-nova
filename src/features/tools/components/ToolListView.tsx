'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import {
  ic_arrow_forward,
  ic_bolt,
  ic_cloud_upload,
  ic_play_arrow,
  ic_sync_alt,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';
import { loadToolIndex, type ToolIndexEntry } from '../tool-index-client';

const PROCESSING = {
  local: { d: ic_bolt, text: 'Runs in your browser' },
  hybrid: { d: ic_sync_alt, text: 'Browser + secure cloud' },
  cloud: { d: ic_cloud_upload, text: 'Secure cloud processing' },
} as const;

/**
 * Stitch "All Tools — List" view, rendered on demand from the static tool
 * index (the server-rendered grid already contains every crawlable link).
 */
export function ToolListView({
  query,
  tier,
  categories,
}: {
  query: string;
  tier: 'all' | 'free' | 'pro';
  categories: { id: string; name: string }[];
}) {
  const [entries, setEntries] = useState<ToolIndexEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadToolIndex()
      .then(setEntries)
      .catch(() => setFailed(true));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (entries ?? []).filter((e) => (tier === 'all' || e.tier === tier) && (!q || e.terms.includes(q)));
  }, [entries, query, tier]);

  if (failed)
    return (
      <p className="bg-surface-container-lowest text-body-md text-error rounded-2xl p-6">
        Could not load the list view.
      </p>
    );
  if (!entries)
    return (
      <div
        className="bg-surface-container-lowest h-96 animate-pulse rounded-2xl shadow-sm"
        aria-busy="true"
      />
    );
  if (filtered.length === 0) {
    return (
      <p className="bg-surface-container-lowest text-body-md text-on-surface-variant rounded-2xl p-8 text-center">
        No tools match your search.
      </p>
    );
  }

  return (
    <div className="bg-surface-container-lowest overflow-hidden rounded-2xl shadow-sm">
      <div
        aria-hidden="true"
        className="bg-surface-container-low text-label-sm text-on-surface-variant hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.6fr)_4rem_7rem] gap-3 px-4 py-3 font-semibold tracking-wide uppercase md:grid"
      >
        <span>Tool &amp; function</span>
        <span>Category</span>
        <span>Processing</span>
        <span>Tier</span>
        <span className="text-right">Action</span>
      </div>
      {categories.map((c) => {
        const rows = filtered.filter((e) => e.categoryId === c.id);
        if (rows.length === 0) return null;
        return (
          <ul key={c.id} aria-label={c.name}>
            {rows.map((e) => {
              const pro = e.tier === 'pro';
              const proc = PROCESSING[e.processing];
              return (
                <li
                  key={e.slug}
                  className="group border-surface-container-low hover:bg-surface relative grid grid-cols-[1fr_auto] items-center gap-3 border-b px-4 py-3 transition-colors md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.6fr)_4rem_7rem]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-surface-container-low text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">
                      <SvgIcon d={e.icon} size={20} />
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/${e.slug}`}
                        className="text-title-sm text-on-surface focus-visible:after:outline-primary-container after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2"
                      >
                        {e.name}
                      </Link>
                      <p className="text-body-sm text-on-surface-variant truncate">{e.summary}</p>
                    </div>
                  </div>
                  <span className="bg-surface-container-low text-label-sm text-on-surface-variant hidden w-fit rounded-lg px-2 py-1 md:inline-block">
                    {e.category.split(' ')[0]}
                  </span>
                  <span className="text-label-sm text-on-surface hidden flex-col gap-0.5 md:flex">
                    <span className="flex items-center gap-1">
                      <SvgIcon d={proc.d} size={14} className="text-tertiary" />
                      {proc.text}
                    </span>
                    <span className="text-on-surface-variant">
                      {e.available ? 'Available now' : 'Coming soon'}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'text-label-sm hidden w-fit rounded-md px-2 py-0.5 md:inline-block',
                      pro ? 'bg-primary-fixed text-primary' : 'bg-surface-container-low text-on-surface',
                    )}
                  >
                    {pro ? 'Pro' : 'Free'}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-label-md inline-flex items-center gap-1 justify-self-end rounded-xl px-3 py-1.5 font-semibold transition-colors',
                      pro
                        ? 'bg-primary-container text-on-primary group-hover:bg-secondary-container'
                        : 'bg-primary-fixed/50 text-primary group-hover:bg-primary-fixed',
                    )}
                  >
                    {pro ? 'Run' : 'Launch'} <SvgIcon d={pro ? ic_play_arrow : ic_arrow_forward} size={16} />
                  </span>
                </li>
              );
            })}
          </ul>
        );
      })}
    </div>
  );
}
