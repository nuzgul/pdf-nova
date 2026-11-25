'use client';

import { useEffect, useState } from 'react';
import { isChunkLoadError, reloadForStaleBuild, staleBuildReloadDue } from '@/lib/stale-build';

/**
 * Last resort when even the root layout fails: it replaces the layout, so there is no i18n context, no styles
 * and no providers. Plain English on purpose; the per-language error page (`[lang]/error.tsx`) handles the rest.
 */
export default function GlobalError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  const stale = isChunkLoadError(error);
  // A tab left open across a deploy: reload once into the new build instead of showing the error.
  const [reloading] = useState(() => staleBuildReloadDue(error));
  useEffect(() => {
    if (reloading) reloadForStaleBuild();
  }, [reloading]);
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem' }}>
        {reloading ? null : (
          <>
            <h1>Something went wrong</h1>
            <p>The page could not be shown. Try again, or reload it.</p>
            <button type="button" onClick={() => (stale ? window.location.reload() : (retry ?? reset)?.())}>
              Try again
            </button>
          </>
        )}
      </body>
    </html>
  );
}
