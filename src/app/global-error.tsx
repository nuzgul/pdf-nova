'use client';

/**
 * Last resort when even the root layout fails: it replaces the layout, so there is no i18n context, no styles
 * and no providers. Plain English on purpose; the per-language error page (`[lang]/error.tsx`) handles the rest.
 */
export default function GlobalError({
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: '4rem 1rem' }}>
        <h1>Something went wrong</h1>
        <p>The page could not be shown. Try again, or reload it.</p>
        <button type="button" onClick={() => (retry ?? reset)?.()}>
          Try again
        </button>
      </body>
    </html>
  );
}
