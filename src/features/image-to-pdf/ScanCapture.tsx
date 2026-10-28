'use client';
/* eslint-disable @next/next/no-img-element -- local camera/import preview */
import { useEffect, useRef, useState } from 'react';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { ErrorNotice } from '@/features/workspace/Feedback';
import { useHydrated } from '@/hooks/useHydrated';
import { usePreHydrationFiles } from '@/hooks/usePreHydrationFiles';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/image-to-pdf';
import { fmtNodes } from '@/i18n/nodes';
import { useWorkspaceMessages } from '@/i18n/workspace';

const CROP_LABELS = { top: 'cropTop', right: 'cropRight', bottom: 'cropBottom', left: 'cropLeft' } as const;

export function ScanCapture({ onCapture }: { onCapture: (files: File[]) => void }) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('image-to-pdf', en).scan;
  const video = useRef<HTMLVideoElement>(null),
    photo = useRef<HTMLImageElement>(null),
    stream = useRef<MediaStream | null>(null),
    photoInput = useRef<HTMLInputElement>(null),
    mounted = useRef(true);
  const [source, setSource] = useState<string | null>(null),
    [camera, setCamera] = useState(false),
    [ready, setReady] = useState(false),
    [error, setError] = useState<'' | 'cameraUnavailable' | 'captureFailed' | 'photoUnreadable'>(''),
    [busy, setBusy] = useState(false),
    hydrated = useHydrated();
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
  function importPhoto(f: File | undefined) {
    if (!f) return;
    stop();
    setError('');
    setSource(URL.createObjectURL(f));
  }
  // A photo picked before the page finished loading would otherwise be lost.
  usePreHydrationFiles(photoInput, (files) => importPhoto(files[0]));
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
      setError('cameraUnavailable');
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
      setError('captureFailed');
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  return (
    <StudioPanel title={t.title}>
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
              alt={t.previewAlt}
              onLoad={() => setReady(true)}
              onError={() => setError('photoUnreadable')}
              className="mx-auto h-auto max-h-96 w-auto max-w-full"
              style={{ filter, clipPath: `inset(${crop.top}% ${crop.right}% ${crop.bottom}% ${crop.left}%)` }}
            />
          )}
          {!camera && !source && <p className="p-8 text-center">{t.idle}</p>}
        </div>
        <div className="space-y-3 text-label-md">
          <div className="flex flex-wrap gap-2">
            <button
              disabled={busy || !hydrated}
              className="rounded-lg bg-primary-container px-3 py-2 font-semibold text-on-primary hover:bg-primary disabled:opacity-50"
              onClick={() => void start()}
            >
              {t.start}
            </button>
            {camera && (
              <button
                className="rounded-lg bg-surface-container-high px-3 py-2 font-semibold text-on-surface hover:bg-surface-container-highest"
                onClick={stop}
              >
                {t.stop}
              </button>
            )}
          </div>
          <label className="flex cursor-pointer flex-col gap-1">
            <span className="font-semibold text-on-surface">{t.importPhoto}</span>
            <input
              aria-label={t.importLabel}
              className="text-body-sm text-on-surface-variant file:me-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-surface-container-high file:px-3 file:py-2 file:font-semibold file:text-on-surface hover:file:bg-surface-container-highest"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              capture="environment"
              ref={photoInput}
              onChange={(e) => {
                importPhoto(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </label>
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <label key={side} className="block text-on-surface">
              {fmtNodes(t.labelValue, {
                label: t[CROP_LABELS[side]],
                value: (
                  <span className="text-on-surface-variant tabular-nums">
                    {fmt(t.percent, { value: formatNumber(locale, crop[side]) })}
                  </span>
                ),
              })}
              <input
                aria-label={t[CROP_LABELS[side]]}
                type="range"
                min={0}
                max={40}
                value={crop[side]}
                className="block w-full"
                onChange={(e) => setCrop((c) => ({ ...c, [side]: Number(e.target.value) }))}
              />
            </label>
          ))}
          <label className="block text-on-surface">
            {fmtNodes(t.labelValue, {
              label: t.contrast,
              value: (
                <span className="text-on-surface-variant tabular-nums">
                  {fmt(t.times, {
                    value: formatNumber(locale, contrast, {
                      minimumFractionDigits: 1,
                      maximumFractionDigits: 1,
                    }),
                  })}
                </span>
              ),
            })}
            <input
              aria-label={t.contrastLabel}
              className="block w-full"
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={contrast}
              onChange={(e) => setContrast(Number(e.target.value))}
            />
          </label>
          <label className="flex items-center gap-2 text-on-surface">
            <input
              type="checkbox"
              className="h-4 w-4"
              checked={gray}
              onChange={(e) => setGray(e.target.checked)}
            />
            {t.grayscale}
          </label>
          <button
            disabled={!ready || busy}
            className="w-full rounded-lg bg-primary-container px-3 py-2.5 font-semibold text-on-primary hover:bg-primary disabled:opacity-40"
            onClick={() => void capture()}
          >
            {t.capture}
          </button>
          <p className="text-body-sm text-on-surface-variant">{t.note}</p>
        </div>
      </div>
      {error && <ErrorNotice message={t[error]} />}
    </StudioPanel>
  );
}
