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
    <div className="bg-surface-container-lowest flex min-w-0 items-center gap-2 rounded-xl px-3 py-2 shadow-sm">
      <SvgIcon
        d={problem ? (file.status === 'encrypted' ? ic_lock : ic_warning) : ic_picture_as_pdf}
        size={20}
        className={problem ? 'text-amber-700' : 'text-primary'}
      />
      <span className="text-title-sm text-on-surface min-w-0 truncate" title={file.file.name}>
        {file.file.name}
      </span>
      {file.pageCount !== undefined && (
        <span className="bg-primary-fixed text-label-sm text-on-primary-fixed shrink-0 rounded px-2 py-0.5 font-medium">
          {pluralize(file.pageCount, 'Page')}
        </span>
      )}
      <span className="text-body-sm text-on-surface-variant hidden shrink-0 sm:inline">
        {formatBytes(file.file.size)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.file.name}`}
        className="text-on-surface-variant hover:text-error ml-auto shrink-0 rounded p-0.5"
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
