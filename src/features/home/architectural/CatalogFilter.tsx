'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';
import { ic_chevron_left, ic_chevron_right } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';

const POPULAR = 'featured';

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Catalog heading, category tabs and the panel they filter. Labels come translated from the server
 * (home.catalog); the tool cards are server-rendered children that the selected tab shows or hides through
 * `data-home-filter` (home.css).
 *
 * Tabs: one pill slides to the selected tab; the row scrolls sideways when it does not fit (swipe, trackpad,
 * the two arrows, or the arrow keys once a tab has focus) and the native scrollbar stays hidden.
 * A "view all" button inside a category heading (`data-catalog-open`) selects that category's tab.
 */
export function CatalogFilter({
  children,
  filters,
  popular,
  labels,
}: {
  children: ReactNode;
  /** `count` is the number of tools the tab shows; `countLabel` says it in words ("12 tools"). */
  filters: { id: string; label: string; count: number; countLabel: string }[];
  /** The Popular tab's own count. */
  popular: { count: number; countLabel: string };
  labels: {
    title: string;
    intro: string;
    filterLabel: string;
    popular: string;
    scrollPrev: string;
    scrollNext: string;
  };
}) {
  const [selected, setSelected] = useState(POPULAR);
  // Where the pill sits (px from the track's left edge); null until the tabs have been measured.
  const [pill, setPill] = useState<{ x: number; w: number; slide: boolean } | null>(null);
  const [rail, setRail] = useState({ overflow: false, atStart: true, atEnd: true });
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const selectedRef = useRef(POPULAR);
  const frame = useRef(0);
  const tabs = [{ id: POPULAR, label: labels.popular, ...popular }, ...filters];

  const tabOf = (id: string) => trackRef.current?.querySelector<HTMLElement>(`#catalog-tab-${id}`) ?? null;

  // Puts the pill on the selected tab: sliding after a choice, at once when the row is only re-measured.
  const placePill = useCallback((slide: boolean) => {
    const tab = trackRef.current?.querySelector<HTMLElement>(`#catalog-tab-${selectedRef.current}`);
    if (tab) setPill({ x: tab.offsetLeft, w: tab.offsetWidth, slide });
  }, []);

  // Which sides of the row have more tabs (arrows and edge fades). Scrolling never touches the pill.
  const readRail = useCallback(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const max = viewport.scrollWidth - viewport.clientWidth;
    // scrollLeft runs 0 → -max in right-to-left pages.
    const at = Math.abs(viewport.scrollLeft);
    const next = { overflow: max > 2, atStart: at < 2, atEnd: at > max - 2 };
    setRail((prev) =>
      prev.overflow === next.overflow && prev.atStart === next.atStart && prev.atEnd === next.atEnd
        ? prev
        : next,
    );
  }, []);

  // First measure, then again whenever the row or its labels change size (fonts, language, window).
  useEffect(() => {
    const track = trackRef.current;
    const viewport = viewportRef.current;
    if (!track || !viewport || !('ResizeObserver' in window)) return;
    const observer = new ResizeObserver(() => {
      placePill(false);
      readRail();
    });
    observer.observe(track);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [placePill, readRail]);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // The cards rise into place the first time the catalog scrolls into view. Without JavaScript, with reduced
  // motion, or when the catalog is already on screen, they are simply there.
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window) || calm()) return;
    if (root.getBoundingClientRect().top < innerHeight * 0.85) return;
    root.dataset.reveal = 'pending';
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        delete root.dataset.reveal;
        root.dataset.anim = 'a';
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
      delete root.dataset.reveal;
    };
  }, []);

  // The scan and maker cards' demos (catalog.css) play when a card is well in view, and again when the pointer
  // enters it. Without JavaScript or with reduced motion the cards show the finished picture.
  useEffect(() => {
    const cards = [
      ...(rootRef.current?.querySelectorAll<HTMLElement>('.nh-flagship-scan, .nh-flagship-make') ?? []),
    ];
    if (!cards.length || !('IntersectionObserver' in window) || calm()) return;
    const play = (card: HTMLElement) => {
      card.dataset.play = '';
      for (const animation of card.getAnimations({ subtree: true })) {
        animation.cancel();
        animation.play();
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          play(entry.target as HTMLElement);
        }
      },
      { threshold: 0.55 },
    );
    const onEnter = (e: globalThis.PointerEvent) =>
      e.pointerType === 'mouse' && play(e.currentTarget as HTMLElement);
    for (const card of cards) {
      observer.observe(card);
      card.addEventListener('pointerenter', onEnter);
    }
    return () => {
      observer.disconnect();
      for (const card of cards) card.removeEventListener('pointerenter', onEnter);
    };
  }, []);

  function select(id: string, fromPanel = false) {
    if (id === selectedRef.current) return;
    selectedRef.current = id;
    setSelected(id);
    placePill(true);
    const root = rootRef.current;
    if (root) {
      // A choice made before the catalog was revealed (keyboard) shows it at once.
      delete root.dataset.reveal;
      // Two identical keyframes under two names: switching the name replays the entrance of the visible cards.
      root.dataset.anim = root.dataset.anim === 'a' ? 'b' : 'a';
    }
    const tab = tabOf(id);
    const behavior = calm() ? 'auto' : 'smooth';
    if (fromPanel) {
      // The button that was clicked is about to be hidden: move to the tab row and its new tab.
      tab?.focus({ preventScroll: true });
      root?.querySelector('.nh-tabs')?.scrollIntoView({ block: 'start', behavior });
    }
    const viewport = viewportRef.current;
    if (tab && viewport && viewport.scrollWidth > viewport.clientWidth) {
      // Centre the tab in the row (works in both directions: only the delta from the current position matters).
      const delta =
        tab.getBoundingClientRect().left +
        tab.offsetWidth / 2 -
        (viewport.getBoundingClientRect().left + viewport.clientWidth / 2);
      viewport.scrollBy({ left: delta, behavior });
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const index = tabs.findIndex((t) => t.id === selectedRef.current);
    let next = index;
    if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else next = (index + ((e.key === 'ArrowRight') !== rtl ? 1 : -1) + tabs.length) % tabs.length;
    select(tabs[next].id);
    tabOf(tabs[next].id)?.focus({ preventScroll: true });
  }

  function scrollRail(direction: 1 | -1) {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rtl = getComputedStyle(viewport).direction === 'rtl';
    viewport.scrollBy({
      left: direction * (rtl ? -1 : 1) * viewport.clientWidth * 0.7,
      behavior: calm() ? 'auto' : 'smooth',
    });
  }

  // A soft light follows the mouse inside the card under it (home.css reads --mx / --my).
  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'mouse') return;
    const card = (e.target as HTMLElement).closest<HTMLElement>('.nh-tool-card');
    if (!card) return;
    const { clientX, clientY } = e;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${Math.round(clientX - box.left)}px`);
      card.style.setProperty('--my', `${Math.round(clientY - box.top)}px`);
    });
  }

  return (
    <div ref={rootRef} className="nh-catalog" data-home-filter={selected}>
      <div className="nh-catalog-top">
        <h2 id="catalog-heading">{labels.title}</h2>
        <p>{labels.intro}</p>
      </div>
      <div
        className="nh-tabs"
        data-overflow={rail.overflow}
        data-at-start={rail.atStart}
        data-at-end={rail.atEnd}
      >
        <button
          type="button"
          className="nh-tabs-arrow"
          data-dir="prev"
          aria-label={labels.scrollPrev}
          disabled={!rail.overflow || rail.atStart}
          onClick={() => scrollRail(-1)}
        >
          <SvgIcon d={ic_chevron_left} size={20} className="rtl:-scale-x-100" />
        </button>
        <div ref={viewportRef} className="nh-tabs-viewport" onScroll={readRail}>
          <div
            ref={trackRef}
            role="tablist"
            aria-label={labels.filterLabel}
            className="nh-tabs-track"
            data-ready={pill ? '' : undefined}
            data-slide={pill?.slide ? '' : undefined}
            onKeyDown={onKeyDown}
          >
            <span
              aria-hidden="true"
              className="nh-tabs-pill"
              style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : undefined}
            />
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`catalog-tab-${tab.id}`}
                aria-selected={tab.id === selected}
                aria-controls="catalog-panel"
                tabIndex={tab.id === selected ? 0 : -1}
                title={tab.countLabel}
                onClick={() => select(tab.id)}
              >
                {tab.label}
                {/* The number of tools behind the tab, like a notification count. The tab keeps its plain
                    name; "12 tools" is its description (title). */}
                <span className="nh-tab-count" aria-hidden="true">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>
        <button
          type="button"
          className="nh-tabs-arrow"
          data-dir="next"
          aria-label={labels.scrollNext}
          disabled={!rail.overflow || rail.atEnd}
          onClick={() => scrollRail(1)}
        >
          <SvgIcon d={ic_chevron_right} size={20} className="rtl:-scale-x-100" />
        </button>
      </div>
      <div
        role="tabpanel"
        id="catalog-panel"
        aria-labelledby={`catalog-tab-${selected}`}
        className="nh-catalog-panel"
        onPointerMove={onPointerMove}
        onClick={(e) => {
          const open = (e.target as HTMLElement).closest<HTMLElement>('[data-catalog-open]');
          if (open?.dataset.catalogOpen) select(open.dataset.catalogOpen, true);
        }}
      >
        {children}
      </div>
    </div>
  );
}
