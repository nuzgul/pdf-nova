'use client';

import { useId, useLayoutEffect } from 'react';
import { useI18n } from '@/i18n/client';
import { savePreferences, THEME_STORAGE_KEY } from '@/lib/preferences';

/**
 * Light/dark switch. The first paint's theme comes from the inline script in app/[lang]/layout.tsx (saved
 * choice, else the system setting, which it keeps following until the visitor picks one here).
 *
 * One drawing morphs between sun and moon (`.theme-toggle` in styles/chrome.css, driven by `data-theme` on <html>,
 * so the server and the browser render the same markup). The page itself changes theme as a circle opening
 * from the button (View Transitions API); browsers without it get a short colour fade, and reduced motion an
 * instant change.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const label = useI18n().m.ui.theme.toggle;
  const maskId = useId();

  function toggle(button: HTMLButtonElement) {
    const root = document.documentElement;
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      apply();
    } else if (!document.startViewTransition) {
      root.classList.add('theme-fade');
      apply();
      window.setTimeout(() => root.classList.remove('theme-fade'), 320);
    } else {
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.dataset.themeSwitch = '';
      const transition = document.startViewTransition(apply);
      void transition.ready
        .then(() =>
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            {
              duration: 460,
              easing: 'cubic-bezier(0.3, 0, 0.1, 1)',
              pseudoElement: '::view-transition-new(root)',
            },
          ),
        )
        .catch(() => {
          // The transition was skipped (e.g. the tab is hidden): the theme has changed all the same.
        });
      void transition.finished.finally(() => delete root.dataset.themeSwitch);
    }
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
      onClick={(e) => toggle(e.currentTarget)}
      aria-label={label}
      title={label}
      className={`hit-44 theme-toggle ${className}`}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <mask id={maskId}>
          <rect width="24" height="24" fill="#fff" />
          <circle className="theme-toggle-cut" cx="24" cy="10" r="6" fill="#000" />
        </mask>
        <circle className="theme-toggle-core" cx="12" cy="12" r="5.2" mask={`url(#${maskId})`} />
        <path
          className="theme-toggle-rays"
          d="M12 1.6v2.6M12 19.8v2.6M1.6 12h2.6M19.8 12h2.6M4.65 4.65l1.84 1.84M17.51 17.51l1.84 1.84M4.65 19.35l1.84-1.84M17.51 6.49l1.84-1.84"
        />
        <g className="theme-toggle-stars">
          <path d="M18.6 3.6l.62 1.58 1.58.62-1.58.62-.62 1.58-.62-1.58-1.58-.62 1.58-.62z" />
          <path d="M21.4 10.8l.36.94.94.36-.94.36-.36.94-.36-.94-.94-.36.94-.36z" />
        </g>
      </svg>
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
