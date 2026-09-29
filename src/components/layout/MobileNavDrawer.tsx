'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, type ReactNode } from 'react';
import { ic_close, ic_menu } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';

export interface DrawerSection {
  title?: string;
  links: { label: string; href: string }[];
}

/**
 * Navigation drawer for small screens, built on the native <dialog> element
 * (focus trapping, Esc to close and inert background come for free).
 */
export function MobileNavDrawer({
  sections,
  footer,
  className,
  label = 'Open menu',
}: {
  sections: DrawerSection[];
  footer?: ReactNode;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  // Close when navigating.
  useEffect(() => {
    ref.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className={cn(
          'inline-flex h-10 w-10 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
          className,
        )}
      >
        <SvgIcon d={ic_menu} size={22} />
      </button>
      <dialog
        ref={ref}
        aria-label="Site navigation"
        className="m-0 ml-auto h-dvh max-h-dvh w-[min(20rem,85vw)] max-w-none bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/30 open:animate-fade-in"
        onClick={(e) => {
          // Click on the backdrop (the dialog element itself) closes the drawer.
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-end px-4 py-3">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => ref.current?.close()}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_close} size={22} />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label="Mobile">
            {sections.map((section, i) => (
              <div key={section.title ?? i} className="mb-5">
                {section.title && (
                  <p className="px-3 pb-2 text-section-header tracking-wider text-on-surface-variant uppercase">
                    {section.title}
                  </p>
                )}
                <ul className="flex flex-col gap-0.5">
                  {section.links.map((link) => {
                    const active = pathname === link.href;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex min-h-11 items-center rounded-lg px-3 text-body-lg',
                            active
                              ? 'bg-primary-container font-semibold text-on-primary'
                              : 'text-on-surface hover:bg-surface-container-high',
                          )}
                        >
                          {link.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
          {footer && <div className="border-t border-surface-container-high p-4">{footer}</div>}
        </div>
      </dialog>
    </>
  );
}
