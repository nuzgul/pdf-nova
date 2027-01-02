'use client';

import { useState, useSyncExternalStore } from 'react';
import { buttonClasses } from '@/components/ui/Button';
import type { DriveId } from '@/config/cloud-drives';
import { fmt } from '@/i18n/format';
import {
  getSession,
  openAuthWindowIfNeeded,
  sessionsVersion,
  subscribeSessions,
} from '@/lib/cloud-drives/session';
import { useCloudDrives } from './CloudDrivesProvider';
import { driveErrorText, loadDrive, useDriveText } from './drive-ui';

/**
 * Account page "Cloud drives" card body: the configured drives and whether this tab is connected to each.
 * Connections are per tab and in memory only (src/lib/cloud-drives/session.ts), so nothing is stored on the account.
 */
export function ConnectedDrives({ notConfigured }: { notConfigured: string }) {
  const { config, drives } = useCloudDrives();
  const t = useDriveText();
  useSyncExternalStore(subscribeSessions, sessionsVersion, () => 0);
  const [busy, setBusy] = useState<DriveId | null>(null);
  const [error, setError] = useState<string | null>(null);
  if (drives.length === 0) return <p className="text-body-md text-on-surface-variant">{notConfigured}</p>;

  async function toggle(drive: DriveId) {
    const connected = Boolean(getSession(drive));
    const authWindow = connected ? undefined : openAuthWindowIfNeeded(drive, 'connect');
    setBusy(drive);
    setError(null);
    try {
      const provider = await loadDrive(drive);
      if (connected) await provider.disconnect(config[drive]);
      else await provider.connect(config[drive], { authWindow });
    } catch (err) {
      setError(driveErrorText(err, drive, t));
    } finally {
      authWindow?.close();
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col divide-y divide-outline-variant/40">
        {drives.map((drive) => {
          const connected = Boolean(getSession(drive));
          return (
            <li key={drive} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div className="min-w-0">
                <p className="text-title-sm text-on-surface">{t.names[drive]}</p>
                <p className="text-body-sm text-on-surface-variant">
                  {busy === drive ? t.account.busy : connected ? t.account.connected : t.account.notConnected}
                </p>
                {drive === 'microsoft' && (
                  <p className="text-label-sm text-on-surface-variant">{t.account.microsoftNote}</p>
                )}
              </div>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void toggle(drive)}
                aria-label={fmt(connected ? t.account.disconnectDrive : t.account.connectDrive, {
                  drive: t.names[drive],
                })}
                className={buttonClasses({ variant: connected ? 'neutral' : 'tonal', size: 'sm' })}
              >
                {connected ? t.account.disconnect : t.account.connect}
              </button>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
