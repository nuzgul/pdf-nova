'use client';

import NextLink from 'next/link';
import { useState, type ComponentProps } from 'react';
import { useI18n } from './client';
import { localizePath } from './config';

type NextLinkProps = ComponentProps<typeof NextLink>;

/**
 * Drop-in for next/link that keeps internal links in the current locale: `href="/tools"` becomes
 * `/fr/tools` on French pages and stays `/tools` in English. External, #hash and /api/ hrefs are untouched.
 * Use next/link directly only to link to a specific locale (the language switcher).
 *
 * `prefetch="intent"` prefetches only once the pointer reaches the link or it gets keyboard focus, instead of
 * as soon as it scrolls into view — for long lists of tool links, where viewport prefetching would download
 * dozens of pages nobody opens.
 */
export default function Link({
  href,
  prefetch,
  ...props
}: Omit<NextLinkProps, 'prefetch'> & { prefetch?: NextLinkProps['prefetch'] | 'intent' }) {
  const { locale } = useI18n();
  const [intent, setIntent] = useState(false);
  const waiting = prefetch === 'intent' && !intent;
  const onIntent = () => setIntent(true);
  return (
    <NextLink
      href={typeof href === 'string' ? localizePath(locale, href) : href}
      prefetch={prefetch === 'intent' ? (intent ? null : false) : prefetch}
      {...(waiting ? { onPointerEnter: onIntent, onFocus: onIntent } : {})}
      {...props}
    />
  );
}
