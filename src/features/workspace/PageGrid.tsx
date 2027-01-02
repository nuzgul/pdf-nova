'use client';

import type { ReactNode } from 'react';
import { ic_check_circle, ic_do_not_disturb_on } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { cn } from '@/lib/utils/cn';
import { PageThumbnail } from './PageThumbnail';

export interface PageTileState {
  /** Included in the output. */
  selected: boolean;
  /** Tailwind classes for the part colour (ring + badge). */
  accent?: { ring: string; badge: string; label: string };
  rotation?: number;
  /** Extra text under the tile. */
  caption?: string;
}

/**
 * Grid of page thumbnails with selection state (Stitch "Page Layout
 * Inspector"). Tiles are buttons when `onToggle` is given, so they are
 * keyboard-accessible and announce their pressed state.
 */
export function PageGrid({
  file,
  pageCount,
  tile,
  onToggle,
  thumbWidth = 140,
  renderOverlay,
  columns = 'grid-cols-2 sm:grid-cols-4 xl:grid-cols-5',
}: {
  file: Blob;
  pageCount: number;
  tile: (pageIndex: number) => PageTileState;
  onToggle?: (pageIndex: number) => void;
  thumbWidth?: number;
  renderOverlay?: (pageIndex: number) => ReactNode;
  columns?: string;
}) {
  const t = useI18n().m.workspace.pageGrid;
  return (
    <ul className={cn('grid gap-2', columns)}>
      {Array.from({ length: pageCount }, (_, i) => {
        const state = tile(i);
        const body = (
          <>
            <PageThumbnail
              file={file}
              pageNumber={i + 1}
              rotation={state.rotation ?? 0}
              width={thumbWidth}
              dimmed={!state.selected}
              label={fmt(t.page, { number: i + 1 })}
              overlay={renderOverlay?.(i)}
            />
            <span className="flex items-center justify-between gap-1 px-1 text-[0.6875rem] whitespace-nowrap">
              <span
                className={cn(
                  'font-semibold',
                  state.selected ? 'text-on-surface' : 'text-on-surface-variant',
                )}
              >
                {fmt(t.pageShort, { number: i + 1 })}
              </span>
              {state.accent && state.selected ? (
                <span
                  className={cn('rounded px-1.5 py-0.5 text-[0.625rem] font-semibold', state.accent.badge)}
                >
                  {state.accent.label}
                </span>
              ) : (
                <span className="text-[0.625rem] text-on-surface-variant">
                  {state.caption ?? (state.selected ? '' : t.excluded)}
                </span>
              )}
            </span>
            <SvgIcon
              d={state.selected ? ic_check_circle : ic_do_not_disturb_on}
              size={18}
              className={cn(
                'absolute end-2 top-2 rounded-full bg-surface-container-lowest',
                state.selected ? 'text-primary' : 'text-outline',
              )}
            />
          </>
        );
        const classes = cn(
          'relative flex w-full flex-col gap-1 rounded-lg p-1.5 text-start transition',
          state.selected
            ? 'bg-surface-container-lowest shadow-sm ring-2'
            : 'bg-surface-container-low opacity-80',
          state.selected ? (state.accent?.ring ?? 'ring-primary-container') : 'ring-0',
        );
        return (
          <li key={i}>
            {onToggle ? (
              <button
                type="button"
                aria-pressed={state.selected}
                onClick={() => onToggle(i)}
                className={classes}
              >
                {body}
              </button>
            ) : (
              <div className={classes}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Colour cycle for output parts (Stitch: Chunk A/B/C/…). */
export const PART_ACCENTS = [
  {
    ring: 'ring-primary-container',
    badge: 'bg-primary-fixed text-on-primary-fixed',
    dot: 'bg-primary-container',
  },
  {
    ring: 'ring-secondary',
    badge: 'bg-secondary-fixed text-on-secondary-fixed',
    dot: 'bg-secondary',
  },
  {
    ring: 'ring-tertiary-container',
    badge: 'bg-tertiary-fixed text-on-tertiary-fixed',
    dot: 'bg-tertiary-container',
  },
  { ring: 'ring-amber-500', badge: 'bg-amber-100 text-amber-900', dot: 'bg-amber-500' },
] as const;
