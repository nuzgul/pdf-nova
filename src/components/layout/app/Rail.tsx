'use client';

import { usePathname } from 'next/navigation';
import { useState, type ReactNode, type SyntheticEvent } from 'react';
import { splitLocale } from '@/i18n/config';
import Link from '@/i18n/Link';

/**
 * The workspace's rail (desktop), after the owner's reference reel "Sidebar Animation V2": a graphite floating
 * panel with an arrow on its edge. Narrow, it shows icons; opened with the arrow (SidebarToggle) it shows each
 * icon with its title. The titles are always in the page (clipped while narrow), so every control keeps its name for
 * screen readers. While narrow, anything carrying `data-rail-tip` shows that name in one shared tooltip on
 * hover and on keyboard focus; the tooltip is fixed-positioned so the scrolling rail cannot clip it.
 * Escape hides it. (The admin has its own copy with its own palette: features/admin/AdminNav.tsx.)
 */
export function Rail({
  id,
  label,
  toggle,
  top,
  children,
  bottom,
}: {
  id: string;
  label: string;
  /** The arrow on the rail's edge that opens and closes it (SidebarToggle). */
  toggle?: ReactNode;
  /** Stays at the top (the "open a file" button). */
  top?: ReactNode;
  /** The scrolling middle. */
  children: ReactNode;
  /** Stays at the bottom (account links). */
  bottom?: ReactNode;
}) {
  const [tip, setTip] = useState({ text: '', top: 0, x: 0, rtl: false, show: false });
  const hide = () => setTip((t) => (t.show ? { ...t, show: false } : t));
  const show = (e: SyntheticEvent<HTMLElement>) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-rail-tip]');
    const r = el?.getBoundingClientRect();
    // Wider than the icon: the title is already written beside it.
    if (!el || !r || r.width > 60) return hide();
    const rtl = getComputedStyle(el).direction === 'rtl';
    setTip({
      text: el.dataset.railTip ?? '',
      top: r.top + r.height / 2,
      x: rtl ? window.innerWidth - r.left + 14 : r.right + 14,
      rtl,
      show: true,
    });
  };
  return (
    <aside
      id={id}
      aria-label={label}
      className="app-rail"
      onPointerOver={(e) => e.pointerType === 'mouse' && show(e)}
      onPointerLeave={hide}
      onFocus={(e) => (e.target as HTMLElement).matches(':focus-visible') && show(e)}
      onBlur={hide}
      onClick={hide}
      onKeyDown={(e) => e.key === 'Escape' && hide()}
    >
      {toggle}
      {top}
      <div className="app-rail-scroll" onScroll={hide}>
        {children}
      </div>
      {bottom}
      <span
        aria-hidden="true"
        className="rail-tip"
        dir={tip.rtl ? 'rtl' : 'ltr'}
        data-show={tip.show}
        style={tip.rtl ? { top: tip.top, right: tip.x } : { top: tip.top, left: tip.x }}
      >
        {tip.text}
      </span>
    </aside>
  );
}

/** A destination of the rail: an icon and its title (and the tooltip while narrow). `href` is locale-free. */
export function RailLink({
  href,
  label,
  icon,
  badge,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  /** Short mark (the Pro pill): at the end of the row when the rail is open, a lit dot on the icon when narrow. */
  badge?: string;
}) {
  // Same value while prerendering (/en/…) and in the browser (/…): no hydration mismatch.
  const active = splitLocale(usePathname()).path === href;
  return (
    <Link
      href={href}
      // ~17 rail links on every workspace page: prefetch the one being pointed at, not all of them.
      prefetch="intent"
      aria-current={active ? 'page' : undefined}
      data-rail-tip={badge ? `${label} · ${badge}` : label}
      className="rail-link"
    >
      <span aria-hidden="true" className="rail-bar" />
      <span className="rail-icon">{icon}</span>
      <span className="rail-label">{label}</span>
      {badge && <span className="rail-badge">{badge}</span>}
      {badge && <span aria-hidden="true" className="rail-pip" />}
    </Link>
  );
}
