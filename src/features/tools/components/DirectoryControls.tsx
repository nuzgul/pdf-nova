'use client';

import { useEffect, useId, useState } from 'react';
import { ic_grid_view, ic_manage_search, ic_view_agenda } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';

type Tier = 'all' | 'free' | 'pro';
type View = 'grid' | 'list';

/**
 * Search, tier filter and grid/list toggle for the tools directory.
 *
 * The directory markup is fully server-rendered (crawlable links); this
 * component only toggles `hidden` / `data-view` on elements inside
 * `#${targetId}` using their data attributes:
 *   [data-tool-item][data-tier][data-search]  individual tools (grid + list)
 *   [data-tool-section]                       category sections
 *   [data-empty-state]                        shown when nothing matches
 */
export function DirectoryControls({
  targetId,
  counts,
}: {
  targetId: string;
  counts: { all: number; free: number; pro: number };
}) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<Tier>('all');
  const [view, setView] = useState<View>('grid');

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    root.dataset.view = view;
    const q = query.trim().toLowerCase();
    root.querySelectorAll<HTMLElement>('[data-tool-item]').forEach((el) => {
      const matchesTier = tier === 'all' || el.dataset.tier === tier;
      const matchesQuery = !q || (el.dataset.search ?? '').includes(q);
      el.hidden = !(matchesTier && matchesQuery);
    });
    let anyVisible = false;
    root.querySelectorAll<HTMLElement>('[data-tool-section]').forEach((section) => {
      const visible = section.querySelector(`[data-tool-item][data-mode="${view}"]:not([hidden])`) !== null;
      section.hidden = !visible;
      anyVisible ||= visible;
    });
    const empty = root.querySelector<HTMLElement>('[data-empty-state]');
    if (empty) empty.hidden = anyVisible;
  }, [targetId, query, tier, view]);

  const tiers: { id: Tier; label: string }[] = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'free', label: `Free (${counts.free})` },
    { id: 'pro', label: `Pro Features (${counts.pro})` },
  ];

  return (
    <div className="mt-4 flex flex-col items-stretch justify-between gap-3 pt-3 md:flex-row md:items-center">
      <div className="relative max-w-2xl flex-1">
        <label htmlFor={searchId} className="sr-only">
          Search tools
        </label>
        <SvgIcon
          d={ic_manage_search}
          size={20}
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-on-surface-variant"
        />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${counts.all} tools, e.g. OCR, merge, redact`}
          className="h-11 w-full rounded-xl bg-surface-container pr-4 pl-11 text-body-md text-on-surface outline-none transition-all placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container/40"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Filter by plan" className="flex items-center gap-1 rounded-xl bg-surface-container p-1">
          {tiers.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tier === t.id}
              onClick={() => setTier(t.id)}
              className={cn(
                'rounded-lg px-3 py-1 text-label-md transition-all',
                tier === t.id
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="hidden h-6 w-px bg-surface-container-high sm:block" aria-hidden="true" />
        <div role="group" aria-label="Layout" className="flex items-center rounded-xl bg-surface-container p-1">
          {(
            [
              { id: 'grid', label: 'Grid view', d: ic_grid_view },
              { id: 'list', label: 'List view', d: ic_view_agenda },
            ] as const
          ).map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={view === v.id}
              aria-label={v.label}
              title={v.label}
              onClick={() => setView(v.id)}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-lg transition-all',
                view === v.id
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface',
              )}
            >
              <SvgIcon d={v.d} size={20} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
