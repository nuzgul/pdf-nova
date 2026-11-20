'use client';

/* eslint-disable @next/next/no-img-element -- local blob previews */
import { useEffect, useRef, useState } from 'react';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { renderScan } from '@/lib/scan/client';
import { DEFAULT_ADJUSTMENTS, SCAN_FILTERS, type PageSettings, type ScanFilter } from '@/lib/scan/types';
import { cn } from '@/lib/utils/cn';

type Strings = typeof scanEn;
const MINI_SIDE = 180;
const CACHE_MAX = 42;

/**
 * One chip per filter, each a real mini render of the selected page (long side 180 px). The renders run lazily,
 * one after another, are cached per page and corners and are cancelled when the page changes.
 */
export function FilterStrip({
  t,
  pageId,
  file,
  settings,
  disabled,
  onSelect,
}: {
  t: Strings;
  pageId: string;
  file: File;
  settings: PageSettings;
  /** The page is being scanned: no chips yet. */
  disabled: boolean;
  onSelect: (filter: ScanFilter) => void;
}) {
  const cache = useRef(new Map<string, string>());
  const [urls, setUrls] = useState<Record<string, string>>({});
  const { quad, rotation } = settings;
  const pageKey = `${pageId}|${rotation}|${quad.map((p) => `${p.x.toFixed(4)},${p.y.toFixed(4)}`).join(';')}`;

  useEffect(() => {
    const store = cache.current;
    return () => {
      store.forEach((url) => URL.revokeObjectURL(url));
      store.clear();
      setUrls({});
    };
  }, []);

  useEffect(() => {
    if (disabled) return;
    const ctl = new AbortController();
    const store = cache.current;
    (async () => {
      for (const filter of SCAN_FILTERS) {
        const key = `${pageKey}|${filter}`;
        if (store.has(key)) continue;
        try {
          const mini = await renderScan(
            file,
            pageId,
            { quad, rotation, filter, adjust: DEFAULT_ADJUSTMENTS },
            { maxSide: MINI_SIDE, type: 'image/jpeg', quality: 0.7 },
            ctl.signal,
          );
          if (ctl.signal.aborted) return;
          store.set(key, URL.createObjectURL(mini.blob));
          while (store.size > CACHE_MAX) {
            const oldest = store.keys().next().value!;
            URL.revokeObjectURL(store.get(oldest)!);
            store.delete(oldest);
          }
          setUrls(Object.fromEntries(store));
        } catch {
          if (ctl.signal.aborted) return;
        }
      }
    })();
    return () => ctl.abort();
    // quad and rotation are covered by pageKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageKey, disabled, file, pageId]);

  return (
    <div
      role="group"
      aria-label={t.filter.label}
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0"
    >
      {SCAN_FILTERS.map((filter) => {
        const url = urls[`${pageKey}|${filter}`];
        const active = settings.filter === filter;
        return (
          <button
            key={filter}
            type="button"
            data-scan-filter={filter}
            aria-pressed={active}
            disabled={disabled}
            onClick={() => onSelect(filter)}
            className={cn(
              'flex w-[4.75rem] shrink-0 flex-col items-center gap-1 rounded-lg p-1 text-center transition-colors lg:w-auto',
              active ? 'bg-primary-fixed ring-2 ring-primary-container' : 'hover:bg-surface-container-low',
            )}
          >
            <span className="flex h-20 w-full items-center justify-center overflow-hidden rounded bg-surface-container-high">
              {url && <img src={url} alt="" className="max-h-full max-w-full object-contain" />}
            </span>
            <span
              className={cn(
                'text-label-sm leading-tight',
                active ? 'font-semibold text-primary' : 'text-on-surface',
              )}
            >
              {t.filter[filter]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
