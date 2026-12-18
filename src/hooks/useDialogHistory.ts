'use client';

import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, type RefObject } from 'react';

/**
 * Lets the browser / Android Back button close a modal <dialog> instead of leaving the page (UI-WEB-004).
 *
 * `open()` shows the dialog and pushes one history entry for it (same URL, Next's own state kept, so the router
 * treats it as the same page). Back pops that entry and closes the dialog; closing it any other way (Esc, ✕,
 * backdrop) removes the entry again with `history.back()`, so the history is the same as before it opened.
 * Esc, the focus trap and focus return stay the native <dialog> behaviour.
 *
 * Navigating from inside the dialog: call `closeForNavigation()` first; it forgets the entry (no `history.back()`,
 * which would undo the navigation) and returns true when the caller should *replace* that entry rather than push
 * on top of it. A route change closes the dialog the same way.
 */
export function useDialogHistory(ref: RefObject<HTMLDialogElement | null>) {
  const pushed = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const onPop = () => {
      if (!pushed.current) return;
      pushed.current = false;
      dialog.close();
    };
    const onClose = () => {
      if (!pushed.current) return;
      pushed.current = false;
      history.back();
    };
    window.addEventListener('popstate', onPop);
    dialog.addEventListener('close', onClose);
    return () => {
      window.removeEventListener('popstate', onPop);
      dialog.removeEventListener('close', onClose);
    };
  }, [ref]);

  const closeForNavigation = useCallback(() => {
    const wasPushed = pushed.current;
    pushed.current = false;
    ref.current?.close();
    return wasPushed;
  }, [ref]);

  // A route change (a link inside the dialog, or elsewhere) closes it without stepping back in history.
  useEffect(() => {
    closeForNavigation();
  }, [pathname, closeForNavigation]);

  const open = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    history.pushState(history.state, '');
    pushed.current = true;
  }, [ref]);

  return { open, closeForNavigation };
}
