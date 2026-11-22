'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  getDocumentChanges,
  hasWorkToProtect,
  setNavigationGuard,
  useActiveDocument,
} from '@/lib/files/document-session';
import { stripBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';

export function DocumentSessionGuard() {
  const router = useRouter();
  const t = useI18n().m.ui.documentGuard;
  const { error } = useActiveDocument();
  const [pending, setPending] = useState<{ action: () => void; removing?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    setNavigationGuard((action, removing) => {
      setFailure(false);
      setPending({ action, removing });
    });
    // A reload brings back a saved revision (document-session.ts): only unsaved changes are asked about here.
    const unload = (event: BeforeUnloadEvent) => {
      if (!getDocumentChanges()?.dirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = (event.target as Element).closest<HTMLAnchorElement>('a[href]');
      if (!link || link.download || link.target === '_blank') return;
      const url = new URL(link.href, location.href);
      if (
        url.href === location.href ||
        (url.pathname === location.pathname && url.search === location.search && url.hash)
      )
        return;
      if (!hasWorkToProtect()) return;
      event.preventDefault();
      event.stopPropagation();
      setFailure(false);
      setPending({
        action: () =>
          url.origin === location.origin
            ? router.push(stripBasePath(url.pathname) + url.search + url.hash)
            : location.assign(url.href),
      });
    };
    // Stamp same-document history entries so browser Back/Forward can be reversed
    // before Next.js unmounts the dirty workspace.
    const originalPush = history.pushState.bind(history);
    const originalReplace = history.replaceState.bind(history);
    let currentIndex = Number(history.state?.novaIndex ?? 0);
    // The URL of the entry we are on, to recognise a Back/Forward that stays on the same URL (useDialogHistory).
    let lastHref = location.href;
    originalReplace({ ...history.state, novaIndex: currentIndex }, '');
    history.pushState = (data, unused, url) => {
      currentIndex++;
      originalPush({ ...data, novaIndex: currentIndex }, unused, url);
      lastHref = location.href;
    };
    history.replaceState = (data, unused, url) => {
      originalReplace({ ...data, novaIndex: currentIndex }, unused, url);
      lastHref = location.href;
    };
    let restoring = false;
    let allowNext = false;
    let nextAction: (() => void) | null = null;
    const pop = (event: PopStateEvent) => {
      const targetIndex = Number(event.state?.novaIndex);
      if (restoring) {
        event.stopImmediatePropagation();
        restoring = false;
        if (nextAction) setPending({ action: nextAction });
        return;
      }
      // Between two entries of the same URL (an open overlay's own entry and its page): closing the overlay with
      // Back does not leave the page, so the unsaved-changes question is not asked.
      if (location.href === lastHref) {
        if (Number.isFinite(targetIndex)) currentIndex = targetIndex;
        return;
      }
      if (allowNext || !hasWorkToProtect() || !Number.isFinite(targetIndex)) {
        allowNext = false;
        if (Number.isFinite(targetIndex)) currentIndex = targetIndex;
        lastHref = location.href;
        return;
      }
      const delta = targetIndex - currentIndex;
      if (!delta) return;
      event.stopImmediatePropagation();
      restoring = true;
      nextAction = () => {
        allowNext = true;
        history.go(delta);
      };
      history.go(-delta);
    };
    window.addEventListener('popstate', pop, true);
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      history.pushState = originalPush;
      history.replaceState = originalReplace;
      window.removeEventListener('popstate', pop, true);
      setNavigationGuard(undefined);
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, [router]);
  useEffect(() => {
    if (pending) {
      returnFocus.current = document.activeElement as HTMLElement;
      dialog.current?.showModal();
    } else {
      dialog.current?.close();
      returnFocus.current?.focus();
    }
  }, [pending]);
  async function proceed(save: boolean) {
    if (!pending) return;
    if (save) {
      setBusy(true);
      try {
        if (!(await getDocumentChanges()?.save?.())) {
          setFailure(true);
          return;
        }
      } catch {
        setFailure(true);
        return;
      } finally {
        setBusy(false);
      }
    } else getDocumentChanges()?.discard?.();
    const action = pending.action;
    setPending(null);
    action();
  }
  return (
    <>
      {error && (
        <div
          role="status"
          className="fixed start-3 bottom-3 z-50 max-w-sm rounded-xl bg-amber-50 p-3 text-sm text-amber-900 shadow"
        >
          {t[error]}
        </div>
      )}
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) setPending(null);
        }}
        className="motion-pop m-auto w-[min(440px,calc(100vw-32px))] rounded-2xl bg-surface-container-lowest p-6 text-on-surface shadow-xl backdrop:bg-black/40"
        aria-labelledby="unsaved-title"
      >
        <h2 id="unsaved-title" className="text-title-lg">
          {t.title}
        </h2>
        <p className="my-4 text-body-md">{pending?.removing ? t.closeAndRemove : t.saveBeforeLeaving}</p>
        {failure && (
          <p role="alert" className="mb-3 text-sm text-error">
            {t.saveFailed}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            autoFocus
            disabled={busy}
            onClick={() => setPending(null)}
            className="rounded-lg border border-outline-variant px-3 py-2"
          >
            {t.cancel}
          </button>
          <button
            disabled={busy}
            onClick={() => void proceed(false)}
            className="rounded-lg px-3 py-2 text-error"
          >
            {t.discard}
          </button>
          {!pending?.removing && getDocumentChanges()?.save && (
            <button
              disabled={busy}
              onClick={() => void proceed(true)}
              className="rounded-lg bg-primary px-3 py-2 text-on-primary"
            >
              {busy ? t.saving : t.saveAndContinue}
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
