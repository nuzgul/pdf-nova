'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from 'react';
import Link from '@/i18n/Link';
import { splitLocale } from '@/i18n/config';

export interface AdminNavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

const DESKTOP = '(min-width: 1024px)';

/**
 * Admin modules: a horizontal strip of labelled pills on phones, an icon rail on desktop. On the rail the label
 * stays the link's accessible name (visually hidden) and one shared tooltip shows it on hover and keyboard focus;
 * the tooltip is fixed-positioned so the scrolling rail cannot clip it. Escape hides it.
 */
export function AdminNav({ items }: { items: AdminNavItem[] }) {
  const path = splitLocale(usePathname()).path;
  const navRef = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState({ text: '', top: 0, x: 0, rtl: false, show: false });

  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [path]);

  const show = (e: SyntheticEvent<HTMLAnchorElement>, text: string) => {
    if (!window.matchMedia(DESKTOP).matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    setTip({
      text,
      top: r.top + r.height / 2,
      x: rtl ? window.innerWidth - r.left + 14 : r.right + 14,
      rtl,
      show: true,
    });
  };
  const hide = () => setTip((t) => (t.show ? { ...t, show: false } : t));

  return (
    <>
      <div
        ref={navRef}
        onScroll={hide}
        className="adm-rail-nav flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:items-center lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:py-2"
      >
        {items.map((item) => {
          const active = path === item.href || (item.href !== '/admin' && path.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch="intent"
              aria-current={active ? 'page' : undefined}
              onPointerEnter={(e) => show(e, item.label)}
              onPointerLeave={hide}
              onFocus={(e) => show(e, item.label)}
              onBlur={hide}
              onKeyDown={(e) => e.key === 'Escape' && hide()}
              className="adm-nav-link relative flex min-h-11 shrink-0 items-center gap-2 rounded-full px-3.5 text-label-md text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white lg:h-11 lg:w-[52px] lg:justify-center lg:rounded-[13px] lg:px-0"
            >
              {item.icon}
              <span className="whitespace-nowrap lg:sr-only">{item.label}</span>
              <span aria-hidden="true" className="adm-nav-dot" />
            </Link>
          );
        })}
      </div>
      <span
        aria-hidden="true"
        className="rail-tip"
        dir={tip.rtl ? 'rtl' : 'ltr'}
        data-show={tip.show}
        style={tip.rtl ? { top: tip.top, right: tip.x } : { top: tip.top, left: tip.x }}
      >
        {tip.text}
      </span>
    </>
  );
}

/** Replays the page entry (admin.css `.adm-enter`) when the module changes, not when only the query does. */
export function AdminPage({ children }: { children: ReactNode }) {
  const path = splitLocale(usePathname()).path;
  return (
    <div key={path} className="adm-enter">
      {children}
    </div>
  );
}
