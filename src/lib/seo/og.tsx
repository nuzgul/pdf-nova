import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { siteConfig } from '@/config/site';

export const OG_SIZE = { width: 1200, height: 630 };

/** The owner's wordmark (PNG: the card renderer does not read WebP). Cards render at build time. */
let logo: Promise<string> | undefined;
const logoDataUrl = () =>
  (logo ??= readFile(join(process.cwd(), 'public/images/brand/logo-light.png')).then(
    (bytes) => `data:image/png;base64,${bytes.toString('base64')}`,
  ));

/**
 * Social card in the site's visual language (alabaster paper, obsidian ink,
 * vermilion accents). Rendered at build time for static routes.
 */
export async function ogImage({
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
  const logoSrc = await logoDataUrl();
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
        <img src={logoSrc} width={384} height={72} alt={siteConfig.name} />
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
