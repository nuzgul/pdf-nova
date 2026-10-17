'use client';

/** The analytics queries failed (e.g. the database is unreadable). The rest of the admin keeps working. */
export default function AnalyticsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-error/40 bg-error/5 p-5">
      <p className="text-title-sm text-on-surface">Analytics could not be loaded</p>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        The numbers could not be read from the database. Try again; if it keeps failing, check System Health.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-3 rounded-md bg-primary px-3 py-1.5 text-label-md text-on-primary"
      >
        Try again
      </button>
    </div>
  );
}
