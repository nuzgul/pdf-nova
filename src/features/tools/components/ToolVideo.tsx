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
    // Same container and leading edge as the tool and the content below it; the video itself stays 3xl wide.
    <section aria-labelledby="video-heading" className="mx-auto w-full max-w-[1720px] px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
        <h2 id="video-heading" className="mb-4 text-headline-sm text-on-surface">
          {heading}
        </h2>
        <div className="relative aspect-video overflow-hidden rounded-xl bg-inverse-surface shadow-sm">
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
              <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-primary text-on-primary shadow-lg transition-transform group-hover:scale-105">
                <SvgIcon d={ic_play_arrow} size={40} />
              </span>
            </button>
          )}
        </div>
        <p className="mt-2 text-body-sm text-on-surface-variant">{note}</p>
      </div>
    </section>
  );
}
