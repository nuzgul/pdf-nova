'use client';

import { useEffect, useRef, useState } from 'react';
import { withBasePath } from '@/config/base-path';
import type { Locale } from '@/i18n/config';
import { ic_pause, ic_play_arrow } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useMediaQuery } from '@/hooks/useMediaQuery';

type Theme = 'light' | 'dark';

/** The page theme from `<html data-theme>`, kept current when the toggle changes it. */
function useTheme(): Theme | null {
  const [theme, setTheme] = useState<Theme | null>(null);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);
  return theme;
}

/**
 * The 30-second promo under the hero: a real session in the editor, recorded in the browser
 * (marketing/promo-video), with the captions in the page's language and a light or dark recording to match the
 * page theme. Silent, looping, decorative (the caption under it carries the meaning). Phones get the vertical
 * edition. Visitors who prefer reduced motion see the poster frame only. Until the theme is known on the client a
 * same-size placeholder keeps the layout stable.
 */
export function PromoVideo({
  locale,
  label,
  pauseLabel,
}: {
  locale: Locale;
  label: string;
  /** home.pauseMotion: a visible stop/play toggle, because the loop starts by itself (WCAG 2.2.2). */
  pauseLabel: string;
}) {
  const theme = useTheme();
  // Phones play the vertical edition, so they also get its poster; the 16:9 poster made the box 16:9 until the
  // video's metadata arrived, and the page below jumped by ~400 px (also on Back).
  const narrow = useMediaQuery('(max-width: 640px)');
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      if (reduce.matches) video.pause();
      else void video.play().catch(() => {});
    };
    apply();
    reduce.addEventListener('change', apply);
    return () => reduce.removeEventListener('change', apply);
  }, [theme]);
  if (!theme) return <div className="nh-promo-video nh-promo-placeholder" aria-hidden="true" />;
  const variant = theme === 'dark' ? '-dark' : '';
  const file = (edition: '16x9' | '9x16', ext: 'mp4' | 'jpg') =>
    withBasePath(
      `/videos/pdf-nova-promo-${edition}-${locale}${variant}${ext === 'jpg' ? '-poster.jpg' : '.mp4'}`,
    );
  return (
    <div className="nh-promo-video">
      <video
        key={`${locale}-${theme}`}
        ref={ref}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label={label}
        poster={file(narrow ? '9x16' : '16x9', 'jpg')}
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        <source src={file('9x16', 'mp4')} type="video/mp4" media="(max-width: 640px)" />
        <source src={file('16x9', 'mp4')} type="video/mp4" />
      </video>
      <button
        type="button"
        aria-label={pauseLabel}
        aria-pressed={paused}
        onClick={() => {
          const video = ref.current;
          if (!video) return;
          if (video.paused) void video.play().catch(() => {});
          else video.pause();
        }}
        className="absolute end-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest/90 text-on-surface-variant transition-colors hover:text-primary pointer-coarse:h-11 pointer-coarse:w-11"
      >
        <SvgIcon d={paused ? ic_play_arrow : ic_pause} size={20} />
      </button>
    </div>
  );
}
