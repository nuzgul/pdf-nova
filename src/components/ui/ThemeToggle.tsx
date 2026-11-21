'use client';

import { useLayoutEffect } from 'react';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { ic_dark_mode, ic_light_mode } from '@/components/icons/paths';
import { useI18n } from '@/i18n/client';
import { savePreferences, THEME_STORAGE_KEY } from '@/lib/preferences';

/**
 * Light/dark switch. The first paint's theme comes from the inline script in app/[lang]/layout.tsx (saved
 * choice, else the system setting, which it keeps following until the visitor picks one here).
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const label = useI18n().m.ui.theme.toggle;
  function toggle() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Storage blocked: the switch still works for this page view.
    }
    savePreferences({ theme: next });
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`hit-44 flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface ${className}`}
    >
      <SvgIcon d={ic_dark_mode} size={18} className="dark:hidden" />
      <SvgIcon d={ic_light_mode} size={18} className="hidden dark:block" />
    </button>
  );
}

/**
 * Moving to another language is another root layout: React re-creates <html> without the data-theme the inline
 * script set at page load. This puts it back before the browser paints (same rule as the script).
 */
export function ThemeSync() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (root.dataset.theme) return;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Storage blocked: follow the system.
    }
    root.dataset.theme =
      saved === 'light' || saved === 'dark'
        ? saved
        : matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light';
  }, []);
  return null;
}
