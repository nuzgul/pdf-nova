'use client';

/* eslint-disable @next/next/no-img-element -- local blob thumbnails */
import {
  ic_delete,
  ic_drag_indicator,
  ic_restart_alt,
  ic_sync_alt,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { cn } from '@/lib/utils/cn';
import { pageTone, type ScanPage } from './scan-state';
import type { useSortable } from '@/features/workspace/useSortable';

type Strings = typeof scanEn;

const iconButton =
  'flex size-9 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high pointer-coarse:size-11';

/**
 * The page list: rows on large screens, a horizontal strip on phones (same markup, the classes differ).
 * Pages reorder by dragging the handle or with the arrow keys on it.
 */
export function PageStrip({
  t,
  order,
  pages,
  selected,
  sortable,
  onSelect,
  onRemove,
  onReplace,
  onRetry,
}: {
  t: Strings;
  order: string[];
  pages: Record<string, ScanPage>;
  selected: string | null;
  sortable: ReturnType<typeof useSortable>;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
  onReplace: (id: string) => void;
  onRetry: (id: string) => void;
}) {
  return (
    <ul
      aria-label={t.list.label}
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {order.map((id, i) => {
        const page = pages[id];
        if (!page) return null;
        const tone = pageTone(page);
        const number = i + 1;
        return (
          <li
            key={id}
            ref={sortable.itemRef(i)}
            data-scan-page
            data-status={tone}
            aria-current={id === selected ? 'true' : undefined}
            className={cn(
              'relative flex w-28 shrink-0 flex-col gap-1 rounded-lg bg-surface-container-low p-1.5 lg:w-auto lg:flex-row lg:flex-wrap lg:items-center lg:gap-2',
              id === selected && 'ring-2 ring-primary-container',
              sortable.activeIndex === i && 'opacity-60 shadow-lg',
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(id)}
              className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded bg-surface-container-high lg:h-16 lg:w-14 lg:shrink-0"
            >
              {page.thumb ? (
                <img
                  src={page.thumb}
                  alt={fmt(t.list.thumbAlt, { page: number })}
                  className={cn('max-h-full max-w-full object-contain', page.stale && 'opacity-60')}
                />
              ) : (
                <span
                  aria-hidden
                  className="size-5 animate-spin rounded-full border-2 border-primary border-t-transparent motion-reduce:animate-none"
                />
              )}
              {tone === 'check' && (
                <span className="absolute end-1 top-1 flex size-5 items-center justify-center rounded-full bg-error-container text-on-error-container">
                  <SvgIcon d={ic_warning} size={14} />
                </span>
              )}
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-1 lg:flex-col lg:items-start lg:gap-0">
              <span className="truncate text-label-md font-semibold text-on-surface">
                {fmt(t.list.page, { page: number })}
              </span>
              <span
                className={cn(
                  'truncate text-label-sm',
                  tone === 'error' || tone === 'check' ? 'text-error' : 'text-on-surface-variant',
                )}
              >
                {t.list.status[tone]}
              </span>
            </div>
            <div className="flex items-center justify-between lg:justify-end">
              <button
                type="button"
                {...sortable.handleProps(i)}
                aria-label={fmt(t.list.drag, { page: number })}
                className={cn(iconButton, 'cursor-grab')}
              >
                <SvgIcon d={ic_drag_indicator} size={18} />
              </button>
              {tone === 'error' && page.error === 'failed' && (
                <button
                  type="button"
                  onClick={() => onRetry(id)}
                  aria-label={t.errors.retry}
                  title={t.errors.retry}
                  className={iconButton}
                >
                  <SvgIcon d={ic_restart_alt} size={18} />
                </button>
              )}
              <button
                type="button"
                onClick={() => onReplace(id)}
                aria-label={fmt(t.list.replace, { page: number })}
                title={fmt(t.list.replace, { page: number })}
                className={iconButton}
              >
                <SvgIcon d={ic_sync_alt} size={18} />
              </button>
              <button
                type="button"
                onClick={() => onRemove(id)}
                aria-label={fmt(t.list.remove, { page: number })}
                title={fmt(t.list.remove, { page: number })}
                className={cn(iconButton, 'text-error')}
              >
                <SvgIcon d={ic_delete} size={18} />
              </button>
            </div>
            {tone === 'error' && (
              <p className="text-label-sm text-error lg:basis-full">{t.errors[page.error ?? 'failed']}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
