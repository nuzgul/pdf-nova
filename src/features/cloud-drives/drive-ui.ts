'use client';

import type { DriveId } from '@/config/cloud-drives';
import { siteConfig } from '@/config/site';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/drives';
import { useWorkspaceMessages } from '@/i18n/workspace';
import type { DriveModule } from '@/lib/cloud-drives/http';
import { DriveError } from '@/lib/cloud-drives/session';

/** Shared by the drive buttons (file picker, result card, account card). */

export type DrivesText = typeof en;

export function useDriveText(): DrivesText {
  return useWorkspaceMessages('drives', en);
}

/** Provider code (and its official SDK) loads on the first click only, never with the page. */
const LOADERS = {
  google: () => import('@/lib/cloud-drives/google'),
  dropbox: () => import('@/lib/cloud-drives/dropbox'),
  microsoft: () => import('@/lib/cloud-drives/microsoft'),
} satisfies Record<DriveId, unknown>;

export async function loadDrive(drive: DriveId): Promise<DriveModule<unknown>> {
  return (await LOADERS[drive]()).default as DriveModule<unknown>;
}

/** Same cap as files chosen from the device (siteConfig.localMaxFileMb). */
export const MAX_IMPORT_BYTES = siteConfig.localMaxFileMb * 1024 * 1024;

/** The message for a failed drive action, or null when the visitor simply cancelled. */
export function driveErrorText(error: unknown, drive: DriveId, t: DrivesText): string | null {
  const code = error instanceof DriveError ? error.code : 'failed';
  if (code === 'cancelled') return null;
  if (code === 'tooLarge')
    return fmt(t.errors.tooLarge, {
      name: (error as DriveError).fileName ?? '',
      max: siteConfig.localMaxFileMb,
    });
  return fmt(t.errors[code], { drive: t.names[drive] });
}

/** Small pill buttons next to "Or open from" / "Save to". */
export const DRIVE_BUTTON =
  'inline-flex min-h-8 pointer-coarse:min-h-11 items-center gap-1 rounded-full border border-outline-variant/70 bg-surface-container-lowest px-3 py-1 text-label-sm font-semibold text-on-surface transition-colors hover:bg-surface-container-high focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container disabled:opacity-50';
