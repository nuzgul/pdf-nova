'use client';

import { useEffect, useState } from 'react';
import Link from '@/i18n/Link';
import { buttonClasses } from '@/components/ui/Button';
import { useI18n } from '@/i18n/client';
import { isChunkLoadError, reloadForStaleBuild, staleBuildReloadDue } from '@/lib/stale-build';

/** A runtime error under a language: shown inside the layout, in the visitor's language, with a retry. */
export default function LangError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  const { m } = useI18n();
  const stale = isChunkLoadError(error);
  // A tab left open across a deploy: reload once into the new build instead of showing the error.
  const [reloading] = useState(() => staleBuildReloadDue(error));
  useEffect(() => {
    // Only the error's name and server digest: never its message (it may hold document details).
    const e = error as { name?: string; digest?: string } | null;
    console.error(`[page error] ${e?.name ?? 'Error'} ${e?.digest ?? ''}`);
    if (reloading) reloadForStaleBuild();
  }, [error, reloading]);
  if (reloading) return null;
  return (
    <main id="main" className="app-canvas flex min-h-screen items-center justify-center px-4 py-20 sm:px-6">
      <div role="alert" className="flex max-w-lg flex-col items-center gap-4 text-center">
        <h1 className="text-headline-xl-mobile text-on-surface sm:text-headline-xl">
          {m.chrome.errorHeading}
        </h1>
        <p className="text-body-lg text-on-surface-variant">{m.chrome.errorBody}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => (stale ? window.location.reload() : (retry ?? reset)?.())}
            className={buttonClasses()}
          >
            {m.chrome.errorRetry}
          </button>
          <Link href="/" className={buttonClasses({ variant: 'tonal' })}>
            {m.chrome.errorHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
