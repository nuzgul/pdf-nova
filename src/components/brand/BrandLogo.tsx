import Image from 'next/image';
import { withBasePath } from '@/config/base-path';

/**
 * PDF NOVA wordmark (owner-supplied artwork, public/images/brand). The white-letter version
 * shows in dark mode. Decorative: the surrounding link carries the accessible name.
 * `className` replaces the default `inline-flex` display (e.g. `hidden sm:inline-flex`).
 */
export function BrandLogo({ height = 28, className = '' }: { height?: number; className?: string }) {
  const width = Math.round((height * 512) / 96);
  return (
    <span className={`shrink-0 ${className || 'inline-flex'}`}>
      <Image
        src={withBasePath('/images/brand/logo-light.webp')}
        alt=""
        width={width}
        height={height}
        unoptimized
        className="dark:hidden"
      />
      <Image
        src={withBasePath('/images/brand/logo-dark.webp')}
        alt=""
        width={width}
        height={height}
        unoptimized
        className="hidden dark:block"
      />
    </span>
  );
}

/** The folded-pages symbol alone, for tight spots (mobile top bar). */
export function BrandSymbol({ size = 32 }: { size?: number }) {
  return (
    <Image src={withBasePath('/images/brand/mark.webp')} alt="" width={size} height={size} unoptimized />
  );
}
