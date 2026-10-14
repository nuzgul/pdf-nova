'use client';

import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { useI18n } from '@/i18n/client';

const SidebarContext = createContext({ collapsed: false, toggle: () => {} });

const key = 'pdfnow-sidebar';
const event = 'pdfnow-sidebar-change';
const subscribe = (listener: () => void) => {
  window.addEventListener(event, listener);
  return () => window.removeEventListener(event, listener);
};
let fallback = false;
function snapshot() {
  try {
    return sessionStorage.getItem(key) === 'hidden';
  } catch {
    return fallback;
  }
}
/** A small client boundary; navigation and page content remain server rendered. */
export function SidebarLayout({ children }: { children: ReactNode }) {
  const collapsed = useSyncExternalStore(subscribe, snapshot, () => false);
  function toggle() {
    fallback = !collapsed;
    try {
      sessionStorage.setItem(key, fallback ? 'hidden' : 'visible');
    } catch {}
    window.dispatchEvent(new Event(event));
  }
  return (
    <SidebarContext.Provider value={{ collapsed, toggle }}>
      <div data-sidebar-collapsed={collapsed} className="workspace-shell min-h-screen">
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function SidebarToggle() {
  const { collapsed, toggle } = useContext(SidebarContext);
  const t = useI18n().m.ui.sidebar;
  const label = collapsed ? t.show : t.hide;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-controls="workspace-sidebar"
      aria-expanded={!collapsed}
      aria-label={label}
      title={label}
      className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xl hover:bg-surface-container-high lg:flex"
    >
      ☰
    </button>
  );
}
