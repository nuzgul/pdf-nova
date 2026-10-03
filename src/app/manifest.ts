import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { BASE_PATH, withBasePath } from '@/config/base-path';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — PDF tools`,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: BASE_PATH || '/',
    scope: BASE_PATH || '/',
    display: 'standalone',
    background_color: '#fbf9f6',
    theme_color: '#c9201d',
    icons: [
      { src: withBasePath('/icon.svg'), type: 'image/svg+xml', sizes: 'any' },
      { src: withBasePath('/apple-icon.png'), type: 'image/png', sizes: '180x180' },
    ],
  };
}
