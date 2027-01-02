'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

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
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import { cn } from '@/lib/utils/cn';
import { formatBytes } from '@/lib/utils/format';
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
  const { locale, m } = useI18n();
  const t = m.workspace.fileRow;
  const problem = file.status === 'encrypted' || file.status === 'invalid';
  const secondary =
    meta ??
    (file.status === 'loading'
      ? fmt(t.reading, { size: formatBytes(file.file.size, locale) })
      : file.status === 'encrypted'
        ? t.encrypted
        : file.status === 'invalid'
          ? t.invalid
          : file.pageCount !== undefined
            ? `${plural(locale, t.pages, file.pageCount)} • ${formatBytes(file.file.size, locale)}`
            : formatBytes(file.file.size, locale));
  return (
    <li
      ref={itemRef}
      className={cn(
        'group flex items-center gap-1.5 rounded-lg bg-surface-container-lowest p-1.5 shadow-sm transition-colors hover:bg-surface-container-low',
        dragging && 'ring-2 ring-primary-container',
      )}
    >
      {handleProps && (
        <button
          type="button"
          aria-label={fmt(t.reorder, { name: file.file.name, position: index + 1 })}
          className="cursor-grab rounded text-outline-variant group-hover:text-on-surface-variant active:cursor-grabbing"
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
        <p className="truncate text-label-md font-medium text-on-surface" title={file.file.name}>
          {file.file.name}
        </p>
        <p className={cn('text-label-sm', problem ? 'text-amber-800' : 'text-on-surface-variant')}>
          {secondary}
        </p>
      </div>
      <button
        type="button"
        onClick={() => withDocumentGuard(onRemove, true)}
        aria-label={fmt(t.removeLabel, { name: file.file.name })}
        className="flex items-center gap-1 rounded px-1 py-0.5 text-on-surface-variant hover:text-error"
      >
        <SvgIcon d={ic_close} size={16} />
        <span className="text-label-sm">{t.remove}</span>
      </button>
    </li>
  );
}
