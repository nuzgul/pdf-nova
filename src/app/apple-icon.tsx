import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** iOS home-screen icon: the brand mark on a vermilion tile. */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#C9201D',
      }}
    >
      <svg width="112" height="112" viewBox="8 5 17 22" fill="none">
        <path
          d="M10 7.5A1.5 1.5 0 0 1 11.5 6H18.4L23 10.6V24.5A1.5 1.5 0 0 1 21.5 26H11.5A1.5 1.5 0 0 1 10 24.5V7.5Z"
          fill="#fff"
        />
        <path d="M18.4 6V9.1A1.5 1.5 0 0 0 19.9 10.6H23L18.4 6Z" fill="#FFDAD5" />
        <rect x="12.6" y="14.2" width="6.8" height="1.5" rx=".75" fill="#C9201D" />
        <rect x="12.6" y="17.4" width="4.8" height="1.5" rx=".75" fill="#C9201D" opacity=".75" />
        <rect x="12.6" y="20.6" width="5.8" height="1.5" rx=".75" fill="#C9201D" opacity=".5" />
      </svg>
    </div>,
    size,
  );
}
