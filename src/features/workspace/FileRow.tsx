'use client';

import type { HTMLAttributes, Ref } from 'react';
import {
  ic_close,
  ic_drag_indicator,
  ic_image,
  ic_lock,
  ic_picture_as_pdf,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';
import { formatBytes, pluralize } from '@/lib/utils/format';
import type { WorkFile } from './useWorkFiles';

/** Source file row from the Stitch merge studio. */
export function FileRow({
  file,
  index,
  itemRef,
  handleProps,
  dragging,
  onRemove,
  meta,
}: {
  file: WorkFile;
  index: number;
  itemRef?: Ref<HTMLLIElement>;
  handleProps?: HTMLAttributes<HTMLElement> & Record<string, unknown>;
  dragging?: boolean;
  onRemove: () => void;
  /** Override the secondary line. */
  meta?: string;
}) {
  const problem = file.status === 'encrypted' || file.status === 'invalid';
  const secondary =
    meta ??
    (file.status === 'loading'
      ? `Reading… • ${formatBytes(file.file.size)}`
      : file.status === 'encrypted'
        ? 'Password-protected — unlock it first'
        : file.status === 'invalid'
          ? 'Not a readable PDF'
          : file.pageCount !== undefined
            ? `${pluralize(file.pageCount, 'Page')} • ${formatBytes(file.file.size)}`
            : formatBytes(file.file.size));
  return (
    <li
      ref={itemRef}
      className={cn(
        'group bg-surface-container-lowest hover:bg-surface-container-low flex items-center gap-1.5 rounded-lg p-1.5 shadow-sm transition-colors',
        dragging && 'ring-primary-container ring-2',
      )}
    >
      {handleProps && (
        <button
          type="button"
          aria-label={`Reorder ${file.file.name} (position ${index + 1}). Use arrow keys to move.`}
          className="text-outline-variant group-hover:text-on-surface-variant cursor-grab rounded active:cursor-grabbing"
          {...handleProps}
        >
          <SvgIcon d={ic_drag_indicator} size={18} />
        </button>
      )}
      <span
        className={cn(
          'flex h-7 w-7 shrink-0 items-center justify-center rounded',
          problem
            ? 'bg-amber-100 text-amber-800'
            : file.kind === 'pdf'
              ? 'bg-error/10 text-error'
              : 'bg-primary/10 text-primary',
        )}
      >
        <SvgIcon
          d={
            file.status === 'encrypted'
              ? ic_lock
              : problem
                ? ic_warning
                : file.kind === 'pdf'
                  ? ic_picture_as_pdf
                  : ic_image
          }
          size={16}
        />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-label-md text-on-surface truncate font-medium" title={file.file.name}>
          {file.file.name}
        </p>
        <p className={cn('text-label-sm', problem ? 'text-amber-800' : 'text-on-surface-variant')}>
          {secondary}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.file.name}`}
        className="text-outline-variant hover:text-error rounded p-0.5"
      >
        <SvgIcon d={ic_close} size={16} />
      </button>
    </li>
  );
}
