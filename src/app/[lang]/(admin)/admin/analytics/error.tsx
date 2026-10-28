'use client';

import { useWorkspaceMessages } from '@/i18n/workspace';
import en from '@/i18n/messages/en/workspaces/admin-analytics';

/** The analytics queries failed (e.g. the database is unreadable). The rest of the admin keeps working. */
export default function AnalyticsError({ reset }: { error: Error; reset: () => void }) {
  const t = useWorkspaceMessages('admin-analytics', en).error;
  return (
    <div role="alert" className="rounded-xl border border-error/40 bg-error/5 p-5">
      <p className="text-title-sm text-on-surface">{t.title}</p>
      <p className="mt-1 text-body-sm text-on-surface-variant">{t.body}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-3 rounded-md bg-primary px-3 py-1.5 text-label-md text-on-primary"
      >
        {t.retry}
      </button>
    </div>
  );
}
