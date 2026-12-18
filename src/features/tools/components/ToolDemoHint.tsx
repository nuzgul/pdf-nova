'use client';

import { useEffect } from 'react';

const SEEN_KEY = 'pdfnova:tool-demo-hint';
/** Longest scene plus a short hold (tool-demo.css). */
const PLAY_MS = 3000;
const POINTER_PATH = 'M5 3.5l13.5 7.6-5.9 1.5-2.6 5.6z';

/**
 * Shows that the tool tiles inside `#targetId` play a demo (ToolDemo) — no markup of its own.
 *
 * Mouse: on the first visit (until it has run once), the first tile plays its demo, then a pointer appears on
 * it, glides to the next tile, which plays in turn, and fades out. Any scroll, key, click or a real hover on a
 * tile ends it at once.
 * Touch (no hover): each tile plays its demo once when it comes fully into view, a quarter second apart.
 * Nothing at all when the visitor asks for reduced motion.
 */
export function ToolDemoHint({ targetId }: { targetId: string }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cards = [...(document.getElementById(targetId)?.querySelectorAll<HTMLElement>('.tool-card') ?? [])];
    if (cards.length < 2) return;
    const timers: number[] = [];
    const later = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const play = (card: HTMLElement, on: boolean) => card.toggleAttribute('data-play', on);

    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      const played = new WeakSet<Element>();
      let next = 0;
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting || played.has(entry.target)) continue;
            played.add(entry.target);
            io.unobserve(entry.target);
            const card = entry.target as HTMLElement;
            const now = performance.now();
            next = Math.max(now, next + 250);
            later(next - now, () => {
              play(card, true);
              later(PLAY_MS, () => play(card, false));
            });
          }
        },
        { threshold: 0.9 },
      );
      cards.forEach((card) => io.observe(card));
      return () => {
        io.disconnect();
        timers.forEach(clearTimeout);
        cards.forEach((card) => play(card, false));
      };
    }

    try {
      if (localStorage.getItem(SEEN_KEY)) return;
    } catch {
      return; // storage blocked: it would show on every visit
    }
    const [first, second] = cards;
    const interruptions = ['scroll', 'wheel', 'keydown', 'pointerdown'] as const;
    let cursor: SVGSVGElement | null = null;
    const point = (card: HTMLElement) => {
      const box = card.getBoundingClientRect();
      return `translate(${Math.round(box.left + box.width * 0.6)}px, ${Math.round(box.top + box.height * 0.5)}px)`;
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        later(700, run);
      },
      { threshold: 0.8 },
    );
    const stop = (seen: boolean) => {
      timers.forEach(clearTimeout);
      timers.length = 0;
      io.disconnect();
      for (const type of interruptions) window.removeEventListener(type, interrupt, true);
      document.removeEventListener('pointerover', onPointerOver, true);
      play(first, false);
      play(second, false);
      cursor?.remove();
      cursor = null;
      if (seen)
        try {
          localStorage.setItem(SEEN_KEY, '1');
        } catch {}
    };
    const interrupt = () => stop(true);
    // The visitor found a tile by themselves: nothing left to show.
    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && (event.target as Element).closest?.('.tool-card')) stop(true);
    };
    function run() {
      const box = first.getBoundingClientRect();
      if (box.top < 0 || box.bottom > window.innerHeight) return; // scrolled away meanwhile: next visit
      // Listening only from here: the browser's own scroll restoration on load must not cancel it.
      for (const type of interruptions)
        window.addEventListener(type, interrupt, { capture: true, passive: true });
      document.addEventListener('pointerover', onPointerOver, true);
      play(first, true);
      later(1700, () => {
        cursor = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        cursor.setAttribute('class', 'td-cursor');
        cursor.setAttribute('viewBox', '0 0 24 24');
        cursor.setAttribute('aria-hidden', 'true');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', POINTER_PATH);
        cursor.append(path);
        cursor.style.transform = point(first);
        document.body.append(cursor);
        cursor.getBoundingClientRect(); // start the fade from the first position
        cursor.style.opacity = '1';
      });
      later(2400, () => {
        if (cursor) cursor.style.transform = point(second);
      });
      later(3300, () => {
        play(first, false);
        play(second, true);
      });
      later(4900, () => {
        if (cursor) cursor.style.opacity = '0';
      });
      later(5300, () => stop(true));
    }
    io.observe(first);
    return () => stop(false);
  }, [targetId]);
  return null;
}
