'use client';

import { useEffect, useRef } from 'react';
import { withBasePath } from '@/config/base-path';

/**
 * The 30-second promo under the hero: a real session in the editor, recorded in the browser
 * (marketing/promo-video). Silent, looping, decorative (the caption under it carries the meaning).
 * Phones get the vertical edition. Visitors who prefer reduced motion see the poster frame only.
 */
export function PromoVideo({ label }: { label: string }) {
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
  return (
    <div className="nh-promo-video">
      <video
        ref={ref}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        disablePictureInPicture
        aria-label={label}
        poster={withBasePath('/videos/pdf-nova-promo-16x9-poster.jpg')}
      >
        <source
          src={withBasePath('/videos/pdf-nova-promo-9x16.mp4')}
          type="video/mp4"
          media="(max-width: 640px)"
        />
        <source src={withBasePath('/videos/pdf-nova-promo-16x9.mp4')} type="video/mp4" />
      </video>
    </div>
  );
}
