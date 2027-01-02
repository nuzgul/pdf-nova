import 'server-only';
import { configuredDrives, type CloudDriveConfig } from '@/config/cloud-drives';
import { EntitlementService } from '@/lib/entitlements/service';
import { getServerEnv } from '@/lib/env';

/**
 * The cloud drives this site offers, with the public identifiers their browser SDKs need (docs/CLOUD_DRIVES.md).
 * A drive is listed only when all of its variables are set. Read at build time by the (workspace) layout.
 */
export function getCloudDriveConfig(): CloudDriveConfig {
  // ponytail: static pages only know the visitor plan (free). If drives ever become Pro-only, gate them on the
  // signed-in plan in the client instead of hiding them for everyone here.
  if (!EntitlementService.isFree('cloud.drives')) return {};
  const env = getServerEnv();
  const on = new Set(configuredDrives(env as unknown as Record<string, string | undefined>));
  return {
    ...(on.has('google') && {
      google: {
        clientId: env.GOOGLE_DRIVE_CLIENT_ID!,
        apiKey: env.GOOGLE_PICKER_API_KEY!,
        projectNumber: env.GOOGLE_CLOUD_PROJECT_NUMBER!,
      },
    }),
    ...(on.has('dropbox') && { dropbox: { appKey: env.DROPBOX_APP_KEY! } }),
    ...(on.has('microsoft') && { microsoft: { clientId: env.MICROSOFT_DRIVE_CLIENT_ID! } }),
  };
}
