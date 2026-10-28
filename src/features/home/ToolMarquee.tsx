'use client';

import { startTransition, useEffect, useState } from 'react';
import Link from '@/i18n/Link';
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
 * `label` is home.marquee with {count} filled in.
 */
export function ToolMarquee({
  tools,
  label,
}: {
  tools: [slug: string, name: string, icon: string][];
  label: string;
}) {
  const [loop, setLoop] = useState(false);
  useEffect(() => startTransition(() => setLoop(true)), []);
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
    <nav aria-label={label} className="tool-marquee mt-8 w-full">
      <div className="tool-marquee-track" data-loop={loop || undefined}>
        {row(false)}
        {loop && row(true)}
      </div>
    </nav>
  );
}
