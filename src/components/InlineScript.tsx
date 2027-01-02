'use client';

/**
 * An inline script that runs while the browser parses the server's HTML, before the first paint (the theme
 * script of the root layout). React never runs a script it creates itself and warns in development when it
 * has to create one (a client render of the layout, e.g. after switching language): there the tag is typed
 * as plain text, a data block React accepts silently. From Next's guide "Preventing flash before hydration".
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
