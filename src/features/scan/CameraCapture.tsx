'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ic_photo_camera, ic_stop } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { buttonClasses } from '@/components/ui/Button';
import { ErrorNotice } from '@/features/workspace/Feedback';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import type scanEn from '@/i18n/messages/en/workspaces/scan';

type Strings = typeof scanEn;

/** `ImageCapture` is not in the TypeScript DOM library. */
interface ImageCaptureLike {
  takePhoto(): Promise<Blob>;
}
type ImageCaptureCtor = new (track: MediaStreamTrack) => ImageCaptureLike;

const subscribeCoarse = (notify: () => void) => {
  const query = window.matchMedia('(pointer: coarse)');
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};

/** A touch screen (phones, tablets): the phone's own camera app is offered too. */
export function useCoarsePointer(): boolean {
  return useSyncExternalStore(
    subscribeCoarse,
    () => window.matchMedia('(pointer: coarse)').matches,
    () => false,
  );
}

/** Opens the phone's own camera app (sharpest pages); the photo goes through the same intake as an upload. */
export function TakePhotoButton({
  t,
  onFiles,
  className,
}: {
  t: Strings;
  onFiles: (files: File[]) => void;
  className?: string;
}) {
  return (
    <label
      className={buttonClasses({
        variant: 'tonal',
        className: `cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-container ${className ?? ''}`,
      })}
    >
      <SvgIcon d={ic_photo_camera} size={20} />
      {t.camera.takePhoto}
      <input
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => {
          onFiles(Array.from(e.currentTarget.files ?? []));
          e.currentTarget.value = '';
        }}
      />
    </label>
  );
}

type CameraError = 'denied' | 'unavailable' | 'captureFailed';

/**
 * Live camera that stays open for several pages. Every captured page goes to `onCapture` (the same intake as
 * an upload). The stream is stopped on "Stop camera" and on unmount.
 */
export function CameraCapture({
  t,
  locale,
  onCapture,
  onStop,
}: {
  t: Strings;
  locale: string;
  onCapture: (files: File[]) => void;
  onStop: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [live, setLive] = useState(false);
  const [error, setError] = useState<CameraError | null>(null);
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let media: MediaStream | null = null;
    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'NotFoundError');
        media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } },
          audio: false,
        });
        if (cancelled) return media.getTracks().forEach((track) => track.stop());
        setStream(media);
      } catch (e) {
        if (!cancelled) setError(e instanceof DOMException && e.name === 'NotAllowedError' ? 'denied' : 'unavailable');
      }
    })();
    return () => {
      cancelled = true;
      media?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    const el = video.current;
    if (el && stream) {
      el.srcObject = stream;
      void el.play().catch(() => undefined);
    }
  }, [stream]);

  const capture = useCallback(async () => {
    const el = video.current;
    const track = stream?.getVideoTracks()[0];
    if (!el || !track || busy) return;
    setBusy(true);
    setError(null);
    try {
      let blob: Blob | null = null;
      const ImageCapture = (window as unknown as { ImageCapture?: ImageCaptureCtor }).ImageCapture;
      if (ImageCapture) blob = await new ImageCapture(track).takePhoto().catch(() => null);
      if (!blob) {
        const canvas = document.createElement('canvas');
        canvas.width = el.videoWidth;
        canvas.height = el.videoHeight;
        canvas.getContext('2d')?.drawImage(el, 0, 0);
        blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.92));
        canvas.width = canvas.height = 0;
      }
      if (!blob) throw new Error();
      onCapture([new File([blob], `scan-${Date.now()}.jpg`, { type: blob.type || 'image/jpeg' })]);
      setCount((n) => n + 1);
    } catch {
      setError('captureFailed');
    } finally {
      setBusy(false);
    }
  }, [stream, busy, onCapture]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-xl bg-obsidian">
        <video
          ref={video}
          muted
          playsInline
          aria-label={t.camera.viewLabel}
          onLoadedData={() => setLive(true)}
          className="mx-auto max-h-[65dvh] w-full bg-black object-contain"
        />
        {!live && !error && (
          <p className="absolute inset-0 flex items-center justify-center text-label-md text-white" role="status">
            {t.camera.starting}
          </p>
        )}
      </div>
      {error && <ErrorNotice message={t.camera[error]} onDismiss={() => setError(null)} />}
      <p className="text-body-sm text-on-surface-variant">{t.camera.tip}</p>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={!live || busy}
          onClick={() => void capture()}
          className={buttonClasses({ size: 'lg', className: 'flex-1 sm:flex-none disabled:opacity-50' })}
        >
          <SvgIcon d={ic_photo_camera} size={20} />
          {t.camera.capture}
        </button>
        <button type="button" onClick={onStop} className={buttonClasses({ variant: 'neutral', size: 'lg' })}>
          <SvgIcon d={ic_stop} size={20} />
          {t.camera.stop}
        </button>
        {count > 0 && (
          <span className="text-label-md text-on-surface-variant" role="status">
            {plural(locale, t.camera.captured, count)}
          </span>
        )}
      </div>
    </div>
  );
}

export { fmt as _fmt };
