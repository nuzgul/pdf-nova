/** Native vector geometry from the supplied Stitch reference; no bitmap download or animation. */
export function Geometry({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`nh-geometry ${className}`}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 500 500"
    >
      <circle cx="250" cy="250" r="235" strokeDasharray="5 5" strokeWidth="1.2" />
      <circle cx="250" cy="250" r="190" />
      <circle cx="250" cy="250" r="140" strokeDasharray="2 4" />
      <circle cx="250" cy="250" r="85" />
      <circle cx="250" cy="250" r="40" strokeWidth="2" />
      <circle cx="250" cy="250" r="4" fill="currentColor" />
      <path d="M0 250h500M250 0v500" strokeDasharray="3 3" />
      <path d="M75 75l350 350M75 425 425 75" />
      <circle cx="250" cy="250" r="215" strokeDasharray="1 8" strokeWidth="2.5" />
      <polygon points="250,60 440,250 250,440 60,250" fill="currentColor" fillOpacity=".04" />
    </svg>
  );
}
