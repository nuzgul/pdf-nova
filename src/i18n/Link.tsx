'use client';

import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { useI18n } from './client';
import { localizePath } from './config';

/**
 * Drop-in for next/link that keeps internal links in the current locale: `href="/tools"` becomes
 * `/fr/tools` on French pages and stays `/tools` in English. External, #hash and /api/ hrefs are untouched.
 * Use next/link directly only to link to a specific locale (the language switcher).
 */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const { locale } = useI18n();
  return <NextLink href={typeof href === 'string' ? localizePath(locale, href) : href} {...props} />;
}
