import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const OG_SIZE = { width: 1200, height: 630 };

const MARK = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#C9201D"/><path d="M10 7.5A1.5 1.5 0 0 1 11.5 6H18.4L23 10.6V24.5A1.5 1.5 0 0 1 21.5 26H11.5A1.5 1.5 0 0 1 10 24.5V7.5Z" fill="#fff"/><path d="M18.4 6V9.1A1.5 1.5 0 0 0 19.9 10.6H23L18.4 6Z" fill="#FFDAD5"/><rect x="12.6" y="14.2" width="6.8" height="1.5" rx=".75" fill="#C9201D"/><rect x="12.6" y="17.4" width="4.8" height="1.5" rx=".75" fill="#C9201D" opacity=".75"/><rect x="12.6" y="20.6" width="5.8" height="1.5" rx=".75" fill="#C9201D" opacity=".5"/></svg>',
)}`;

/**
 * Social card in the site's visual language (alabaster paper, obsidian ink,
 * vermilion accents). Rendered at build time for static routes.
 */
export function ogImage({
  title,
  subtitle,
  badge,
  facts = ['PDF tools', 'Local processing for core tools'],
}: {
  title: string;
  subtitle: string;
  badge?: string;
  facts?: readonly string[];
}) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: 'linear-gradient(180deg, #fbf9f6 0%, #f5f3f0 60%, #efeeeb 100%)',
        color: '#1b1c1a',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={MARK} width={72} height={72} alt="" />
        <span style={{ fontSize: 40, fontWeight: 700, letterSpacing: -1 }}>{siteConfig.name}</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
        {badge && (
          <span
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              padding: '8px 18px',
              borderRadius: 999,
              background: '#ffdad5',
              color: '#a3000a',
              fontSize: 24,
              fontWeight: 600,
              letterSpacing: 1,
              textTransform: 'uppercase',
            }}
          >
            {badge}
          </span>
        )}
        <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>{title}</span>
        <span style={{ fontSize: 34, color: '#5c403c', lineHeight: 1.35, maxWidth: 980 }}>{subtitle}</span>
      </div>
      <div style={{ display: 'flex', gap: 16, fontSize: 26, color: '#c9201d', fontWeight: 600 }}>
        {facts.map((fact, index) => (
          <span key={fact}>{index === 0 ? fact : `• ${fact}`}</span>
        ))}
      </div>
    </div>,
    OG_SIZE,
  );
}
