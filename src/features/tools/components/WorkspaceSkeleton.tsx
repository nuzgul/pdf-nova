/** Placeholder with the studio's 3-column footprint while a workspace chunk loads (prevents layout shift). */
export function WorkspaceSkeleton() {
  return (
    <div className="mx-auto max-w-[1720px] px-4 py-6 sm:px-6" aria-busy="true" aria-label="Loading tool">
      <div className="grid min-h-[420px] grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="bg-surface-container-lowest animate-pulse rounded-2xl shadow-sm lg:col-span-3" />
        <div className="bg-surface-container-lowest animate-pulse rounded-2xl shadow-sm lg:col-span-6" />
        <div className="bg-surface-container-lowest animate-pulse rounded-2xl shadow-sm lg:col-span-3" />
      </div>
    </div>
  );
}
