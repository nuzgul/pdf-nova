'use client';

import { ic_close, ic_lock, ic_picture_as_pdf, ic_warning } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { formatBytes, pluralize } from '@/lib/utils/format';
import type { WorkFile } from './useWorkFiles';

/**
 * Current document chip (Stitch split/compress header: "name.pdf | 64 Pages | 48.2 MB").
 */
export function SourceFileCard({ file, onRemove }: { file: WorkFile; onRemove: () => void }) {
  const problem = file.status === 'encrypted' || file.status === 'invalid';
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 shadow-sm">
      <SvgIcon
        d={problem ? (file.status === 'encrypted' ? ic_lock : ic_warning) : ic_picture_as_pdf}
        size={20}
        className={problem ? 'text-amber-700' : 'text-primary'}
      />
      <span className="min-w-0 truncate text-title-sm text-on-surface" title={file.file.name}>
        {file.file.name}
      </span>
      {file.pageCount !== undefined && (
        <span className="shrink-0 rounded bg-primary-fixed px-2 py-0.5 text-label-sm font-medium text-on-primary-fixed">
          {pluralize(file.pageCount, 'Page')}
        </span>
      )}
      <span className="hidden shrink-0 text-body-sm text-on-surface-variant sm:inline">
        {formatBytes(file.file.size)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.file.name}`}
        className="ml-auto shrink-0 rounded p-0.5 text-on-surface-variant hover:text-error"
      >
        <SvgIcon d={ic_close} size={18} />
      </button>
    </div>
  );
}

/** Message for files that can't be processed. */
export function fileProblem(file: WorkFile | undefined): string | null {
  if (!file) return null;
  if (file.status === 'encrypted')
    return 'This PDF is password-protected. Unlock it first, then open it here.';
  if (file.status === 'invalid') return 'This file could not be read as a PDF. It may be damaged.';
  return null;
}
