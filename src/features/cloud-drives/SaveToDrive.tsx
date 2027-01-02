'use client';

import { useState } from 'react';
import { ic_cloud_upload, ic_open_in_new } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import type { DriveId } from '@/config/cloud-drives';
import { fmt } from '@/i18n/format';
import type { SavedFile } from '@/lib/cloud-drives/http';
import { openAuthWindowIfNeeded } from '@/lib/cloud-drives/session';
import { useCloudDrives } from './CloudDrivesProvider';
import { DRIVE_BUTTON, driveErrorText, loadDrive, useDriveText } from './drive-ui';

type SaveState =
  | { drive: DriveId; status: 'busy'; controller: AbortController }
  | { drive: DriveId; status: 'done'; saved: SavedFile[] }
  | { drive: DriveId; status: 'error'; message: string };

/** "Save to Google Drive / Dropbox / OneDrive" on a result card: uploads straight from this tab to the drive. */
export function SaveToDrive({ files }: { files: { name: string; blob: Blob }[] }) {
  const { config, drives } = useCloudDrives();
  const t = useDriveText();
  const [state, setState] = useState<SaveState | null>(null);
  if (drives.length === 0 || files.length === 0) return null;
  const busy = state?.status === 'busy';

  async function save(drive: DriveId) {
    const authWindow = openAuthWindowIfNeeded(drive, 'save');
    const controller = new AbortController();
    setState({ drive, status: 'busy', controller });
    const settle = (next: SaveState | null) =>
      setState((current) =>
        current?.status === 'busy' && current.controller === controller ? next : current,
      );
    try {
      const provider = await loadDrive(drive);
      const saved: SavedFile[] = [];
      for (const file of files)
        saved.push(
          await provider.save(config[drive], file.blob, file.name, { authWindow, signal: controller.signal }),
        );
      settle({ drive, status: 'done', saved });
    } catch (err) {
      const message = controller.signal.aborted ? null : driveErrorText(err, drive, t);
      settle(message ? { drive, status: 'error', message } : null);
    } finally {
      authWindow?.close();
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div role="group" aria-label={t.save.label} className="flex flex-wrap items-center gap-1.5">
        <span className="text-label-sm text-on-surface-variant">{t.save.label}</span>
        {drives.map((drive) => (
          <button
            key={drive}
            type="button"
            disabled={busy}
            onClick={() => void save(drive)}
            aria-label={fmt(t.save.to, { drive: t.names[drive] })}
            className={DRIVE_BUTTON}
          >
            <SvgIcon d={ic_cloud_upload} size={16} className="text-primary" />
            {t.names[drive]}
          </button>
        ))}
      </div>
      {state?.status === 'busy' && (
        <p role="status" className="flex items-center gap-2 text-label-sm text-on-surface-variant">
          {fmt(t.save.busy, { drive: t.names[state.drive] })}
          <button
            type="button"
            onClick={() => {
              state.controller.abort();
              setState(null);
            }}
            className="rounded-md px-2 py-0.5 font-semibold text-primary hover:bg-surface-container-high"
          >
            {t.cancel}
          </button>
        </p>
      )}
      {state?.status === 'done' && (
        <ul role="status" className="flex flex-col gap-0.5 text-label-sm text-tertiary">
          {state.saved.map((file, i) => (
            <li key={`${file.name}-${i}`} className="flex flex-wrap items-center gap-x-2">
              <span className="min-w-0 break-all">
                {fmt(t.save.done, { drive: t.names[state.drive], name: file.name })}
              </span>
              {file.url && (
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 font-semibold text-primary hover:underline"
                >
                  {fmt(t.save.open, { drive: t.names[state.drive] })}
                  <SvgIcon d={ic_open_in_new} size={14} className="rtl:-scale-x-100" />
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {state?.status === 'error' && (
        <p role="alert" className="text-body-sm text-error">
          {state.message}
        </p>
      )}
    </div>
  );
}
