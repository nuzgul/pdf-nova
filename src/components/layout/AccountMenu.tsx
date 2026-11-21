'use client';

import Link from '@/i18n/Link';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { ic_person } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { stripBasePath, withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { LANG_COOKIE, localizePath, rememberLocale, splitLocale } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { initialsOf } from '@/lib/auth/initials';
import { THEME_STORAGE_KEY, type Preferences } from '@/lib/preferences';
import { cn } from '@/lib/utils/cn';

/** Fired by the account page after a change (e.g. a new name) so this menu refreshes. */
export const ACCOUNT_CHANGED_EVENT = 'pdfnova:account-changed';

type Me = {
  configured: boolean;
  user: { name: string; email: string } | null;
  preferences?: Preferences | null;
};

/**
 * A signed-in account's saved language/theme, applied on a device that has no choice of its own yet
 * (e.g. the first sign-in on a new phone). A choice made on this device always wins: it is saved locally
 * and to the account at the same time (LanguageSwitcher, ThemeToggle).
 */
function applyAccountPreferences(prefs: Preferences, pathname: string) {
  if (prefs.theme) {
    try {
      if (!localStorage.getItem(THEME_STORAGE_KEY)) {
        localStorage.setItem(THEME_STORAGE_KEY, prefs.theme);
        document.documentElement.dataset.theme = prefs.theme;
      }
    } catch {
      // Storage blocked: keep the system theme.
    }
  }
  if (prefs.locale && !document.cookie.split('; ').some((c) => c.startsWith(`${LANG_COOKIE}=`))) {
    rememberLocale(prefs.locale);
    const here = splitLocale(pathname);
    if (here.locale !== prefs.locale)
      // A full load: another language is another root layout (and the theme script must run again).
      window.location.replace(
        withBasePath(localizePath(prefs.locale, here.path)) + window.location.search + window.location.hash,
      );
  }
}

const itemClasses =
  'flex min-h-10 w-full items-center rounded-lg px-3 text-start text-body-md text-on-surface hover:bg-surface-container-high';

/** The signed-in state from the server, or null when it cannot be read. Never throws. */
async function loadMe(): Promise<Me | null> {
  try {
    const response = await fetch(withBasePath('/api/account/me'), {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    return response.ok ? ((await response.json()) as Me) : null;
  } catch {
    return null;
  }
}

/**
 * The person icon in the site and app headers. Signed out: Sign in, Create account, Continue as guest.
 * Signed in: initials, name, email, Account and Sign out. A small client island; the headers around it
 * stay Server Components and the pages stay static (the session is fetched after load, from
 * /api/account/me, which never exposes the session token).
 */
export function AccountMenu({ className }: { className?: string }) {
  const { m } = useI18n();
  const t = m.ui.account;
  // `loaded` stays null until the first answer; `unavailable` means the last answer failed.
  const [loaded, setLoaded] = useState<{ me: Me | null } | null>(null);
  // The menu is open for one page only: navigating away closes it without an effect.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = usePathname();
  const open = openFor === pathname;
  const setOpen = (value: boolean) => setOpenFor(value ? pathname : null);

  const refresh = useCallback(() => {
    void loadMe().then((me) => {
      setLoaded({ me });
      if (me?.preferences) applyAccountPreferences(me.preferences, stripBasePath(window.location.pathname));
    });
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener(ACCOUNT_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(ACCOUNT_CHANGED_EVENT, refresh);
  }, [refresh]);

  // Opening the menu puts focus on its first item, as menu buttons are expected to.
  useEffect(() => {
    if (open) rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpenFor(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  function items(): HTMLElement[] {
    return Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.stopPropagation();
      setOpen(false);
      buttonRef.current?.focus();
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && open) {
      event.preventDefault();
      const list = items();
      const index = list.indexOf(document.activeElement as HTMLElement);
      const nextIndex =
        event.key === 'ArrowDown' ? (index + 1) % list.length : (index - 1 + list.length) % list.length;
      list[nextIndex]?.focus();
    }
  }

  async function signOut() {
    try {
      await fetch(withBasePath('/api/auth/sign-out'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: '{}',
        credentials: 'same-origin',
      });
    } finally {
      // Reload so every page and the header read the new (signed-out) state from the server.
      window.location.reload();
    }
  }

  const me = loaded?.me ?? null;
  const unavailable = loaded !== null && loaded.me === null;
  const user = me?.user ?? null;
  // The page to come back to, in the page's language (prerendered English pages report `/en/…`).
  const here = splitLocale(pathname);
  const onAuthPage = /^\/(?:sign-in|sign-up|forgot-password|reset-password)(?:\/|$)/.test(here.path);
  const next =
    here.path === '/' || onAuthPage
      ? ''
      : `?next=${encodeURIComponent(localizePath(here.locale, here.path))}`;

  return (
    <div
      ref={rootRef}
      className={cn('relative', className)}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (open && !rootRef.current?.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={user ? fmt(t.menuLabelFor, { name: user.name }) : t.menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => {
          setOpen(!open);
          if (!open) refresh();
        }}
        className="hit-44 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-label-md text-on-primary"
      >
        {user ? initialsOf(user.name, user.email) : <SvgIcon d={ic_person} size={18} />}
      </button>
      {/* Always rendered: data-state lets the menu grow in from its corner and shrink back on close (globals.css
          .motion-menu); while closed it is display: none, so it is out of the tab order and the accessibility tree. */}
      <div
        id={menuId}
        role="menu"
        aria-label={t.menu}
        data-state={open ? 'open' : 'closed'}
        className="motion-menu absolute end-0 top-full z-[60] mt-2 flex w-64 flex-col gap-0.5 rounded-xl border border-hairline bg-surface-container-lowest p-2 shadow-xl"
      >
        {user ? (
          <>
            <div className="px-3 py-2">
              <p className="truncate text-title-sm text-on-surface">{user.name}</p>
              <p className="truncate text-body-sm text-on-surface-variant">{user.email}</p>
            </div>
            <Link href="/dashboard" role="menuitem" className={itemClasses} onClick={() => setOpen(false)}>
              {t.dashboard}
            </Link>
            <Link href="/account" role="menuitem" className={itemClasses} onClick={() => setOpen(false)}>
              {t.account}
            </Link>
            <Link
              href="/account#billing"
              role="menuitem"
              className={itemClasses}
              onClick={() => setOpen(false)}
            >
              {t.billing}
            </Link>
            <button type="button" role="menuitem" className={itemClasses} onClick={() => void signOut()}>
              {t.signOut}
            </button>
          </>
        ) : me && !me.configured ? (
          <>
            <p className="px-3 py-2 text-body-sm text-on-surface-variant">{t.notConfigured}</p>
            <button type="button" role="menuitem" className={itemClasses} onClick={() => setOpen(false)}>
              {t.continueAsGuest}
            </button>
          </>
        ) : (
          <>
            {unavailable && <p className="px-3 py-2 text-body-sm text-on-surface-variant">{t.unavailable}</p>}
            <Link
              href={`/sign-in${next}`}
              role="menuitem"
              className={itemClasses}
              onClick={() => setOpen(false)}
            >
              {t.signIn}
            </Link>
            <Link
              href={`/sign-up${next}`}
              role="menuitem"
              className={itemClasses}
              onClick={() => setOpen(false)}
            >
              {t.createAccount}
            </Link>
            {/* The workspace home works without an account (session files, recent tools). */}
            <Link href="/dashboard" role="menuitem" className={itemClasses} onClick={() => setOpen(false)}>
              {t.dashboard}
            </Link>
            <button type="button" role="menuitem" className={itemClasses} onClick={() => setOpen(false)}>
              {t.continueAsGuest}
            </button>
            <p className="px-3 pt-1 pb-2 text-body-sm text-on-surface-variant">{t.freeWithoutAccount}</p>
          </>
        )}
      </div>
    </div>
  );
}
