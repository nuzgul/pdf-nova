'use client';

import { useEffect, useRef } from 'react';
import { withBasePath } from '@/config/base-path';
import type { Locale } from '@/i18n/config';

/**
 * The 30-second promo under the hero: a real session in the editor, recorded in the browser
 * (marketing/promo-video), with the captions in the page's language. Silent, looping, decorative (the caption
 * under it carries the meaning). Phones get the vertical edition. Visitors who prefer reduced motion see the
 * poster frame only.
 */
export function PromoVideo({ locale, label }: { locale: Locale; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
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
  }, []);
  const file = (edition: '16x9' | '9x16', ext: 'mp4' | 'jpg') =>
    withBasePath(`/videos/pdf-nova-promo-${edition}-${locale}${ext === 'jpg' ? '-poster.jpg' : '.mp4'}`);
  return (
    <div className="nh-promo-video">
      <video
        key={locale}
        ref={ref}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label={label}
        poster={file('16x9', 'jpg')}
      >
        <source src={file('9x16', 'mp4')} type="video/mp4" media="(max-width: 640px)" />
        <source src={file('16x9', 'mp4')} type="video/mp4" />
      </video>
    </div>
  );
}
