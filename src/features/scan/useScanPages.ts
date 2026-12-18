'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { WorkFile } from '@/features/workspace/useWorkFiles';
import { analyzePhoto, PREVIEW_SIDE, releaseScan, renderScan, ScanError } from '@/lib/scan/client';
import {
  DEFAULT_ADJUSTMENTS,
  type Adjustments,
  type PageSettings,
  type Quad,
  type QuarterTurn,
} from '@/lib/scan/types';
import type { PhotoUrl, ScanPage } from './scan-state';

const THUMB_SIDE = 220;
/** Settings changes re-render the preview after this quiet time (the latest change wins). */
const DEBOUNCE_MS = 150;

const initial = (f: WorkFile): ScanPage => ({
  id: f.id,
  file: f.file,
  status: 'queued',
  stage: null,
  reviewed: false,
  stale: false,
});

const revoke = (url?: string) => url && URL.revokeObjectURL(url);

/**
 * The scan queue of the workspace. Every work file becomes a page; new photos are analysed and rendered one at a
 * time in order (background lane), edits of a page re-render it at once, debounced (interactive lane).
 * `onDiscard` removes work files (a cancelled queue drops the photos it never scanned).
 */
export function useScanPages(files: WorkFile[], onDiscard: (ids: string[]) => void) {
  const store = useRef<Record<string, ScanPage>>({});
  const [pages, setPages] = useState<Record<string, ScanPage>>({});
  const [batch, setBatch] = useState({ done: 0, total: 0 });
  const filesRef = useRef(files);
  const controllers = useRef(new Map<string, AbortController>());
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  const pumping = useRef(false);
  const alive = useRef(true);
  const discard = useRef(onDiscard);
  useEffect(() => {
    filesRef.current = files;
    discard.current = onDiscard;
  });

  const commit = useCallback((id: string, patch: Partial<ScanPage>) => {
    const page = store.current[id];
    if (!page || !alive.current) return;
    store.current = { ...store.current, [id]: { ...page, ...patch } };
    setPages(store.current);
  }, []);

  const forget = useCallback((id: string) => {
    controllers.current.get(id)?.abort();
    controllers.current.delete(id);
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    const page = store.current[id];
    if (!page) return;
    revoke(page.display?.url);
    revoke(page.preview?.url);
    revoke(page.thumb);
    releaseScan(id);
    const rest = { ...store.current };
    delete rest[id];
    store.current = rest;
  }, []);

  /** Preview and thumbnail of a page with its current settings. */
  const renderPage = useCallback(
    async (id: string, settings: PageSettings, signal: AbortSignal) => {
      const page = store.current[id];
      if (!page) return;
      const preview = await renderScan(
        page.file,
        id,
        settings,
        { maxSide: PREVIEW_SIDE, type: 'image/jpeg', quality: 0.85 },
        signal,
      );
      const current = store.current[id];
      if (!current || signal.aborted) return;
      const next: PhotoUrl = {
        url: URL.createObjectURL(preview.blob),
        width: preview.width,
        height: preview.height,
      };
      revoke(current.preview?.url);
      // What the photo lost is measured on the page as it is cropped now: other corners, another answer.
      commit(id, { preview: next, quality: preview.quality });
      const thumb = await renderScan(
        page.file,
        id,
        settings,
        { maxSide: THUMB_SIDE, type: 'image/jpeg', quality: 0.8 },
        signal,
      );
      const after = store.current[id];
      if (!after || signal.aborted) return;
      revoke(after.thumb);
      commit(id, { thumb: URL.createObjectURL(thumb.blob) });
    },
    [commit],
  );

  const fail = useCallback(
    (id: string, error: unknown) => {
      if (error instanceof ScanError && error.code === 'CANCELLED') return;
      commit(id, {
        status: 'error',
        stage: null,
        stale: false,
        error: error instanceof ScanError && error.code === 'UNREADABLE' ? 'unreadable' : 'failed',
      });
    },
    [commit],
  );

  /** Analyse (new photo) and/or render one queued page. */
  const process = useCallback(
    async (id: string) => {
      const page = store.current[id];
      if (!page) return;
      const ctl = new AbortController();
      controllers.current.get(id)?.abort();
      controllers.current.set(id, ctl);
      commit(id, { status: 'processing', stage: page.detection ? 'render' : 'detect', error: undefined });
      try {
        let settings = page.settings;
        if (!page.detection || !settings) {
          const found = await analyzePhoto(page.file, id, ctl.signal);
          if (!store.current[id]) return;
          settings = {
            quad: found.detection.quad,
            // A page lying sideways or upside down is turned upright when its text tells which way is up.
            rotation: found.rotation,
            filter: 'auto',
            adjust: DEFAULT_ADJUSTMENTS,
          };
          commit(id, {
            display: {
              url: URL.createObjectURL(found.display),
              width: found.displayWidth,
              height: found.displayHeight,
            },
            detection: found.detection,
            autoRotation: found.rotation,
            settings,
            stage: 'render',
          });
        }
        await renderPage(id, store.current[id]?.settings ?? settings, ctl.signal);
        if (ctl.signal.aborted) return; // an edit took over this page
        commit(id, { status: 'ready', stage: null, stale: false });
      } catch (error) {
        if (controllers.current.get(id) === ctl) fail(id, error);
      } finally {
        if (controllers.current.get(id) === ctl) controllers.current.delete(id);
      }
    },
    [commit, fail, renderPage],
  );

  const pump = useCallback(async () => {
    if (pumping.current) return;
    pumping.current = true;
    try {
      for (;;) {
        const next = filesRef.current.map((f) => store.current[f.id]).find((p) => p?.status === 'queued');
        if (!next || !alive.current) break;
        await process(next.id);
        if (alive.current) setBatch((b) => ({ ...b, done: b.done + 1 }));
      }
    } finally {
      pumping.current = false;
      const busy = Object.values(store.current).some(
        (p) => p.status === 'queued' || p.status === 'processing',
      );
      if (alive.current && !busy) setBatch({ done: 0, total: 0 });
    }
  }, [process]);

  // New work files become queued pages; removed ones release everything they held.
  useEffect(() => {
    alive.current = true;
    const known = store.current;
    const added = files.filter((f) => !known[f.id]);
    for (const id of Object.keys(known)) if (!files.some((f) => f.id === id)) forget(id);
    if (added.length) {
      store.current = { ...store.current, ...Object.fromEntries(added.map((f) => [f.id, initial(f)])) };
      setBatch((b) => ({ ...b, total: b.total + added.length }));
    }
    if (added.length || Object.keys(known).length !== Object.keys(store.current).length)
      setPages(store.current);
    void pump();
  }, [files, forget, pump]);

  useEffect(() => {
    const ctls = controllers.current;
    const tms = timers.current;
    return () => {
      alive.current = false;
      ctls.forEach((c) => c.abort());
      ctls.clear();
      tms.forEach((t) => clearTimeout(t));
      tms.clear();
      for (const page of Object.values(store.current)) {
        revoke(page.display?.url);
        revoke(page.preview?.url);
        revoke(page.thumb);
      }
      store.current = {};
      releaseScan();
    };
  }, []);

  /** Re-render one page (interactive lane): the previous render of that page is cancelled. */
  const scheduleRender = useCallback(
    (id: string, delay = DEBOUNCE_MS) => {
      clearTimeout(timers.current.get(id));
      controllers.current.get(id)?.abort();
      commit(id, { stale: true });
      timers.current.set(
        id,
        setTimeout(async () => {
          const page = store.current[id];
          if (!page?.settings) return;
          const ctl = new AbortController();
          controllers.current.set(id, ctl);
          try {
            await renderPage(id, page.settings, ctl.signal);
            if (!ctl.signal.aborted) commit(id, { status: 'ready', stage: null, stale: false });
          } catch (error) {
            if (!ctl.signal.aborted) fail(id, error);
          } finally {
            if (controllers.current.get(id) === ctl) controllers.current.delete(id);
          }
        }, delay),
      );
    },
    [commit, fail, renderPage],
  );

  const change = useCallback(
    (id: string, patch: Partial<PageSettings>, extra: Partial<ScanPage> = {}, delay?: number) => {
      const page = store.current[id];
      if (!page?.settings) return;
      commit(id, { settings: { ...page.settings, ...patch }, ...extra });
      scheduleRender(id, delay);
    },
    [commit, scheduleRender],
  );

  const setFilter = useCallback(
    (id: string, filter: PageSettings['filter']) => change(id, { filter }),
    [change],
  );
  const setAdjust = useCallback(
    (id: string, patch: Partial<Adjustments>) => {
      const page = store.current[id];
      if (page?.settings) change(id, { adjust: { ...page.settings.adjust, ...patch } });
    },
    [change],
  );
  const resetAdjust = useCallback((id: string) => change(id, { adjust: DEFAULT_ADJUSTMENTS }), [change]);
  const rotate = useCallback(
    (id: string) => {
      const page = store.current[id];
      if (page?.settings)
        change(id, { rotation: ((page.settings.rotation + 90) % 360) as QuarterTurn }, {}, 0);
    },
    [change],
  );
  const setCorners = useCallback(
    (id: string, quad: Quad) => change(id, { quad }, { reviewed: true }, 0),
    [change],
  );
  /** Back to the detected corners, the automatic turn and the automatic filter. */
  const rescan = useCallback(
    (id: string) => {
      const page = store.current[id];
      if (page?.detection)
        change(
          id,
          {
            quad: page.detection.quad,
            rotation: page.autoRotation ?? 0,
            filter: 'auto',
            adjust: DEFAULT_ADJUSTMENTS,
          },
          { reviewed: false },
          0,
        );
    },
    [change],
  );

  /** Copy the filter and adjustments of one page to all the others and re-render them through the queue. */
  const applyToAll = useCallback(
    (id: string) => {
      const from = store.current[id]?.settings;
      if (!from) return;
      let count = 0;
      for (const f of filesRef.current) {
        const page = store.current[f.id];
        if (f.id === id || !page?.settings || page.status === 'error') continue;
        controllers.current.get(f.id)?.abort();
        controllers.current.delete(f.id);
        clearTimeout(timers.current.get(f.id));
        commit(f.id, {
          settings: { ...page.settings, filter: from.filter, adjust: from.adjust },
          status: 'queued',
          stale: true,
        });
        count++;
      }
      if (count) {
        setBatch((b) => ({ ...b, total: b.total + count }));
        void pump();
      }
    },
    [commit, pump],
  );

  /** Stop the queue: photos never scanned are removed, the others keep their last render. */
  const cancelQueue = useCallback(() => {
    const drop: string[] = [];
    for (const page of Object.values(store.current)) {
      if (page.status !== 'queued' && page.status !== 'processing') continue;
      if (page.preview) {
        controllers.current.get(page.id)?.abort();
        controllers.current.delete(page.id);
        commit(page.id, { status: 'ready', stage: null, stale: false });
      } else drop.push(page.id);
    }
    setBatch({ done: 0, total: 0 });
    if (drop.length) discard.current(drop);
  }, [commit]);

  const retry = useCallback(
    (id: string) => {
      commit(id, { status: 'queued', error: undefined });
      setBatch((b) => ({ ...b, total: b.total + 1 }));
      void pump();
    },
    [commit, pump],
  );

  return {
    pages,
    batch,
    setFilter,
    setAdjust,
    resetAdjust,
    rotate,
    setCorners,
    rescan,
    applyToAll,
    cancelQueue,
    retry,
  };
}
