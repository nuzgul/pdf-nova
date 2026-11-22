'use client';

import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { ic_check, ic_language } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import {
  LOCALE_NAMES,
  LOCALE_READY,
  LOCALES,
  localizePath,
  rememberLocale,
  splitLocale,
  type Locale,
} from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { savePreferences } from '@/lib/preferences';
import { cn } from '@/lib/utils/cn';

/** The current page in every language (same path, other locale prefix). */
function useTargets(
  locales: readonly Locale[],
  query: string,
): { locale: Locale; href: string; name: string }[] {
  // While prerendering, English pages see their internal /en/… path; splitLocale strips it either way.
  const { locale: current, path } = splitLocale(usePathname() ?? '/');
  // Only finished translations are offered (an unfinished one would show English text).
  return locales
    .filter((locale) => LOCALE_READY[locale] || locale === current)
    .map((locale) => ({
      locale,
      href: localizePath(locale, path + query),
      name: LOCALE_NAMES[locale],
    }));
}

function LanguageLink({
  target,
  current,
  className,
  onClick,
}: {
  target: { locale: Locale; href: string; name: string };
  current: boolean;
  className: string;
  onClick?: () => void;
}) {
  return (
    // next/link directly: the href already carries the target locale.
    <NextLink
      href={target.href}
      hrefLang={target.locale}
      lang={target.locale}
      prefetch={false}
      aria-current={current ? 'true' : undefined}
      className={className}
      onClick={() => {
        // A manual choice beats the browser language from now on (src/proxy.ts), here and on the account.
        rememberLocale(target.locale);
        savePreferences({ locale: target.locale });
        onClick?.();
      }}
    >
      <span className="flex-1">{target.name}</span>
      {current && <SvgIcon d={ic_check} size={16} className="text-primary" />}
    </NextLink>
  );
}

/**
 * Language switcher: a globe + the current code that opens a list of the six languages, each in its own
 * name, linking to the same page in that language. `variant="list"` renders the list inline (mobile
 * drawer). A click remembers the choice (LANG_COOKIE + the signed-in account), which then beats the
 * browser language on unprefixed URLs.
 */
export function LanguageSwitcher({
  variant = 'menu',
  up = false,
  className,
  locales = LOCALES,
  query = '',
  label,
}: {
  variant?: 'menu' | 'list';
  /** Open the menu above the button (footer). */
  up?: boolean;
  className?: string;
  /** Languages offered (the admin dashboard has fewer than the site). */
  locales?: readonly Locale[];
  /** `?a=b` kept on every target (private pages whose state is in the query, e.g. admin filters). */
  query?: string;
  /** Accessible name of the list (default: "Language" in the page language). */
  label?: string;
}) {
  const { locale, m } = useI18n();
  const targets = useTargets(locales, query);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const escape = event instanceof KeyboardEvent;
      if (escape ? event.key === 'Escape' : !ref.current?.contains(event.target as Node)) {
        setOpen(false);
        if (escape) buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  if (variant === 'list') {
    return (
      <nav aria-label={m.chrome.language} className={className}>
        <p className="flex items-center gap-1.5 px-3 pb-2 text-section-header tracking-wider text-on-surface-variant uppercase">
          <SvgIcon d={ic_language} size={16} /> {m.chrome.language}
        </p>
        <ul className="grid grid-cols-2 gap-0.5">
          {targets.map((target) => (
            <li key={target.locale}>
              <LanguageLink
                target={target}
                current={target.locale === locale}
                className={cn(
                  'flex min-h-11 items-center gap-2 rounded-lg px-3 text-body-md',
                  target.locale === locale
                    ? 'bg-surface-container-high font-semibold text-on-surface'
                    : 'text-on-surface hover:bg-surface-container-high',
                )}
              />
            </li>
          ))}
        </ul>
      </nav>
    );
  }

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={fmt(m.chrome.currentLanguage, { language: LOCALE_NAMES[locale] })}
        title={label ?? m.chrome.changeLanguage}
        onClick={() => setOpen((value) => !value)}
        className="hit-44 flex h-8 items-center gap-1 rounded-full px-2 text-label-md font-semibold text-on-surface-variant uppercase transition-colors hover:bg-surface-container-high hover:text-on-surface"
      >
        <SvgIcon d={ic_language} size={18} />
        <span>{locale}</span>
      </button>
      <ul
        id={listId}
        aria-label={label}
        data-state={open ? 'open' : 'closed'}
        data-up={up || undefined}
        className={cn(
          'motion-menu absolute end-0 z-[60] w-44 rounded-xl border border-hairline bg-surface-container-lowest p-1 shadow-xl',
          up ? 'bottom-full mb-2' : 'top-full mt-2',
        )}
      >
        {targets.map((target) => (
          <li key={target.locale}>
            <LanguageLink
              target={target}
              current={target.locale === locale}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-body-md',
                target.locale === locale
                  ? 'font-semibold text-on-surface'
                  : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
              )}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
