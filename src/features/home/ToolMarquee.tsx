'use client';

import { startTransition, useEffect, useRef, useState } from 'react';
import Link from '@/i18n/Link';
import { ic_pause, ic_play_arrow } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';

/**
 * Every tool on a strip that glides left to right and loops seamlessly (two identical copies; the track
 * moves by exactly one copy). Pure CSS motion: it pauses on hover or keyboard focus and stays still for
 * reduced-motion users, who can scroll it instead. The second copy is hidden from assistive tech and tabbing.
 *
 * The server sends one copy as compact [slug, name, icon path] rows; the looping copy and the animation
 * start after hydration (`data-loop`), rendered as a transition so the work is split into short tasks. The
 * first animation frame (shifted by one copy) shows exactly what the still, single copy showed, so nothing
 * moves visibly — the page just ships half the markup.
 * `label` is home.marquee with {count} filled in. A visible toggle stops the strip for touch and mouse users alike
 * (WCAG 2.2.2); it is hidden under reduced motion, where nothing moves.
 */
export function ToolMarquee({
  tools,
  label,
  pauseLabel,
}: {
  tools: [slug: string, name: string, icon: string][];
  label: string;
  /** home.pauseMotion */
  pauseLabel: string;
}) {
  const [loop, setLoop] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => startTransition(() => setLoop(true)), []);
  // The strip stops while it is off screen: no frames are spent on a loop nobody sees.
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = nav.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute('data-offscreen', !entry.isIntersecting);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const row = (copy: boolean) => (
    <ul className="tool-marquee-row" aria-hidden={copy || undefined}>
      {tools.map(([slug, name, icon]) => (
        <li key={slug}>
          <Link href={`/${slug}`} prefetch="intent" tabIndex={copy ? -1 : undefined} className="tool-chip">
            <SvgIcon d={icon} size={18} className="text-primary-container" />
            {name}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="flex w-full items-center gap-2">
      <nav
        ref={nav}
        aria-label={label}
        className="tool-marquee min-w-0 flex-1"
        data-paused={paused || undefined}
      >
        <div className="tool-marquee-track" data-loop={loop || undefined}>
          {row(false)}
          {loop && row(true)}
        </div>
      </nav>
      {loop && (
        <button
          type="button"
          aria-label={pauseLabel}
          aria-pressed={paused}
          onClick={() => setPaused(!paused)}
          className={
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface-variant transition-colors hover:text-primary motion-reduce:hidden pointer-coarse:h-11 pointer-coarse:w-11'
          }
        >
          <SvgIcon d={paused ? ic_play_arrow : ic_pause} size={20} />
        </button>
      )}
    </div>
  );
}
