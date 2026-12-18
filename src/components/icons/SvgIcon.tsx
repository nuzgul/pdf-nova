import type { SVGProps } from 'react';

export interface SvgIconProps extends SVGProps<SVGSVGElement> {
  /** Path data from '@/components/icons/paths' (Material Symbols, viewBox 0 -960 960 960). */
  d: string;
  /** Rendered size in px (Stitch sizes the icon font with text-[14px]…text-[36px]). */
  size?: number;
  /** Accessible label. Omit for decorative icons (the default). */
  label?: string;
}

/** Inline SVG icon usable from both Server and Client Components. Colour = currentColor. */
export function SvgIcon({ d, size = 20, label, className, ...rest }: SvgIconProps) {
  return (
    <svg
      viewBox="0 -960 960 960"
      width={size}
      height={size}
      fill="currentColor"
      // Only the attributes that apply: absent props stay out of the RSC payload (no "$undefined" entries).
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      focusable="false"
      className={className ? `shrink-0 ${className}` : 'shrink-0'}
      {...rest}
    >
      <path d={d} />
    </svg>
  );
}
