import { getAdminText } from '@/features/admin/i18n';

/** Shown while the analytics queries run (date filters re-render the page on the server). */
export default async function Loading() {
  const { t } = await getAdminText('admin-analytics');
  return (
    <div role="status" aria-live="polite" className="animate-pulse">
      <span className="sr-only">{t.loading}</span>
      <div className="mb-5 h-8 w-48 rounded-md bg-surface-container-high" />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-24 rounded-xl bg-surface-container" />
        ))}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="h-52 rounded-xl bg-surface-container" />
        <div className="h-52 rounded-xl bg-surface-container" />
      </div>
    </div>
  );
}
