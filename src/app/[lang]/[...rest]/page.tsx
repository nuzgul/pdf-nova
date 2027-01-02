import { notFound } from 'next/navigation';

/**
 * Any other path under a locale (e.g. /fr/a/b, or /xx/merge-pdf, which the proxy serves as /en/xx/merge-pdf)
 * is a real 404 rendered with the locale's layout and not-found page.
 */
export default function CatchAll() {
  notFound();
}
