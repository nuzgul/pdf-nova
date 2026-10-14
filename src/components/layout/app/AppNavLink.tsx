'use client';

import Link from '@/i18n/Link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { splitLocale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';

/** Sidebar link with the Stitch active state (bg-surface-container-high text-primary). `href` is locale-free. */
export function AppNavLink({
  href,
  icon,
  children,
  trailing,
}: {
  href: string;
  icon: ReactNode;
  children: ReactNode;
  trailing?: ReactNode;
}) {
  // Same value while prerendering (/en/…) and in the browser (/…): no hydration mismatch.
  const active = splitLocale(usePathname()).path === href;
  return (
    <Link
      href={href}
      // ~20 sidebar links on every workspace page: prefetch the one being pointed at, not all of them.
      prefetch="intent"
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex items-center gap-2 rounded-xl px-3 py-2 transition-all',
        active
          ? 'bg-surface-container-high text-title-sm text-primary'
          : 'text-label-md text-on-surface-variant hover:bg-surface-container hover:text-on-surface',
      )}
    >
      {icon}
      <span className="flex-1 truncate">{children}</span>
      {trailing}
    </Link>
  );
}
