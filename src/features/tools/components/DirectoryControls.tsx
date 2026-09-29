'use client';

import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ic_grid_view, ic_manage_search, ic_view_agenda } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';
import { ToolListView } from './ToolListView';

type Tier = 'all' | 'free' | 'pro';
type View = 'grid' | 'list';

/**
 * Search, tier filter and grid/list toggle for the tools directory.
 *
 * The grid is fully server-rendered (crawlable links); this component only
 * toggles `hidden` / `data-view` on elements inside `#${targetId}` using their
 * data attributes. The list view is rendered on demand from the static tool
 * index (see ToolListView) to keep the page payload small:
 *   [data-tool-item][data-tier][data-search]  individual tools (grid)
 *   [data-tool-section]                       category sections
 *   [data-empty-state]                        shown when nothing matches
 */
export function DirectoryControls({
  targetId,
  listContainerId,
  counts,
  categories,
}: {
  targetId: string;
  /** Server-rendered empty element the list view is portalled into. */
  listContainerId: string;
  counts: { all: number; free: number; pro: number };
  categories: { id: string; name: string }[];
}) {
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<Tier>('all');
  const [view, setView] = useState<View>('grid');
  const listContainer = typeof document === 'undefined' ? null : document.getElementById(listContainerId);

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
      const visible = section.querySelector('[data-tool-item]:not([hidden])') !== null;
      section.hidden = !visible;
      anyVisible ||= visible;
    });
    const empty = root.querySelector<HTMLElement>('[data-empty-state]');
    if (empty) empty.hidden = anyVisible || view === 'list';
  }, [targetId, query, tier, view]);

  const tiers: { id: Tier; label: string }[] = [
    { id: 'all', label: `All (${counts.all})` },
    { id: 'free', label: `Free (${counts.free})` },
    { id: 'pro', label: `Pro Features (${counts.pro})` },
  ];

  return (
    <div className="mt-4 flex flex-col items-stretch justify-between gap-3 pt-3 md:flex-row md:items-center">
      {view === 'list' &&
        listContainer &&
        createPortal(<ToolListView query={query} tier={tier} categories={categories} />, listContainer)}
      <div className="relative max-w-2xl flex-1">
        <label htmlFor={searchId} className="sr-only">
          Search tools
        </label>
        <SvgIcon
          d={ic_manage_search}
          size={20}
          className="text-on-surface-variant pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
        />
        <input
          id={searchId}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${counts.all} tools, e.g. OCR, merge, redact`}
          className="bg-surface-container text-body-md text-on-surface placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:ring-primary-container/40 h-11 w-full rounded-xl pr-4 pl-11 transition-all outline-none focus:ring-2"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div
          role="group"
          aria-label="Filter by plan"
          className="bg-surface-container flex items-center gap-1 rounded-xl p-1"
        >
          {tiers.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-pressed={tier === t.id}
              onClick={() => setTier(t.id)}
              className={cn(
                'text-label-md rounded-lg px-3 py-1 transition-all',
                tier === t.id
                  ? 'bg-primary-container text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="bg-surface-container-high hidden h-6 w-px sm:block" aria-hidden="true" />
        <div
          role="group"
          aria-label="Layout"
          className="bg-surface-container flex items-center rounded-xl p-1"
        >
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
