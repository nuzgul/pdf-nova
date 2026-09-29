'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

/** Sidebar link with the Stitch active state (bg-surface-container-high text-primary). */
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
  const pathname = usePathname();
  const active = pathname === href;
  return (
    <Link
      href={href}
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
