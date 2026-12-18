'use client';

import { useState } from 'react';
import { ic_play_arrow } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';

/** The privacy-enhanced player, loaded only after the visitor presses play (CSP frame-src allows exactly this host). */
export const embedSrc = (id: string) =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;

/**
 * Tutorial video under a tool: a local poster until the visitor clicks, then the YouTube player. No YouTube
 * script, iframe or image is requested before the click (page speed and privacy).
 */
export function ToolVideo({
  youtubeId,
  title,
  poster,
  heading,
  play,
  note,
}: {
  youtubeId: string;
  title: string;
  poster: string;
  heading: string;
  /** aria-label of the poster button. */
  play: string;
  note: string;
}) {
  const [playing, setPlaying] = useState(false);
  return (
    // Centred under the tool, up to 5xl wide (owner, 2026-11-21: "center and kinda bigger").
    <section aria-labelledby="video-heading" className="mx-auto w-full max-w-[1720px] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl text-center">
        <h2 id="video-heading" className="mb-5 text-headline-md text-on-surface">
          {heading}
        </h2>
        <div className="relative aspect-video overflow-hidden rounded-3xl border border-[var(--card-border)] bg-inverse-surface shadow-[var(--shadow-card)]">
          {playing ? (
            <iframe
              src={embedSrc(youtubeId)}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute inset-0 size-full"
            />
          ) : (
            <button
              type="button"
              aria-label={play}
              onClick={() => setPlaying(true)}
              className="group absolute inset-0 size-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- static poster, no optimisation route needed */}
              <img
                src={poster}
                alt=""
                width={1280}
                height={720}
                loading="lazy"
                decoding="async"
                className="size-full object-cover dark:brightness-75"
              />
              <span className="absolute inset-0 m-auto flex size-20 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                <SvgIcon d={ic_play_arrow} size={48} />
              </span>
            </button>
          )}
        </div>
        <p className="mt-3 text-body-sm text-on-surface-variant">{note}</p>
      </div>
    </section>
  );
}
