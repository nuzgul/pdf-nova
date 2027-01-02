import { useId } from 'react';

/**
 * Illustration of the drop card: a PDF page with a folded corner in front of a second sheet, and an upload
 * badge. Decorative (the buttons and the status line carry the meaning). Its states (hover, a file dragged
 * over the card, a file accepted) are styled from the card's `data-drag` / `data-ready` in styles/chrome.css.
 */
export function UploadGlyph({ size = 96 }: { size?: number }) {
  const id = useId();
  const clip = `${id}-clip`;
  const sweep = `${id}-sweep`;
  const sheet = 'M30 10h19l15 15v39a6 6 0 0 1-6 6H30a6 6 0 0 1-6-6V16a6 6 0 0 1 6-6z';
  return (
    <svg
      className="upload-glyph"
      viewBox="0 0 88 88"
      width={size}
      height={size}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id={clip}>
          <path d={sheet} />
        </clipPath>
        <linearGradient id={sweep} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--color-primary-container)" stopOpacity="0" />
          <stop offset="0.75" stopColor="var(--color-primary-container)" stopOpacity="0.16" />
          <stop offset="1" stopColor="var(--color-primary-container)" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <ellipse className="ug-shadow" cx="44" cy="81" rx="19" ry="3" />
      <rect className="ug-back" x="23" y="14" width="40" height="55" rx="6" />
      <g className="ug-sheet">
        <path className="ug-paper" d={sheet} />
        <path className="ug-fold" d="M49 10v9a6 6 0 0 0 6 6h9z" />
        <g className="ug-lines">
          <rect x="31" y="33" width="26" height="3" rx="1.5" />
          <rect x="31" y="40.5" width="19" height="3" rx="1.5" />
          <rect x="31" y="48" width="23" height="3" rx="1.5" />
        </g>
        <g className="ug-tag">
          <rect x="30" y="56" width="19" height="9.5" rx="2.6" />
          <text x="39.5" y="63" textAnchor="middle">
            PDF
          </text>
        </g>
        <g clipPath={`url(#${clip})`}>
          <rect className="ug-sweep" x="24" y="-6" width="40" height="14" fill={`url(#${sweep})`} />
        </g>
      </g>
      <g className="ug-badge">
        <circle className="ug-badge-pulse" cx="62" cy="62" r="14.5" />
        <circle className="ug-badge-disc" cx="62" cy="62" r="13" />
        <path className="ug-arrow" d="M62 68.2V56.4M56.9 61.3l5.1-5.1 5.1 5.1" />
        <path className="ug-check" d="M56.4 62.6l3.9 3.9 7.4-8.1" />
      </g>
    </svg>
  );
}
