'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

const STORE = 'pdfnova:scroll';
const MAX_ENTRIES = 40;

function readStore(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

/**
 * Back and Forward land where the visitor left the page (expensive-mode C5).
 *
 * On a client-side Back, the browser restores the scroll position at once, while the page being left (often
 * shorter, e.g. a tool page) is still on screen: the position is cut to what that page allows, and the home page
 * then renders ~400 px higher than it was left. So each page's position is remembered (per URL, this tab only)
 * and put back right after the page has rendered, before it is painted. New navigations are left to Next.js.
 */
export function ScrollMemory() {
  const pathname = usePathname();
  const traversing = useRef(false);

  useEffect(() => {
    let frame = 0;
    const save = () => {
      frame = 0;
      if (traversing.current) return; // the browser's clamped restore is not the visitor's position
      try {
        const store = readStore();
        delete store[location.href];
        store[location.href] = Math.round(scrollY);
        const keys = Object.keys(store);
        for (const key of keys.slice(0, Math.max(0, keys.length - MAX_ENTRIES))) delete store[key];
        sessionStorage.setItem(STORE, JSON.stringify(store));
      } catch {
        // Storage blocked (private mode, quota): Back keeps the browser's own behaviour.
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(save);
    };
    let settle = 0;
    const onPopState = () => {
      traversing.current = true;
      // A Back that stays on the same page (closing a drawer, a #hash) renders nothing new: resume saving.
      clearTimeout(settle);
      settle = window.setTimeout(() => (traversing.current = false), 800);
    };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('popstate', onPopState);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('popstate', onPopState);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, []);

  useLayoutEffect(() => {
    if (!traversing.current) return;
    const target = readStore()[location.href];
    const restore = () => {
      if (typeof target === 'number' && Math.abs(scrollY - target) > 1) {
        scrollTo({ top: target, behavior: 'instant' });
      }
    };
    restore();
    // Content that arrives a frame later (images, client islands) can still change the height: check once more.
    const frame = requestAnimationFrame(() => {
      restore();
      traversing.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  return null;
}
