'use client';

import { useI18n } from '@/i18n/client';

/**
 * Placeholder with the studio's 3-column footprint while a workspace chunk loads. Its height is the
 * workspace's own first-screen height, set by the tool page as `--ws-h` / `--ws-h-lg` (workspace-heights.ts),
 * so nothing below moves when the workspace replaces it (CLS).
 */
export function WorkspaceSkeleton() {
  const { m } = useI18n();
  return (
    <div
      className="mx-auto flex min-h-[var(--ws-h,468px)] max-w-[1720px] flex-col px-4 py-6 sm:px-6 lg:min-h-[var(--ws-h-lg,468px)]"
      aria-busy="true"
      aria-label={m.workspace.skeleton.loading}
    >
      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-3" />
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-6" />
        <div className="animate-pulse rounded-2xl bg-surface-container-lowest shadow-sm lg:col-span-3" />
      </div>
    </div>
  );
}
