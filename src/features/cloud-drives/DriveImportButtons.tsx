'use client';

import { useState } from 'react';
import { ic_add_to_drive } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import type { DriveId } from '@/config/cloud-drives';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { openAuthWindowIfNeeded } from '@/lib/cloud-drives/session';
import { useCloudDrives } from './CloudDrivesProvider';
import { DRIVE_BUTTON, MAX_IMPORT_BYTES, driveErrorText, loadDrive, useDriveText } from './drive-ui';

/**
 * "Or open from Google Drive / Dropbox / OneDrive" under a tool's file picker. The chosen files download straight
 * from the drive into this tab and go through the same `onFiles` checks as files from the device.
 */
export function DriveImportButtons({
  accept,
  multiple,
  onFiles,
}: {
  accept: string;
  multiple: boolean;
  onFiles: (files: FileList | null) => void;
}) {
  const { config, drives } = useCloudDrives();
  const t = useDriveText();
  const { locale } = useI18n();
  const [busy, setBusy] = useState<{ drive: DriveId; controller: AbortController } | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (drives.length === 0) return null;

  async function open(drive: DriveId) {
    // Before any await: browsers only allow pop-ups opened inside the click.
    const authWindow = openAuthWindowIfNeeded(drive, 'pick');
    const controller = new AbortController();
    setBusy({ drive, controller });
    setError(null);
    try {
      const files = await (
        await loadDrive(drive)
      ).pick(config[drive], {
        accept,
        multiple,
        maxBytes: MAX_IMPORT_BYTES,
        locale,
        authWindow,
        signal: controller.signal,
        labels: t.picker,
      });
      if (files.length > 0 && !controller.signal.aborted) {
        const list = new DataTransfer();
        files.forEach((file) => list.items.add(file));
        onFiles(list.files);
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(driveErrorText(err, drive, t));
    } finally {
      // A sign-in window left open by a failure (the landing page closes it after a sign-in).
      authWindow?.close();
      // A cancelled pick may settle after another one started.
      setBusy((current) => (current?.controller === controller ? null : current));
    }
  }

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        role="group"
        aria-label={t.import.or}
        className="flex flex-wrap items-center justify-center gap-1.5"
      >
        <span className="text-label-sm text-on-surface-variant">{t.import.or}</span>
        {drives.map((drive) => (
          <button
            key={drive}
            type="button"
            disabled={busy !== null}
            onClick={() => void open(drive)}
            aria-label={fmt(multiple ? t.import.many : t.import.one, { drive: t.names[drive] })}
            className={DRIVE_BUTTON}
          >
            <SvgIcon d={ic_add_to_drive} size={16} className="text-primary" />
            {t.names[drive]}
          </button>
        ))}
      </div>
      {busy && (
        <p role="status" className="flex items-center gap-2 text-label-sm text-on-surface-variant">
          {fmt(t.import.busy, { drive: t.names[busy.drive] })}
          <button
            type="button"
            onClick={() => {
              busy.controller.abort();
              setBusy(null);
            }}
            className="rounded-md px-2 py-0.5 font-semibold text-primary hover:bg-surface-container-high"
          >
            {t.cancel}
          </button>
        </p>
      )}
      {error && (
        <p role="alert" className="max-w-sm text-center text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
