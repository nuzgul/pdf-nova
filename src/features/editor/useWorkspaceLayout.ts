'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useState } from 'react';
import { keyBelongsToControl } from './keys';

/** Layout of the editor workspace: docked panels, focus mode, the height left under the site header, and zoom fits. */

const PAGES_KEY = 'pdfnova:editor-pages-panel';
const INSPECTOR_KEY = 'pdfnova:editor-inspector-panel';
const HINT_KEY = 'pdfnova:editor-hint-seen';

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode: the choice lasts while the editor is open.
  }
}

interface Panels {
  /** The thumbnails column is shown. */
  pages: boolean;
  /** The Inspector is a docked column; else it floats over the page while it has something to show. */
  pinned: boolean;
}

export const MIN_ZOOM = 0.1;
export const MAX_ZOOM = 8;
export const clampZoom = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

/**
 * Zooms that fit a page (in points) into the page viewport, which has 16px of padding on each side and a stable
 * scrollbar gutter. `initial` is actual size, unless the whole page fits larger or the width does not fit it.
 */
export function fitZooms(viewport: HTMLElement, page: { w: number; h: number }) {
  // Rounded down, so a fit never leaves a scrollbar behind.
  const floor = (z: number) => clampZoom(Math.floor(z * 100) / 100);
  const width = (viewport.clientWidth - 32) / page.w;
  // Below lg the viewport is only as tall as the page in it: the window is the height there is to fit.
  const bounded = matchMedia('(min-width: 64rem)').matches || !!viewport.closest('[data-focus]');
  const tall = bounded ? viewport.offsetHeight : Math.min(window.innerHeight - 180, window.innerHeight);
  const whole = Math.min(width, (tall - 32) / page.h);
  return { width: floor(width), page: floor(whole), initial: floor(Math.min(width, Math.max(whole, 1))) };
}

export function useWorkspaceLayout({
  busy,
}: {
  /** Escape has something else to end first. */ busy: boolean;
}) {
  const [prefs, setPrefs] = useState<Panels>(() => ({
    pages: stored(PAGES_KEY) !== 'hidden',
    pinned: stored(INSPECTOR_KEY) !== 'unpinned',
  }));
  // Focus mode starts with both panels collapsed; what is changed in it is forgotten on leaving.
  const [focus, setFocus] = useState<Panels | null>(null);
  const [hintSeen, setHintSeen] = useState(() => stored(HINT_KEY) !== null);
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const panels = focus ?? prefs;

  function toggle(panel: keyof Panels) {
    if (focus) return setFocus({ ...focus, [panel]: !focus[panel] });
    const next = { ...prefs, [panel]: !prefs[panel] };
    setPrefs(next);
    store(PAGES_KEY, next.pages ? 'shown' : 'hidden');
    store(INSPECTOR_KEY, next.pinned ? 'pinned' : 'unpinned');
  }
  const toggleFocus = () => setFocus((f) => (f ? null : { pages: false, pinned: false }));
  const dismissHint = () => {
    if (hintSeen) return;
    setHintSeen(true);
    store(HINT_KEY, '1');
  };

  // Where the workspace starts on the page: it takes what is left of the window below that.
  useLayoutEffect(() => {
    if (!node || focus) return;
    const measure = () =>
      node.style.setProperty('--editor-top', `${node.getBoundingClientRect().top + window.scrollY}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [node, focus]);

  const focused = focus !== null;
  useEffect(() => {
    if (!focused) return;
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
    };
  }, [focused]);

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (!node) return;
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      toggleFocus();
    } else if (
      e.key === 'Escape' &&
      focus &&
      !busy &&
      !keyBelongsToControl(e) &&
      !(e.target as Element).closest?.('[data-popover]')
    )
      setFocus(null);
  });
  // Capture: it reads the selection before the editor's own Escape clears it.
  useEffect(() => {
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  return {
    setNode,
    pages: panels.pages,
    pinned: panels.pinned,
    focus: focused,
    hintSeen,
    togglePages: () => toggle('pages'),
    toggleInspector: () => toggle('pinned'),
    toggleFocus,
    dismissHint,
  };
}
