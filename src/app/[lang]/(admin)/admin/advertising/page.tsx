import { adminPage } from '@/features/admin/server';
import { NoAccess, NotAvailable, PageHeader } from '@/features/admin/ui';

export default async function AdminAdvertising() {
  const admin = await adminPage('overview.read');
  if (!admin) return <NoAccess />;
  return (
    <>
      <PageHeader title="Advertising & rewards" />
      <NotAvailable title="No advertising provider on the website: configuration required">
        <p>
          The website shows no ads and has no reward-credit system: there is no ad network script, no
          placements, no impressions and no ad revenue. Nothing is estimated here.
        </p>
        <p>
          The Android app&apos;s AdMob units belong to the app only — AdMob does not serve website ads. A
          website needs its own provider (for example Google AdSense or Ad Manager), an approved site, a
          consent banner for EEA visitors, and server-verified reward events before this module can show real
          data.
        </p>
      </NotAvailable>
    </>
  );
}
