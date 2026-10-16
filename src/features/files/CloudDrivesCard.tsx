'use client';

import { useState } from 'react';
import { ic_cloud } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { ConnectedDrives } from '@/features/cloud-drives/ConnectedDrives';
import { DriveImportButtons } from '@/features/cloud-drives/DriveImportButtons';
import { useI18n } from '@/i18n/client';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/files';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { SESSION_ACCEPT, addSessionFiles } from './AddSessionFilesButton';

/** Files page "Cloud drives" card: connect a drive and open its files into this tab's list (saving is on the selection bar). */
export function CloudDrivesCard() {
  const { locale } = useI18n();
  const all = useWorkspaceMessages('files', en);
  const t = all.drives;
  const [note, setNote] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
          <SvgIcon d={ic_cloud} size={24} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-title-md text-on-surface">{t.title}</span>
          <span className="text-label-sm text-on-surface-variant">{t.subtitle}</span>
        </div>
        <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-label-sm text-on-secondary-fixed-variant">
          {t.badge}
        </span>
      </div>
      <p className="text-body-sm text-on-surface-variant">{t.body}</p>
      <DriveImportButtons
        accept={SESSION_ACCEPT}
        multiple
        onFiles={(list) => {
          const skipped = addSessionFiles(Array.from(list ?? []));
          setNote(
            skipped > 0 ? plural(locale, all.add.skipped, skipped, { max: siteConfig.localMaxFileMb }) : null,
          );
        }}
      />
      <p className="text-label-sm text-error" aria-live="polite">
        {note}
      </p>
      <ConnectedDrives notConfigured="" />
    </div>
  );
}
