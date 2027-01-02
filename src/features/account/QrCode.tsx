'use client';

import { useEffect, useState } from 'react';

/**
 * A QR code drawn in the browser from `value` (qrcode-generator, loaded only when this is shown). The address
 * holds the secret of the authenticator app, so it is never sent anywhere: no image service, no request. Black on
 * white whatever the theme, because scanners need the contrast. Shown as an SVG (no data: image), which the
 * Content-Security-Policy allows.
 */
export function QrCode({ value, label }: { value: string; label: string }) {
  const [drawing, setDrawing] = useState<{ size: number; path: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void import('qrcode-generator').then(({ default: qrcode }) => {
      const code = qrcode(0, 'M');
      code.addData(value);
      code.make();
      const size = code.getModuleCount();
      let path = '';
      for (let row = 0; row < size; row++)
        for (let column = 0; column < size; column++)
          if (code.isDark(row, column)) path += `M${column} ${row}h1v1h-1z`;
      if (!cancelled) setDrawing({ size, path });
    });
    return () => {
      cancelled = true;
    };
  }, [value]);

  if (!drawing) {
    return (
      <div aria-hidden="true" className="h-48 w-48 animate-pulse rounded-lg bg-surface-container-high" />
    );
  }
  const edge = drawing.size + 8; // a 4-module quiet zone around the code
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`-4 -4 ${edge} ${edge}`}
      shapeRendering="crispEdges"
      className="h-48 w-48 rounded-lg"
    >
      <rect x="-4" y="-4" width={edge} height={edge} fill="#ffffff" />
      <path d={drawing.path} fill="#000000" />
    </svg>
  );
}
