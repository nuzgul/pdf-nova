'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { ic_menu } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { splitLocale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';

const SidebarContext = createContext({ collapsed: false, hint: false, toggle: () => {} });

/** The user's choice for ordinary pages ('hidden' | 'visible'); tool pages collapse on their own. */
const PREF_KEY = 'pdfnow-sidebar';
/** Set once the user has used the toggle: the attention pulse never shows again this session. */
const HINT_KEY = 'pdfnow-sidebar-hint';
const event = 'pdfnow-sidebar-change';
const subscribe = (listener: () => void) => {
  window.addEventListener(event, listener);
  return () => window.removeEventListener(event, listener);
};
const memory: Record<string, string> = {};
function read(key: string) {
  try {
    return sessionStorage.getItem(key) ?? memory[key];
  } catch {
    return memory[key];
  }
}
function write(key: string, value: string) {
  memory[key] = value;
  try {
    sessionStorage.setItem(key, value);
  } catch {}
  window.dispatchEvent(new Event(event));
}

/**
 * A small client boundary; navigation and page content remain server rendered. Opening a tool (any path in
 * `toolPaths`) collapses the sidebar so the document gets the width; the shell layout is shared by every
 * workspace page, so this only toggles a data attribute — the open document is never remounted.
 */
export function SidebarLayout({ toolPaths, children }: { toolPaths: string[]; children: ReactNode }) {
  // Same value while prerendering (/en/…) and in the browser (/…): tool pages are collapsed in the HTML.
  const path = splitLocale(usePathname()).path;
  const tools = useMemo(() => new Set(toolPaths), [toolPaths]);
  const onTool = tools.has(path);
  const hiddenPref = useSyncExternalStore(
    subscribe,
    () => read(PREF_KEY) === 'hidden',
    () => false,
  );
  const hintSeen = useSyncExternalStore(
    subscribe,
    () => read(HINT_KEY) === '1',
    () => true,
  );
  // A toggle on a tool page applies to that page only; the next tool collapses again.
  const [override, setOverride] = useState<{ path: string; collapsed: boolean } | null>(null);
  const overridden = override?.path === path;
  const collapsed = overridden ? override.collapsed : onTool || hiddenPref;

  function toggle() {
    if (onTool) setOverride({ path, collapsed: !collapsed });
    else write(PREF_KEY, collapsed ? 'visible' : 'hidden');
    if (!hintSeen) write(HINT_KEY, '1');
  }
  const hint = onTool && collapsed && !overridden && !hintSeen;
  return (
    <SidebarContext.Provider value={{ collapsed, hint, toggle }}>
      <div data-sidebar-collapsed={collapsed} className="workspace-shell app-canvas min-h-screen">
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

export function SidebarToggle() {
  const { collapsed, hint, toggle } = useContext(SidebarContext);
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
      className={cn(
        'hidden h-9 w-9 shrink-0 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface lg:flex',
        hint && 'sidebar-toggle-hint',
      )}
    >
      <SvgIcon d={ic_menu} size={22} />
    </button>
  );
}
