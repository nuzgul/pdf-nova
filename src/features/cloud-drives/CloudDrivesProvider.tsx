'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { DRIVE_IDS, type CloudDriveConfig, type DriveId } from '@/config/cloud-drives';

/**
 * Which cloud drives this site offers (set by the (workspace) layout from the server env; docs/CLOUD_DRIVES.md).
 * Without a provider, or with nothing configured, every drive button stays hidden. Kept free of strings and
 * provider code: it sits in the shared layout.
 */
const DrivesContext = createContext<CloudDriveConfig>({});

export function CloudDrivesProvider({ config, children }: { config: CloudDriveConfig; children: ReactNode }) {
  return <DrivesContext.Provider value={config}>{children}</DrivesContext.Provider>;
}

export function useCloudDrives(): { config: CloudDriveConfig; drives: DriveId[] } {
  const config = useContext(DrivesContext);
  return { config, drives: DRIVE_IDS.filter((id) => config[id]) };
}
