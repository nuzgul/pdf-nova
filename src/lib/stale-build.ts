/**
 * A tab opened before a deploy still runs the old build: when it opens another page, it asks for script files the
 * new build no longer has (404, or 502 while the server restarts) and the page crashes with a ChunkLoadError.
 * "Try again" re-renders with the same missing file, so the only cure is a full reload, which fetches the new build.
 */
const KEY = 'pdfnova:stale-build-reload';

export function isChunkLoadError(error: unknown): boolean {
  const e = error as { name?: string; message?: string } | null;
  return (
    e?.name === 'ChunkLoadError' ||
    /Failed to load chunk|Loading chunk [\w-]+ failed|dynamically imported module|Importing a module script failed/i.test(
      e?.message ?? '',
    )
  );
}

/** True when the error page should reload instead of showing: a chunk error and no such reload a moment ago. */
export function staleBuildReloadDue(error: unknown, now = Date.now()): boolean {
  if (!isChunkLoadError(error)) return false;
  try {
    // ponytail: one reload per 30 s per tab stops a loop while the server is down (e.g. mid-deploy).
    return now - Number(sessionStorage.getItem(KEY) ?? 0) >= 30_000;
  } catch {
    return false; // no storage (server render, blocked storage): no loop guard, so no automatic reload
  }
}

export function reloadForStaleBuild(now = Date.now()): void {
  try {
    sessionStorage.setItem(KEY, String(now));
  } catch {
    return; // cannot record the reload, so do not risk a loop
  }
  window.location.reload();
}
