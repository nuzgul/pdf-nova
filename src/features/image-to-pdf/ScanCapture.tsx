'use client';
/* eslint-disable @next/next/no-img-element -- local camera/import preview */
import { useEffect, useRef, useState } from 'react';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { ErrorNotice } from '@/features/workspace/Feedback';
export function ScanCapture({ onCapture }: { onCapture: (files: File[]) => void }) {
  const video = useRef<HTMLVideoElement>(null),
    photo = useRef<HTMLImageElement>(null),
    stream = useRef<MediaStream | null>(null),
    mounted = useRef(true);
  const [source, setSource] = useState<string | null>(null),
    [camera, setCamera] = useState(false),
    [ready, setReady] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  const [crop, setCrop] = useState({ top: 0, right: 0, bottom: 0, left: 0 }),
    [contrast, setContrast] = useState(1),
    [gray, setGray] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      stream.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);
  useEffect(
    () => () => {
      if (source) URL.revokeObjectURL(source);
    },
    [source],
  );
  const filter = `grayscale(${gray ? 1 : 0}) contrast(${contrast})`;
  function stop() {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
    setCamera(false);
    setReady(false);
  }
  async function start() {
    setError('');
    setBusy(true);
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error();
      const media = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 } },
        audio: false,
      });
      if (!mounted.current) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream.current?.getTracks().forEach((t) => t.stop());
      stream.current = media;
      setSource(null);
      setCamera(true);
      if (video.current) {
        video.current.srcObject = media;
        await video.current.play();
      }
    } catch {
      setError('Camera access is unavailable. Allow camera access or import a photo below.');
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  async function capture() {
    const element = camera ? video.current : photo.current;
    if (!element || !ready) return;
    setBusy(true);
    setError('');
    try {
      const w = camera ? video.current!.videoWidth : photo.current!.naturalWidth,
        h = camera ? video.current!.videoHeight : photo.current!.naturalHeight;
      const sx = (w * crop.left) / 100,
        sy = (h * crop.top) / 100,
        sw = w * (1 - (crop.left + crop.right) / 100),
        sh = h * (1 - (crop.top + crop.bottom) / 100);
      const scale = Math.min(1, 4096 / Math.max(sw, sh));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(sw * scale));
      canvas.height = Math.max(1, Math.round(sh * scale));
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.filter = filter;
      ctx.drawImage(element, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.94));
      canvas.width = canvas.height = 0;
      if (!blob) throw new Error();
      if (mounted.current) onCapture([new File([blob], `scan-${Date.now()}.jpg`, { type: 'image/jpeg' })]);
    } catch {
      setError('The page could not be captured. Try another image.');
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <StudioPanel title="Capture and review">
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
        <div className="rounded-xl bg-surface-container-low p-3">
          <video
            ref={video}
            muted
            playsInline
            onLoadedData={() => setReady(true)}
            className={camera ? 'mx-auto h-auto max-h-96 w-auto max-w-full' : 'hidden'}
            style={{ filter, clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)` }}
          />
          {source && (
            /* Local image cannot be handled by next/image. */ <img
              ref={photo}
              src={source}
              alt="Scan crop preview"
              onLoad={() => setReady(true)}
              onError={() => setError('This photo could not be decoded. Choose a JPG or PNG.')}
              className="mx-auto h-auto max-h-96 w-auto max-w-full"
              style={{ filter, clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)` }}
            />
          )}
          {!camera && !source && (
            <p className="p-8 text-center">Start your camera or import a photo. Pages stay on your device.</p>
          )}
        </div>
        <div className="space-y-3 text-label-md">
          <button
            disabled={busy}
            className="rounded-lg bg-primary p-2 text-on-primary"
            onClick={() => void start()}
          >
            Start camera
          </button>
          {camera && (
            <button className="ml-2" onClick={stop}>
              Stop camera
            </button>
          )}
          <label className="block">
            Import photo
            <input
              aria-label="Import scan photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                stop();
                setError('');
                setSource(URL.createObjectURL(f));
                e.target.value = '';
              }}
            />
          </label>
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <label key={side} className="block capitalize">
              Crop {side}: {crop[side]}%
              <input
                aria-label={`Crop ${side}`}
                type="range"
                min={0}
                max={40}
                value={crop[side]}
                className="block w-full"
                onChange={(e) => setCrop((c) => ({ ...c, [side]: Number(e.target.value) }))}
              />
            </label>
          ))}
          <label className="block">
            Contrast: {contrast}
            <input
              aria-label="Scan contrast"
              className="block w-full"
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
            />
          </label>
          <label className="block">
            <input type="checkbox" checked={gray} onChange={(e) => setGray(e.target.checked)} /> Grayscale
            scan
          </label>
          <button
            disabled={!ready || busy}
            className="rounded-xl bg-primary p-3 text-on-primary disabled:opacity-40"
            onClick={() => void capture()}
          >
            Add scanned page
          </button>
          <p className="text-body-sm">
            Manual edge crop and contrast. Perspective correction is not applied. Rotate and reorder captured
            pages below.
          </p>
        </div>
      </div>
      {error && <ErrorNotice message={error} />}
    </StudioPanel>
  );
}
