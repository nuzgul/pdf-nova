'use client';

import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { ic_close, ic_delete, ic_draw, ic_image, ic_keyboard } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { prepareImage } from '@/lib/files/images';
import { signatureVault as savedStore } from '@/lib/files/signature-vault';
import { cn } from '@/lib/utils/cn';
import { withBasePath } from '@/config/base-path';

export interface SignatureImage {
  bytes: Uint8Array;
  mime: 'image/png' | 'image/jpeg';
  /** Pixel size, for the initial aspect ratio. */
  width: number;
  height: number;
}

type Tab = 'draw' | 'type' | 'upload';

const FONTS = [
  {
    id: 'dancing',
    label: 'styleFlowing',
    family: 'PdfNowSigDancing',
    url: '/fonts/signature/dancing-script.woff2',
  },
  { id: 'vibes', label: 'styleElegant', family: 'PdfNowSigVibes', url: '/fonts/signature/great-vibes.woff2' },
  {
    id: 'caveat',
    label: 'styleHandwritten',
    family: 'PdfNowSigCaveat',
    url: '/fonts/signature/caveat.woff2',
  },
] as const;

const INKS = ['#111827', '#1d4ed8', '#1e3a8a'];

async function loadFont(family: string, url: string): Promise<void> {
  if ([...document.fonts].some((f) => f.family === family && f.status === 'loaded')) return;
  const face = new FontFace(family, `url(${withBasePath(url)})`);
  await face.load();
  document.fonts.add(face);
}

