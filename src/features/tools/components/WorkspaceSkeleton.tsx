'use client';

import { useI18n } from '@/i18n/client';

/** Placeholder with the studio's 3-column footprint while a workspace chunk loads (prevents layout shift). */
export function WorkspaceSkeleton() {
  const { m } = useI18n();
  return (
    <div
      className="mx-auto max-w-[1720px] px-4 py-6 sm:px-6"
      aria-busy="true"
      aria-label={m.workspace.skeleton.loading}
    >
      <div className="grid min-h-[420px] grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-3" />
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-6" />
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-3" />
      </div>
    </div>
  );
}
