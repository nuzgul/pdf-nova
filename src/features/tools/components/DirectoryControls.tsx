'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ic_grid_view, ic_view_agenda } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { useDirectoryQuery } from '../directory-query';
import { loadToolIndex } from '../tool-index-client';
import { normalizeSearch } from '../tool-search';
import { ToolListView } from './ToolListView';

type Tier = 'all' | 'free' | 'pro';
type View = 'grid' | 'list';

/**
 * Tier filter and grid/list toggle for the tools directory. The text filter is the search field of the top
 * bar (ToolSearchField → directory-query): one search bar on the page.
 *
 * The grid is fully server-rendered (crawlable links); this component only
 * toggles `hidden` / `data-view` on elements inside `#${targetId}` using their
 * data attributes. The list view is rendered on demand from the static tool
 * index (see ToolListView) to keep the page payload small:
 *   [data-tool-item][data-tier][data-slug][data-search]  individual tools (grid)
 *   [data-tool-section]                                  category sections
 *   [data-empty-state]                                   shown when nothing matches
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
  const { locale, m } = useI18n();
  const t = m.ui.directory;
  const query = useDirectoryQuery();
  const [tier, setTier] = useState<Tier>('all');
  const [view, setView] = useState<View>('grid');
  // Search terms of the tool index (names in every language, synonyms), by slug; the cards' own text until then.
  const [terms, setTerms] = useState<Map<string, string> | null>(null);
  const listContainer = typeof document === 'undefined' ? null : document.getElementById(listContainerId);

  useEffect(() => {
    if (!query || terms) return;
    let live = true;
    loadToolIndex(locale)
      .then((entries) => live && setTerms(new Map(entries.map((e) => [e.slug, e.terms]))))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [query, terms, locale]);

  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    root.dataset.view = view;
    // Same folding as the search field (case, accents); every typed word must be found.
    const words = normalizeSearch(query).split(' ').filter(Boolean);
    root.querySelectorAll<HTMLElement>('[data-tool-item]').forEach((el) => {
      const matchesTier = tier === 'all' || el.dataset.tier === tier;
      const text = terms?.get(el.dataset.slug ?? '') ?? normalizeSearch(el.dataset.search ?? '');
      el.hidden = !(matchesTier && words.every((w) => text.includes(w)));
    });
    let anyVisible = false;
    root.querySelectorAll<HTMLElement>('[data-tool-section]').forEach((section) => {
      const visible = section.querySelector('[data-tool-item]:not([hidden])') !== null;
      section.hidden = !visible;
      anyVisible ||= visible;
    });
    const empty = root.querySelector<HTMLElement>('[data-empty-state]');
    if (empty) empty.hidden = anyVisible || view === 'list';
  }, [targetId, query, tier, view, terms]);

  const tiers: { id: Tier; label: string; count: number }[] = [
    { id: 'all', label: t.filterAll, count: counts.all },
    { id: 'free', label: t.filterFree, count: counts.free },
    { id: 'pro', label: t.filterPro, count: counts.pro },
  ];

  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
      {view === 'list' &&
        listContainer &&
        createPortal(<ToolListView query={query} tier={tier} categories={categories} />, listContainer)}
      <div role="group" aria-label={t.filterLabel} className="seg">
        {tiers.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tier === item.id}
            onClick={() => setTier(item.id)}
            className="seg-btn"
          >
            {item.label}
            <span className="seg-count">{item.count}</span>
          </button>
        ))}
      </div>
      <div role="group" aria-label={t.layoutLabel} className="seg">
        {(
          [
            { id: 'grid', label: t.gridView, d: ic_grid_view },
            { id: 'list', label: t.listView, d: ic_view_agenda },
          ] as const
        ).map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            aria-label={v.label}
            title={v.label}
            onClick={() => setView(v.id)}
            className="seg-btn seg-icon"
          >
            <SvgIcon d={v.d} size={20} />
          </button>
        ))}
      </div>
    </div>
  );
}