/** Crop a canvas to its non-transparent pixels (with a small margin) and encode PNG. */
async function trimToPng(canvas: HTMLCanvasElement): Promise<SignatureImage | null> {
  const ctx = canvas.getContext('2d')!;
  const { width, height } = canvas;
  const data = ctx.getImageData(0, 0, width, height).data;
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (data[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  const pad = 6;
  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(width - 1, maxX + pad);
  maxY = Math.min(height - 1, maxY + pad);
  const out = document.createElement('canvas');
  out.width = maxX - minX + 1;
  out.height = maxY - minY + 1;
  out.getContext('2d')!.drawImage(canvas, minX, minY, out.width, out.height, 0, 0, out.width, out.height);
  const blob = await new Promise<Blob | null>((r) => out.toBlob(r, 'image/png'));
  if (!blob) return null;
  return {
    bytes: new Uint8Array(await blob.arrayBuffer()),
    mime: 'image/png',
    width: out.width,
    height: out.height,
  };
}

function dataUrlToImage(url: string): Promise<SignatureImage> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const bin = atob(url.split(',')[1]);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      resolve({ bytes, mime: 'image/png', width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = reject;
    img.src = url;
  });
}

function toDataUrl(sig: SignatureImage): string {
  let bin = '';
  sig.bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return `data:image/png;base64,${btoa(bin)}`;
}

/**
 * Create a signature by drawing, typing or uploading. The drawing pad stops
 * touch scrolling while signing (touch-action: none + pointer capture).
 */
export function SignatureDialog({
  open,
  onClose,
  onPick,
  title: customTitle,
}: {
  open: boolean;
  onClose: () => void;
  onPick: (sig: SignatureImage) => void;
  /** Dialog heading (default: "Add your signature"). */
  title?: string;
}) {
  const t = useWorkspaceMessages('editor', en).signature;
  const title = customTitle ?? t.title;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const padRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<{ x: number; y: number } | null>(null);
  const [tab, setTab] = useState<Tab>('draw');
  const [ink, setInk] = useState<string>(INKS[0]);
  const [hasInk, setHasInk] = useState(false);
  const [typed, setTyped] = useState('');
  const [font, setFont] = useState<(typeof FONTS)[number]['id']>('dancing');
  const [upload, setUpload] = useState<SignatureImage | null>(null);
  const [removeBg, setRemoveBg] = useState(true);
  const [save, setSave] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const nameId = useId();

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setSaved(savedStore.get());
      setError(null);
    } else if (!open && d.open) d.close();
  }, [open]);

  useEffect(() => {
    if (tab !== 'type' || !open) return;
    for (const f of FONTS) void loadFont(f.family, f.url).catch(() => undefined);
  }, [tab, open]);

  // Size the drawing pad for crisp strokes on HiDPI screens.
  useEffect(() => {
    if (!open || tab !== 'draw') return;
    const c = padRef.current;
    if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const rect = c.getBoundingClientRect();
    c.width = Math.round(rect.width * dpr);
    c.height = Math.round(rect.height * dpr);
    const ctx = c.getContext('2d')!;
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setHasInk(false);
  }, [open, tab]);

  const padPoint = (e: ReactPointerEvent) => {
    const r = padRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  function padDown(e: ReactPointerEvent<HTMLCanvasElement>) {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = padPoint(e);
    const ctx = padRef.current!.getContext('2d')!;
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(drawing.current.x, drawing.current.y, 1.2, 0, Math.PI * 2);
    ctx.fill();
    setHasInk(true);
  }

  function padMove(e: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current) return;
    e.preventDefault();
    const ctx = padRef.current!.getContext('2d')!;
    const events =
      'getCoalescedEvents' in e.nativeEvent ? e.nativeEvent.getCoalescedEvents() : [e.nativeEvent];
    for (const ev of events.length ? events : [e.nativeEvent]) {
      const r = padRef.current!.getBoundingClientRect();
      const p = { x: ev.clientX - r.left, y: ev.clientY - r.top };
      // Pressure-aware width where supported (pens), steady otherwise.
      ctx.lineWidth = 1.6 + (ev.pressure && ev.pointerType === 'pen' ? ev.pressure * 2.4 : 1.2);
      ctx.beginPath();
      ctx.moveTo(drawing.current.x, drawing.current.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      drawing.current = p;
    }
  }

  function clearPad() {
    const c = padRef.current;
    if (!c) return;
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  }

  async function fromTyped(): Promise<SignatureImage | null> {
    const f = FONTS.find((x) => x.id === font)!;
    await loadFont(f.family, f.url);
    const c = document.createElement('canvas');
    const size = 96;
    const ctx = c.getContext('2d')!;
    ctx.font = `${size}px ${f.family}`;
    const width = Math.ceil(ctx.measureText(typed).width) + 40;
    c.width = width;
    c.height = Math.round(size * 1.6);
    ctx.font = `${size}px ${f.family}`;
    ctx.fillStyle = ink;
    ctx.textBaseline = 'middle';
    ctx.fillText(typed, 20, c.height / 2);
    return trimToPng(c);
  }

  async function onUpload(fileList: FileList | null) {
    const file = fileList?.[0];
    if (!file) return;
    setError(null);
    try {
      const prepared = await prepareImage(file);
      const bmp = await createImageBitmap(new Blob([prepared.bytes as BlobPart], { type: prepared.type }));
      const c = document.createElement('canvas');
      const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
      c.width = Math.round(bmp.width * scale);
      c.height = Math.round(bmp.height * scale);
      const ctx = c.getContext('2d')!;
      ctx.drawImage(bmp, 0, 0, c.width, c.height);
      bmp.close();
      if (removeBg) {
        // Make the paper transparent: near-white pixels → alpha 0, soft edge for anti-aliasing.
        const img = ctx.getImageData(0, 0, c.width, c.height);
        const d = img.data;
        for (let i = 0; i < d.length; i += 4) {
          const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
          if (lum > 225) d[i + 3] = 0;
          else if (lum > 185) d[i + 3] = Math.round(((225 - lum) / 40) * d[i + 3]);
        }
        ctx.putImageData(img, 0, 0);
      }
      const trimmed = await trimToPng(c);
      if (!trimmed) throw new Error('empty');
      setUpload(trimmed);
    } catch {
      setError(t.imageUnusable);
    }
  }

  async function confirm() {
    setError(null);
    let sig: SignatureImage | null = null;
    if (tab === 'draw') sig = hasInk && padRef.current ? await trimToPng(padRef.current) : null;
    else if (tab === 'type') sig = typed.trim() ? await fromTyped() : null;
    else sig = upload;
    if (!sig) {
      setError(tab === 'draw' ? t.drawFirst : tab === 'type' ? t.typeFirst : t.chooseFirst);
      return;
    }
    if (save) {
      const url = toDataUrl(sig);
      const next = [url, ...savedStore.get().filter((s) => s !== url)].slice(0, 5);
      savedStore.set(next);
    }
    onPick(sig);
    onClose();
  }

  async function pickSaved(url: string) {
    onPick(await dataUrlToImage(url));
    onClose();
  }

  function forget(url: string) {
    const next = savedStore.get().filter((s) => s !== url);
    savedStore.set(next);
    setSaved(next);
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'draw', label: t.draw, icon: ic_draw },
    { id: 'type', label: t.type, icon: ic_keyboard },
    { id: 'upload', label: t.upload, icon: ic_image },
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label={title}
      className="motion-pop m-auto w-[min(640px,calc(100vw-24px))] rounded-2xl bg-surface-container-lowest p-0 shadow-2xl backdrop:bg-inverse-surface/50"
    >
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-headline-sm text-on-surface">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={20} />
          </button>
        </div>

        {saved.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-section-header tracking-wider text-on-surface-variant uppercase">
              {t.vault}
            </span>
            <ul className="flex flex-wrap gap-2">
              {saved.map((url, i) => (
                <li key={url} className="group relative">
                  <button
                    type="button"
                    onClick={() => void pickSaved(url)}
                    aria-label={fmt(t.useSaved, { number: i + 1 })}
                    className="flex h-16 w-40 items-center justify-center rounded-lg bg-surface-container-low p-2 ring-1 ring-surface-container-high hover:ring-primary-container"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                    <img src={url} alt="" className="max-h-full max-w-full object-contain" />
                  </button>
                  <button
                    type="button"
                    onClick={() => forget(url)}
                    aria-label={fmt(t.deleteSaved, { number: i + 1 })}
                    className="absolute -end-2 -top-2 rounded-full bg-surface-container-lowest p-0.5 text-error shadow"
                  >
                    <SvgIcon d={ic_delete} size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div
          role="tablist"
          aria-label={t.method}
          className="flex gap-1 rounded-xl bg-surface-container-low p-1"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-label-md font-semibold',
                tab === item.id
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant',
              )}
            >
              <SvgIcon d={item.icon} size={18} /> {item.label}
            </button>
          ))}
        </div>

        {tab !== 'upload' && (
          <div className="flex items-center gap-2" role="radiogroup" aria-label={t.inkGroup}>
            <span className="text-label-md text-on-surface-variant">{t.ink}</span>
            {INKS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={ink === c}
                aria-label={c === '#111827' ? t.inkBlack : c === '#1d4ed8' ? t.inkBlue : t.inkNavy}
                onClick={() => setInk(c)}
                className={cn(
                  'h-6 w-6 rounded-full ring-offset-2',
                  ink === c && 'ring-2 ring-primary-container',
                )}
                style={{ background: c }}
              />
            ))}
          </div>
        )}

        {tab === 'draw' && (
          <div className="flex flex-col gap-2">
            <canvas
              ref={padRef}
              aria-label={t.pad}
              onPointerDown={padDown}
              onPointerMove={padMove}
              onPointerUp={() => (drawing.current = null)}
              onPointerCancel={() => (drawing.current = null)}
              className="h-48 w-full cursor-crosshair rounded-xl bg-surface-container-low ring-1 ring-surface-container-high"
              style={{ touchAction: 'none' }}
            />
            <div className="flex items-center justify-between text-body-sm text-on-surface-variant">
              <span>{t.padHint}</span>
              <button type="button" onClick={clearPad} className="font-semibold text-primary hover:underline">
                {t.clear}
              </button>
            </div>
          </div>
        )}

        {tab === 'type' && (
          <div className="flex flex-col gap-3">
            <label htmlFor={nameId} className="text-label-md font-medium text-on-surface">
              {t.yourName}
            </label>
            <input
              id={nameId}
              value={typed}
              maxLength={60}
              onChange={(e) => setTyped(e.target.value)}
              className="h-11 rounded-lg bg-surface-container-low px-3 text-body-lg outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              placeholder={t.namePlaceholder}
            />
            <div role="radiogroup" aria-label={t.style} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {FONTS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="radio"
                  aria-checked={font === f.id}
                  onClick={() => setFont(f.id)}
                  className={cn(
                    'flex h-16 items-center justify-center overflow-hidden rounded-xl bg-surface-container-low px-2 text-[1.75rem] ring-1',
                    font === f.id ? 'ring-2 ring-primary-container' : 'ring-surface-container-high',
                  )}
                  style={{ fontFamily: f.family, color: ink }}
                >
                  <span className="truncate">{typed || t[f.label]}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {tab === 'upload' && (
          <div className="flex flex-col gap-3">
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl bg-surface-container-low p-6 text-center ring-1 ring-surface-container-high has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container">
              {upload ? (
                // eslint-disable-next-line @next/next/no-img-element -- local preview
                <img src={toDataUrl(upload)} alt={t.uploaded} className="max-h-28 object-contain" />
              ) : (
                <span className="text-body-md text-on-surface-variant">{t.choosePhoto}</span>
              )}
              <span className="text-label-md font-semibold text-primary">
                {upload ? t.chooseAnother : t.chooseImage}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={(e) => void onUpload(e.currentTarget.files)}
              />
            </label>
            <label className="flex items-center gap-2 text-body-md text-on-surface">
              <input
                type="checkbox"
                checked={removeBg}
                onChange={(e) => setRemoveBg(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              {t.removeBackground}
            </label>
          </div>
        )}

        <label className="flex items-center gap-2 text-body-md text-on-surface">
          <input
            type="checkbox"
            checked={save}
            onChange={(e) => setSave(e.target.checked)}
            className="h-4 w-4 accent-primary"
          />
          {t.save}
        </label>
        {error && <p className="text-body-sm text-error">{error}</p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2.5 text-label-md font-semibold text-on-surface-variant hover:bg-surface-container-high"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => void confirm()}
            className="rounded-xl bg-primary px-5 py-2.5 text-label-md font-semibold text-on-primary shadow-sm hover:bg-on-primary-fixed-variant"
          >
            {t.use}
          </button>
        </div>
      </div>
    </dialog>
  );
}
