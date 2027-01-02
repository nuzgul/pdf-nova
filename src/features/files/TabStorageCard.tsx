'use client';

import { ic_delete_sweep, ic_memory } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/files';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { clearSessionFiles, SESSION_LIMITS, useSessionFiles } from '@/lib/files/session-files';
import { formatBytes } from '@/lib/utils/format';

/** Storage card for files held in this tab's memory (Stitch provider card layout). */
export function TabStorageCard() {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('files', en).tab;
  const files = useSessionFiles();
  const bytes = files.reduce((n, f) => n + f.file.size, 0);
  const share = (bytes / SESSION_LIMITS.bytes) * 100;
  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-primary">
          <SvgIcon d={ic_memory} size={24} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-title-md text-on-surface">{t.title}</span>
          <span className="text-label-sm text-on-surface-variant">{t.subtitle}</span>
        </div>
        <span className="flex items-center gap-1 rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm text-on-tertiary-fixed-variant">
          <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" /> {t.active}
        </span>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex justify-between text-label-sm text-on-surface">
          <span>
            {fmt(t.usage, {
              used: formatBytes(bytes, locale),
              total: formatBytes(SESSION_LIMITS.bytes, locale, 0),
            })}
          </span>
          <span className="font-semibold">
            {formatNumber(locale, share / 100, {
              style: 'percent',
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
          <div
            className="h-full rounded-full bg-primary-container"
            style={{ width: `${Math.max(share, 1)}%` }}
          />
        </div>
      </div>
      <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
        <span>{t.cleared}</span>
        <button
          type="button"
          onClick={clearSessionFiles}
          disabled={files.length === 0}
          className="flex items-center gap-1 font-semibold text-primary hover:underline disabled:opacity-40"
        >
          <SvgIcon d={ic_delete_sweep} size={16} /> {t.clear}
        </button>
      </div>
    </div>
  );
}
