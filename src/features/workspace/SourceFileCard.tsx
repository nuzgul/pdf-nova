'use client';

import { ic_close, ic_lock, ic_picture_as_pdf, ic_warning } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import enClient from '@/i18n/messages/en/client';
import { withDocumentGuard } from '@/lib/files/document-session';
import { formatBytes } from '@/lib/utils/format';
import { useToolIdentity } from './tool-identity';
import type { WorkFile } from './useWorkFiles';

/**
 * Shared file toolbar of the tool workspaces: "[tool identity] | name.pdf · 64 Pages · 48.2 MB · Close Document".
 * The identity block (tool icon, category, title) replaces the page's own header row while a document is open
 * (globals.css `.tool-page:has([data-tool-identity])`); below `md` the page header stays and this shows the file.
 */
export function SourceFileCard({ file, onRemove }: { file: WorkFile; onRemove: () => void }) {
  const { locale, m } = useI18n();
  const identity = useToolIdentity();
  const t = m.workspace.sourceFile;
  const problem = file.status === 'encrypted' || file.status === 'invalid';
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-xl bg-surface-container-lowest px-3 py-2 shadow-sm">
      {identity && (
        // The tool name is always shown in full; the file name gives way (at most 35% of the bar).
        <div data-tool-identity className="me-3 hidden shrink-0 items-center gap-5 whitespace-nowrap md:flex">
          {identity}
          <span className="h-7 w-px shrink-0 bg-outline-variant/60" aria-hidden="true" />
        </div>
      )}
      <SvgIcon
        d={problem ? (file.status === 'encrypted' ? ic_lock : ic_warning) : ic_picture_as_pdf}
        size={20}
        className={problem ? 'shrink-0 text-amber-700' : 'shrink-0 text-primary'}
      />
      <span className="min-w-0 truncate text-title-sm text-on-surface md:max-w-[35%]" title={file.file.name}>
        {file.file.name}
      </span>
      {file.pageCount !== undefined && (
        <span className="shrink-0 rounded bg-primary-fixed px-2 py-0.5 text-label-sm font-medium whitespace-nowrap text-on-primary-fixed">
          {plural(locale, t.pages, file.pageCount)}
        </span>
      )}
      <span className="hidden shrink-0 text-body-sm whitespace-nowrap text-on-surface-variant xl:inline">
        {formatBytes(file.file.size, locale)}
      </span>
      <CloseDocumentButton
        className="ms-auto"
        label={fmt(t.closeLabel, { name: file.file.name })}
        onClick={() => withDocumentGuard(onRemove, true)}
      />
    </div>
  );
}

/** "Close Document" action, styled like the editor's active mode button but with a close icon (globals.css). */
export function CloseDocumentButton({
  onClick,
  label,
  className,
}: {
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  const t = useI18n().m.workspace.sourceFile;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label ?? t.close}
      title={t.close}
      className={className ? `close-document ${className}` : 'close-document'}
    >
      <SvgIcon d={ic_close} size={16} />
      {/* Icon only below xl, where the bar is shared with the editor controls; the tooltip names it. */}
      <span className="sr-only xl:not-sr-only">{t.close}</span>
    </button>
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
