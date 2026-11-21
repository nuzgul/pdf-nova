'use client';

import { usePathname } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { ic_chevron_right } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { splitLocale } from '@/i18n/config';
import { cn } from '@/lib/utils/cn';

const SidebarContext = createContext({ expanded: false, hint: false, toggle: () => {} });

/** The user's choice for ordinary pages ('expanded' | 'collapsed'); tool pages keep the narrow rail. */
const PREF_KEY = 'pdfnow-sidebar';
/** Set once the user has used the toggle: the rail stops demonstrating itself this session. */
const HINT_KEY = 'pdfnow-sidebar-hint';
/** The page whose load shows what the toggle does: the rail opens with its titles, then closes. */
const DEMO_PATH = '/tools';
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
 * A small client boundary; navigation and page content remain server rendered. The rail is always on screen
 * (desktop): icons only, or icons with their titles once expanded with the toggle. The choice lasts for the
 * session on ordinary pages; a tool page (any path in `toolPaths`) starts narrow so the document gets the
 * width, and a toggle there applies to that page only. The shell layout is shared by every workspace page,
 * so this only changes data attributes — the open document is never remounted.
 *
 * On the tools directory the rail opens once on its own and closes again (`data-sidebar-peek`), over the page
 * and without moving it, until the visitor has used the toggle; not with reduced motion.
 */
export function SidebarLayout({ toolPaths, children }: { toolPaths: string[]; children: ReactNode }) {
  // Same value while prerendering (/en/…) and in the browser (/…): the HTML already has the right state.
  const path = splitLocale(usePathname()).path;
  const tools = useMemo(() => new Set(toolPaths), [toolPaths]);
  const onTool = tools.has(path);
  const expandedPref = useSyncExternalStore(
    subscribe,
    () => read(PREF_KEY) === 'expanded',
    () => false,
  );
  const hintSeen = useSyncExternalStore(
    subscribe,
    () => read(HINT_KEY) === '1',
    () => true,
  );
  // The root layout's pre-paint script sets <html data-sidebar="expanded"> from the same key, so a full page
  // load starts with the rail as the visitor left it; keep the attribute in step with the choice.
  useEffect(() => {
    if (expandedPref) document.documentElement.dataset.sidebar = 'expanded';
    else delete document.documentElement.dataset.sidebar;
  }, [expandedPref]);
  // A toggle on a tool page applies to that page only; the next tool starts narrow again.
  const [override, setOverride] = useState<{ path: string; expanded: boolean } | null>(null);
  const overridden = override?.path === path;
  const expanded = overridden ? override.expanded : !onTool && expandedPref;

  // The rail demonstrating itself: it opens over the page, closes, then the toggle pulses twice. Tied to the
  // page it started on, so leaving the page ends it without another render.
  const [demo, setDemo] = useState<{ path: string; phase: 'open' | 'hint' } | null>(null);
  const showing = demo?.path === path && !expanded ? demo.phase : null;
  const peek = showing === 'open';
  useEffect(() => {
    if (path !== DEMO_PATH || expanded || hintSeen) return;
    if (!matchMedia('(min-width: 64rem)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers = [
      window.setTimeout(() => setDemo({ path, phase: 'open' }), 650),
      window.setTimeout(() => setDemo({ path, phase: 'hint' }), 2900),
      window.setTimeout(() => setDemo(null), 6200),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [path, expanded, hintSeen]);

  function toggle() {
    if (onTool) setOverride({ path, expanded: !expanded });
    else write(PREF_KEY, expanded ? 'collapsed' : 'expanded');
    if (!hintSeen) write(HINT_KEY, '1');
  }
  return (
    <SidebarContext.Provider value={{ expanded, hint: showing === 'hint', toggle }}>
      <div
        data-sidebar-expanded={expanded}
        // Pages that follow the session's choice (not tool pages, not a page with its own toggle state).
        data-sidebar-auto={!onTool && !overridden ? '' : undefined}
        data-sidebar-peek={peek ? '' : undefined}
        className="workspace-shell app-canvas min-h-screen"
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}

/**
 * The arrow on the rail's edge (Rail's `toggle` slot): opens and closes the rail. It points the way the rail
 * will move and turns round once it has (styles/shell.css `.rail-toggle`); mirrored in right-to-left pages.
 */
export function SidebarToggle() {
  const { expanded, hint, toggle } = useContext(SidebarContext);
  const t = useI18n().m.ui.sidebar;
  const label = expanded ? t.hide : t.show;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-controls="workspace-sidebar"
      aria-expanded={expanded}
      aria-label={label}
      title={label}
      // Once the rail has opened and closed on its own, the control that does the same glows twice.
      className={cn('rail-toggle', hint && 'sidebar-toggle-hint')}
    >
      <SvgIcon d={ic_chevron_right} size={18} className="rtl:-scale-x-100" />
    </button>
  );
}
