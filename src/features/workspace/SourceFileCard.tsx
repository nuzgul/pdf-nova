'use client';

import { ic_close, ic_lock, ic_picture_as_pdf, ic_warning } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import enClient from '@/i18n/messages/en/client';
import { withDocumentGuard } from '@/lib/files/document-session';
import { formatBytes } from '@/lib/utils/format';
import type { WorkFile } from './useWorkFiles';

/**
 * Current document chip (Stitch split/compress header: "name.pdf | 64 Pages | 48.2 MB").
 */
export function SourceFileCard({ file, onRemove }: { file: WorkFile; onRemove: () => void }) {
  const { locale, m } = useI18n();
  const t = m.workspace.sourceFile;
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
          {plural(locale, t.pages, file.pageCount)}
        </span>
      )}
      <span className="hidden shrink-0 text-body-sm text-on-surface-variant sm:inline">
        {formatBytes(file.file.size, locale)}
      </span>
      <button
        type="button"
        onClick={() => withDocumentGuard(onRemove, true)}
        aria-label={fmt(t.closeLabel, { name: file.file.name })}
        className="ms-auto flex shrink-0 items-center gap-1 rounded px-2 py-1 text-label-sm text-on-surface-variant hover:text-error"
      >
        <SvgIcon d={ic_close} size={16} />
        <span>{t.close}</span>
      </button>
    </div>
  );
}

/**
 * Message for files that can't be processed. English unless the caller passes the translated
 * `m.workspace.sourceFile` messages (from `useI18n()`).
 */
export function fileProblem(
  file: WorkFile | undefined,
  t: { encrypted: string; invalid: string } = enClient.workspace.sourceFile,
): string | null {
  if (!file) return null;
  if (file.status === 'encrypted') return t.encrypted;
  if (file.status === 'invalid') return t.invalid;
  return null;
}
