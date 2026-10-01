/**
 * PDF NOVA app mark — vermilion tile with a document glyph, redrawn as SVG from the
 * Stitch screens (the original is a remote raster image). Also used for
 * src/app/icon.svg.
 */
export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
      focusable="false"
    >
      <rect width="32" height="32" rx="8" fill="#C9201D" />
      <path
        d="M10 7.5A1.5 1.5 0 0 1 11.5 6H18.4L23 10.6V24.5A1.5 1.5 0 0 1 21.5 26H11.5A1.5 1.5 0 0 1 10 24.5V7.5Z"
        fill="#fff"
      />
      <path d="M18.4 6V9.1A1.5 1.5 0 0 0 19.9 10.6H23L18.4 6Z" fill="#FFDAD5" />
      <rect x="12.6" y="14.2" width="6.8" height="1.5" rx=".75" fill="#C9201D" />
      <rect x="12.6" y="17.4" width="4.8" height="1.5" rx=".75" fill="#C9201D" opacity=".75" />
      <rect x="12.6" y="20.6" width="5.8" height="1.5" rx=".75" fill="#C9201D" opacity=".5" />
    </svg>
  );
}
