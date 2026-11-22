'use client';

import Link from '@/i18n/Link';
import { usePathname } from 'next/navigation';
import { useRef, type ReactNode } from 'react';
import { ic_close, ic_menu } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useDialogHistory } from '@/hooks/useDialogHistory';
import { useI18n } from '@/i18n/client';
import { splitLocale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';

export interface DrawerSection {
  title?: string;
  links: { label: string; href: string }[];
}

/**
 * Navigation drawer for small screens, built on the native <dialog> element
 * (focus trapping, Esc to close and inert background come for free). Back closes it (useDialogHistory) and the
 * page behind does not scroll while it is open (`data-scroll-lock`, globals.css).
 */
export function MobileNavDrawer({
  sections,
  footer,
  className,
  label,
}: {
  /** Locale-free hrefs (Link adds the locale). */
  sections: DrawerSection[];
  footer?: ReactNode;
  className?: string;
  label?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const { m } = useI18n();
  // Same value while prerendering (/en/…) and in the browser (/…): no hydration mismatch.
  const current = splitLocale(pathname).path;

  // Back closes the drawer; a route change closes it without stepping back.
  const { open, closeForNavigation } = useDialogHistory(ref);

  return (
    <>
      <button
        type="button"
        aria-label={label ?? m.chrome.openMenu}
        aria-haspopup="dialog"
        onClick={open}
        className={cn(
          'hit-44 inline-flex h-10 w-10 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
          className,
        )}
      >
        <SvgIcon d={ic_menu} size={22} />
      </button>
      <dialog
        ref={ref}
        aria-label={m.chrome.siteNavigation}
        data-scroll-lock
        className="motion-sheet m-0 ms-auto h-dvh max-h-dvh w-[min(20rem,85vw)] max-w-none bg-surface-container-lowest p-0 text-on-surface shadow-2xl backdrop:bg-on-surface/30"
        onClick={(e) => {
          // Click on the backdrop (the dialog element itself) closes the drawer.
          if (e.target === e.currentTarget) e.currentTarget.close();
          // A link to the page already shown (or the current language) causes no route change, which is what
          // normally closes the drawer: close it here (the link's own replace takes over the history entry).
          const link = (e.target as Element).closest?.('a[href]');
          if (link) {
            const to = new URL((link as HTMLAnchorElement).href, location.href);
            if (
              to.origin === location.origin &&
              to.pathname + to.search === location.pathname + location.search
            )
              closeForNavigation();
          }
        }}
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-end px-4 py-3">
            <button
              type="button"
              aria-label={m.chrome.closeMenu}
              onClick={() => ref.current?.close()}
              className="hit-44 inline-flex h-10 w-10 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high"
            >
              <SvgIcon d={ic_close} size={22} />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-3 pb-6" aria-label={m.chrome.mobileNavigation}>
            {sections.map((section, i) => (
              <div key={section.title ?? i} className="mb-5">
                {section.title && (
                  <p className="px-3 pb-2 text-section-header tracking-wider text-on-surface-variant uppercase">
                    {section.title}
                  </p>
                )}
                <ul className="flex flex-col gap-0.5">
                  {section.links.map((link) => {
                    const active = current === link.href;
                    return (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          // Takes the place of the drawer's own history entry, so Back returns to the page before.
                          replace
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
