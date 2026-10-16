import { adminPage } from '@/features/admin/server';
import { NoAccess, NotAvailable, PageHeader } from '@/features/admin/ui';

export default async function AdminSupport() {
  const admin = await adminPage('overview.read');
  if (!admin) return <NoAccess />;
  return (
    <>
      <PageHeader title="Support" />
      <NotAvailable title="No support tickets are collected by the website">
        <p>
          Visitors contact PDF NOVA by email (the contact and support addresses in the footer). Those messages
          arrive in the mailbox, not in the website, so there are no tickets to list here.
        </p>
        <p>
          A ticket system (contact form with spam protection, statuses, assignment, internal notes and email
          replies) is planned as a later phase. Documents are never attached to tickets automatically.
        </p>
      </NotAvailable>
    </>
  );
}
