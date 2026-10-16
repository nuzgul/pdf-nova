import { adminPage } from '@/features/admin/server';
import { NoAccess, NotAvailable, PageHeader } from '@/features/admin/ui';

export default async function AdminContent() {
  const admin = await adminPage('tools.read');
  if (!admin) return <NoAccess />;
  return (
    <>
      <PageHeader title="Content & SEO" />
      <NotAvailable title="Content management is not built yet">
        <p>
          Today all page text, tool descriptions, FAQs, metadata, canonicals and sitemap rules live in the
          code (tool registry and translation files in six languages) and are server-rendered for SEO. Changes
          ship with a deploy.
        </p>
        <p>
          A safe editor needs a content store with Draft → Preview → Publish, per-language entries and
          server-side rendering of published content only. It is planned as a later phase; until then there is
          nothing to edit here, so no button pretends otherwise.
        </p>
      </NotAvailable>
    </>
  );
}
