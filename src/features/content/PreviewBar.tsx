import { withBasePath } from '@/config/base-path';
import { isPreview } from '@/services/content/read';

/**
 * Shown on every page while an admin previews Content & SEO drafts (English: admin-only UI). Renders nothing
 * for everyone else; outside draft mode it costs one cookie check and keeps pages static.
 */
export async function PreviewBar() {
  if (!(await isPreview())) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-0 z-[95] flex flex-wrap items-center justify-center gap-3 bg-amber-300 px-4 py-2 text-label-md text-black"
      dir="ltr"
      lang="en"
    >
      <span>Preview — draft content (only you see this)</span>
      <form method="post" action={withBasePath('/api/admin/content/preview/exit')}>
        <button type="submit" className="rounded-md bg-black px-3 py-1 text-white hover:opacity-90">
          Exit preview
        </button>
      </form>
    </div>
  );
}
