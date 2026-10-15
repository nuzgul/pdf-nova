import { AppShell } from '@/components/layout/app/AppShell';
import { CloudDrivesProvider } from '@/features/cloud-drives/CloudDrivesProvider';
import { getCloudDriveConfig } from '@/services/cloud-drives';

/**
 * Workspace layout: Stitch app shell (sidebar + top bar) for tools, pricing and account pages. Also tells the
 * file pickers, result cards and account page which cloud drives are configured (public ids only).
 */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <CloudDrivesProvider config={getCloudDriveConfig()}>
      <AppShell>{children}</AppShell>
    </CloudDrivesProvider>
  );
}
