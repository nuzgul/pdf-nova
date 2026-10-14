'use client';

import { SvgIcon } from '@/components/icons/SvgIcon';
import { ic_dark_mode, ic_light_mode } from '@/components/icons/paths';
import { useI18n } from '@/i18n/client';

// Also read by the inline script in app/layout.tsx.
const THEME_STORAGE_KEY = 'pdfnova-theme';

/** Light/dark switch. The first paint's theme comes from the inline script in app/layout.tsx. */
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
  }
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface ${className}`}
    >
      <SvgIcon d={ic_dark_mode} size={18} className="dark:hidden" />
      <SvgIcon d={ic_light_mode} size={18} className="hidden dark:block" />
    </button>
  );
}
