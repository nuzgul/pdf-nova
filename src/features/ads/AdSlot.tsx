'use client';

import { useEffect, useRef, useState } from 'react';
import type { AdPlacement, AdsConfig, AdStatus } from '@/config/ads';
import { withBasePath } from '@/config/base-path';
import { useI18n } from '@/i18n/client';
import { cn } from '@/lib/utils/cn';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/** Loads Google's ad script once per page, only after a slot is about to be seen. */
function loadAdSense(client: string) {
  if (document.getElementById('adsbygoogle-js')) return;
  const script = document.createElement('script');
  script.id = 'adsbygoogle-js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
  document.head.appendChild(script);
}

/** Adds 1 to our own daily counter for this placement (no ids, nothing about the visitor). */
function report(placement: AdPlacement, status: AdStatus) {
  void fetch(withBasePath('/api/ads/event'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ placement, status }),
    keepalive: true,
  }).catch(() => {});
}

/**
 * A Google AdSense unit for Free-plan visitors (docs/ADVERTISING.md). The server decides per request
 * (/api/ads/config); for Pro plans, disabled ads or a missing publisher id this renders an empty anchor only.
 *
 * Layout stability: the fixed-height box is inserted only when the anchor is still below the viewport at that
 * moment, so nothing the visitor is looking at moves; otherwise this page view simply has no ad here. The ad
 * script loads when the box comes within 300 px of the viewport.
 */
export function AdSlot({ placement, className }: { placement: AdPlacement; className?: string }) {
  const { m } = useI18n();
  const anchor = useRef<HTMLDivElement>(null);
  const ins = useRef<HTMLModElement>(null);
  const [ad, setAd] = useState<{ client: string; slot: string } | null>(null);

  useEffect(() => {
    let live = true;
    fetch(withBasePath('/api/ads/config'), { cache: 'no-store' })
      .then((res) => (res.ok ? (res.json() as Promise<AdsConfig>) : null))
      .then((config) => {
        const slot = config?.client ? config.placements[placement] : undefined;
        const top = anchor.current?.getBoundingClientRect().top ?? 0;
        if (live && config?.client && slot && top > window.innerHeight)
          setAd({ client: config.client, slot });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [placement]);

  useEffect(() => {
    const el = ins.current;
    if (!ad || !el) return;
    let status: MutationObserver | undefined;
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        loadAdSense(ad.client);
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        report(placement, 'requested');
        // AdSense sets data-ad-status="filled" | "unfilled" on the <ins> once it knows.
        status = new MutationObserver(() => {
          const value = el.getAttribute('data-ad-status');
          if (value !== 'filled' && value !== 'unfilled') return;
          status?.disconnect();
          report(placement, value);
        });
        status.observe(el, { attributes: true, attributeFilter: ['data-ad-status'] });
      },
      { rootMargin: '300px 0px' },
    );
    near.observe(el);
    return () => {
      near.disconnect();
      status?.disconnect();
    };
  }, [ad, placement]);

  // An empty, zero-height block (not display:none, so its position can be measured).
  if (!ad) return <div ref={anchor} data-ad-anchor={placement} aria-hidden="true" />;
  return (
    <aside aria-label={m.chrome.advertisement} className={cn('mx-auto w-full max-w-5xl', className)}>
      <p className="mb-1 text-center text-label-sm text-on-surface-variant">{m.chrome.advertisement}</p>
      <ins
        ref={ins}
        className="adsbygoogle block h-[250px] w-full sm:h-[280px]"
        data-ad-client={ad.client}
        data-ad-slot={ad.slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
