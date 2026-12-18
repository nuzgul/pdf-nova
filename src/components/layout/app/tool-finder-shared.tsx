'use client';

import { useCallback, useState } from 'react';
import { ic_search_off } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { loadToolIndex, type ToolIndexEntry } from '@/features/tools/tool-index-client';
import { matchRanges, normalizeSearch, searchTools } from '@/features/tools/tool-search';
import type { Locale } from '@/i18n/config';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { cn } from '@/lib/utils/cn';

/**
 * What the header search field and the tool finder dialog share: one index, one ranking, one result row.
 */

/** Listed before anything is typed, in this order (the home page's popular tools). */
const SUGGESTED = ['edit-pdf', 'merge-pdf', 'compress-pdf', 'pdf-to-word', 'ocr-pdf', 'scan-to-pdf'];

/** The locale's tool index, fetched on the first `load()` (the browser and `loadToolIndex` cache it). */
export function useToolIndex(locale: Locale) {
  const [entries, setEntries] = useState<ToolIndexEntry[] | null>(null);
  const [error, setError] = useState(false);
  const load = useCallback(() => {
    loadToolIndex(locale)
      .then((list) => {
        setEntries(list);
        setError(false);
      })
      .catch(() => setError(true));
  }, [locale]);
  return { entries, error, load };
}

/** Matches for what was typed, or the suggested tools while the field is empty. */
export function findTools(entries: ToolIndexEntry[] | null, query: string, limit = 7): ToolIndexEntry[] {
  if (!entries) return [];
  if (!normalizeSearch(query))
    return SUGGESTED.flatMap((slug) => entries.find((e) => e.slug === slug) ?? []).slice(0, limit);
  return searchTools(entries, query, limit);
}

/** A tool name with the typed words marked. */
function Marked({ label, query }: { label: string; query: string }) {
  const ranges = matchRanges(label, query);
  if (ranges.length === 0) return label;
  const parts: React.ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push(label.slice(at, start));
    parts.push(
      <mark key={start} className="bg-transparent text-primary">
        {label.slice(start, end)}
      </mark>,
    );
    at = end;
  }
  if (at < label.length) parts.push(label.slice(at));
  return parts;
}

/** One result: icon, name, one line of description, category. */
export function ToolOption({
  id,
  entry,
  query,
  active,
  onActive,
  onPick,
}: {
  id: string;
  entry: ToolIndexEntry;
  query: string;
  active: boolean;
  onActive: () => void;
  onPick: () => void;
}) {
  const t = useI18n().m.ui.finder;
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onMouseEnter={onActive}
      onClick={onPick}
      className={cn(
        'flex cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 transition-colors duration-100',
        active && 'bg-surface-container-high',
      )}
    >
      <span
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] transition-colors duration-150',
          active ? 'bg-primary-container text-on-primary' : 'bg-surface-container text-primary',
        )}
      >
        <SvgIcon d={entry.icon} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-title-sm text-on-surface">
          <Marked label={entry.name} query={query} />
        </span>
        <span className="block truncate text-body-sm text-on-surface-variant">{entry.summary}</span>
      </span>
      <span className="max-w-[38%] shrink-0 truncate text-label-sm text-on-surface-variant">
        {entry.available ? entry.category : t.notAvailable}
      </span>
    </li>
  );
}

/** Loading, failure and "nothing matches" lines; nothing while there are results. */
export function FinderStatus({
  entries,
  error,
  results,
  query,
}: {
  entries: ToolIndexEntry[] | null;
  error: boolean;
  results: ToolIndexEntry[];
  query: string;
}) {
  const t = useI18n().m.ui.finder;
  if (error)
    return (
      <p role="status" className="px-3 py-4 text-body-md text-error">
        {t.loadFailed}
      </p>
    );
  if (entries === null)
    return (
      <div role="status" className="flex flex-col gap-1 p-1">
        <span className="sr-only">{t.loading}</span>
        {[0, 1, 2].map((i) => (
          <span key={i} aria-hidden="true" className="flex items-center gap-3 px-1.5 py-2">
            <span className="h-9 w-9 animate-pulse rounded-[10px] bg-surface-container" />
            <span className="flex flex-1 flex-col gap-2">
              <span className="h-3 w-2/5 animate-pulse rounded-full bg-surface-container" />
              <span className="h-2.5 w-4/5 animate-pulse rounded-full bg-surface-container" />
            </span>
          </span>
        ))}
      </div>
    );
  if (results.length === 0)
    return (
      <p
        role="status"
        className="flex flex-col items-center gap-2 px-4 py-6 text-center text-body-md text-on-surface-variant"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface-container text-on-surface-variant">
          <SvgIcon d={ic_search_off} size={22} />
        </span>
        {fmt(t.noMatch, { query: query.trim() })}
      </p>
    );
  return null;
}
