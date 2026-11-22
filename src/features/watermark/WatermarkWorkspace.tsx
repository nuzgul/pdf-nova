'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ic_branding_watermark,
  ic_center_focus_strong,
  ic_close,
  ic_grid_4x4,
  ic_image,
  ic_menu_book,
  ic_north_east,
  ic_north_west,
  ic_south,
  ic_south_east,
  ic_south_west,
  ic_verified,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { FontLibrary } from '@/features/editor/FontLibrary';
import { CSS_FONT, fontCss } from '@/features/editor/font-library';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { Segmented, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { measureText, StampPreview } from '@/features/workspace/StampPreview';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/watermark';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { prepareImage, type PreparedImage } from '@/lib/files/images';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { IMAGE_WATERMARK_MARGIN } from '@/lib/pdf/geometry';
import type { EmbeddedFont, FontFamily } from '@/lib/pdf/editor-model';
import type { Position } from '@/lib/pdf/ops';
import { PageRangeError, parsePageSelection } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Layout = 'center' | 'tile' | Position;
type Scope = 'all' | 'first' | 'custom';
type Mode = 'text' | 'image';

/** The picture chosen as a watermark, ready to embed and preview. */
interface Logo extends PreparedImage {
  name: string;
  url: string;
  /** Natural size in pixels, from the preview image. */
  width: number;
  height: number;
}

const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/bmp,.png,.jpg,.jpeg,.webp,.gif,.bmp';

const PRESET_IDS = ['confidential', 'draft', 'doNotCopy', 'approved', 'sample'] as const;
const INKS: { id: 'indigo' | 'red' | 'graphite' | 'green'; rgb: [number, number, number]; css: string }[] = [
  { id: 'indigo', rgb: [0.31, 0.27, 0.9], css: '#4f46e5' },
  { id: 'red', rgb: [0.73, 0.1, 0.1], css: '#ba1a1a' },
  { id: 'graphite', rgb: [0.08, 0.11, 0.18], css: '#131b2e' },
  { id: 'green', rgb: [0, 0.43, 0.3], css: '#006e4c' },
];

/** Watermark PDF — Stitch "Watermark & Legal Stamp Studio" (04f668a2fd834f21872da2b092831c76). */
export default function WatermarkWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('watermark', en);
  const errors = useScopedMessages('errors');
  const percent = (value: number) => formatNumber(locale, value / 100, { style: 'percent' });
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [mode, setMode] = useState<Mode>('text');
  const [logo, setLogo] = useState<Logo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  /** Picture width as a percentage of the page width. */
  const [logoSize, setLogoSize] = useState(40);
  const [text, setText] = useState(t.presets.confidential);
  const [ink, setInk] = useState(0);
  const [font, setFont] = useState<EmbeddedFont | FontFamily>('Helvetica');
  const [opacity, setOpacity] = useState(22);
  const [size, setSize] = useState(44);
  const [angle, setAngle] = useState(45);
  const [layout, setLayout] = useState<Layout>('center');
  const [scope, setScope] = useState<Scope>('all');
  const [custom, setCustom] = useState('');
  const [page, setPage] = useState(0);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const problem = fileProblem(file);

  const scoped = useMemo(() => {
    if (!count) return { pages: [] as number[], error: null as PageRangeError | null };
    if (scope === 'all') return { pages: Array.from({ length: count }, (_, i) => i), error: null };
    if (scope === 'first') return { pages: [0], error: null };
    try {
      return { pages: parsePageSelection(custom, count), error: null };
    } catch (err) {
      if (!(err instanceof PageRangeError)) throw err;
      return { pages: [], error: err };
    }
  }, [scope, custom, count]);

  const label = (n: number) =>
    text.replaceAll('{n}', String(n)).replaceAll('{date}', new Date().toISOString().slice(0, 10));

  const markSessionSaved = useOperationSession(
    JSON.stringify({
      mode,
      logo: logo && [logo.name, logo.bytes.length],
      logoSize,
      text,
      font: typeof font === 'string' ? font : font.id,
      ink,
      opacity,
      size,
      angle,
      layout,
      scope,
      custom,
    }),
    // Image mode without a picture has nothing to apply, so it is not unsaved work.
    Boolean(file) && (mode === 'text' || logo !== null),
    () => apply(),
  );

  // Release the preview URL of a replaced or removed picture.
  useEffect(() => () => (logo ? URL.revokeObjectURL(logo.url) : undefined), [logo]);

  const pick = useRef(0);
  async function chooseLogo(picked: File | undefined) {
    if (!picked) return;
    const mine = ++pick.current;
    setLogoError(null);
    try {
      const prepared = await prepareImage(picked);
      const bitmap = await createImageBitmap(new Blob([prepared.bytes as BlobPart], { type: prepared.type }));
      // A newer pick started while this one was decoding: drop this result.
      if (mine !== pick.current) {
        bitmap.close();
        return;
      }
      // Create the URL only after a successful decode so a failure cannot leak it.
      const url = URL.createObjectURL(new Blob([prepared.bytes as BlobPart], { type: prepared.type }));
      const next: Logo = { ...prepared, name: picked.name, url, width: bitmap.width, height: bitmap.height };
      bitmap.close();
      setLogo(next);
      chooseMode('image');
    } catch {
      if (mine === pick.current) setLogoError(t.logo.error);
    }
  }

  async function apply() {
    if (!file) return;
    await task.run(async (step, signal) => {
      if (mode === 'text' && !text.trim()) throw new UserFacingError(t.steps.needsText);
      if (mode === 'image' && !logo) throw new UserFacingError(t.steps.needsImage);
      if (scoped.error) throw scoped.error;
      step(t.steps.reading);
      const bytes = await fileBytes(file.file);
      step(fmt(t.steps.stamping, { pages: plural(locale, t.steps.pages, scoped.pages.length) }));
      const out = await runPdfTask('watermark', bytes, {
        ...(mode === 'image' && logo
          ? {
              // The worker takes ownership of the bytes it is sent: hand over a copy.
              image: { bytes: logo.bytes.slice(), type: logo.type },
              imageScale: logoSize / 100,
            }
          : {
              text,
              // The worker takes ownership of the bytes it is sent: hand over a copy.
              font: typeof font === 'string' ? font : { ...font, bytes: font.bytes.slice() },
            }),
        fontSize: size,
        opacity: opacity / 100,
        angle,
        color: INKS[ink].rgb,
        position: layout,
        pages: scoped.pages,
      });
      const checksum = await sha256Hex(out);
      const f = { name: outputName(`${baseName(file.file.name)}_watermarked`, 'pdf'), blob: pdfBlob(out) };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum };
    });
  }

  function reset() {
    task.reset();
    clear();
    setPage(0);
  }

  /** HTML preview of the stamp, mirroring the geometry used by the pdf-lib op. */
  function overlay(scale: number, widthPt: number, heightPt: number) {
    if (!scoped.pages.includes(page)) return null;
    if (mode === 'image') return imageOverlay(scale, widthPt, heightPt);
    if (!text.trim()) return null;
    const stamp = label(page + 1);
    const w = measureText(stamp, size, true);
    const style = {
      fontFamily: typeof font === 'string' ? CSS_FONT[font] : fontCss(font),
      fontWeight: typeof font === 'string' ? 700 : undefined,
      fontSize: size * scale,
      lineHeight: 1,
      color: INKS[ink].css,
      opacity: opacity / 100,
      whiteSpace: 'nowrap' as const,
    };
    const at = (cx: number, cy: number, key: string) => (
      <span
        key={key}
        className="absolute"
        style={{
          ...style,
          left: cx * scale,
          top: (heightPt - cy) * scale,
          transform: `translate(-50%, -50%) rotate(${-angle}deg)`,
        }}
      >
        {stamp}
      </span>
    );
    if (layout === 'center') return at(widthPt / 2, heightPt / 2, 'c');
    if (layout === 'bottom-center') return at(widthPt / 2, 36 + size, 'b');
    const rad = (angle * Math.PI) / 180;
    const stepX = Math.max(w * Math.abs(Math.cos(rad)) + size * 2, size * 4);
    const stepY = Math.max(w * Math.abs(Math.sin(rad)) + size * 2.5, size * 3);
    const items = [];
    for (let row = 0, cy = stepY / 2; cy < heightPt + stepY / 2; row++, cy += stepY) {
      for (let cx = row % 2 ? stepX : stepX / 2; cx < widthPt + stepX / 2; cx += stepX)
        items.push(at(cx, cy, `${row}-${cx}`));
    }
    return items;
  }

  /** HTML preview of the picture mark; same geometry as addWatermark() for pictures. */
  function imageOverlay(scale: number, widthPt: number, heightPt: number) {
    if (!logo) return null;
    const w = widthPt * (logoSize / 100);
    const h = (w * logo.height) / logo.width;
    const rad = (angle * Math.PI) / 180;
    const bw = w * Math.abs(Math.cos(rad)) + h * Math.abs(Math.sin(rad));
    const bh = w * Math.abs(Math.sin(rad)) + h * Math.abs(Math.cos(rad));
    const at = (cx: number, cy: number, key: string) => (
      // eslint-disable-next-line @next/next/no-img-element -- a local blob: URL, not an optimisable asset
      <img
        key={key}
        src={logo.url}
        alt=""
        className="absolute max-w-none"
        style={{
          left: cx * scale,
          top: (heightPt - cy) * scale,
          width: w * scale,
          height: h * scale,
          opacity: opacity / 100,
          transform: `translate(-50%, -50%) rotate(${-angle}deg)`,
        }}
      />
    );
    if (layout === 'center') return at(widthPt / 2, heightPt / 2, 'c');
    if (layout !== 'tile') {
      const [vertical, horizontal] = layout.split('-');
      const m = IMAGE_WATERMARK_MARGIN;
      return at(
        horizontal === 'left' ? m + bw / 2 : horizontal === 'right' ? widthPt - m - bw / 2 : widthPt / 2,
        vertical === 'top' ? heightPt - m - bh / 2 : m + bh / 2,
        'p',
      );
    }
    const stepX = Math.max(bw * 1.5, 24);
    const stepY = Math.max(bh * 1.5, 24);
    const items = [];
    for (let row = 0, cy = stepY / 2; cy < heightPt + stepY / 2; row++, cy += stepY) {
      for (let cx = row % 2 ? stepX : stepX / 2; cx < widthPt + stepX / 2; cx += stepX)
        items.push(at(cx, cy, `${row}-${cx}`));
    }
    return items;
  }

  const layouts: { id: Layout; label: string; d: string }[] =
    mode === 'text'
      ? [
          { id: 'tile', label: t.layout.tile, d: ic_grid_4x4 },
          { id: 'center', label: t.layout.center, d: ic_center_focus_strong },
          { id: 'bottom-center', label: t.layout.footer, d: ic_south },
        ]
      : [
          { id: 'tile', label: t.layout.tile, d: ic_grid_4x4 },
          { id: 'center', label: t.layout.center, d: ic_center_focus_strong },
          { id: 'top-left', label: t.layout.topLeft, d: ic_north_west },
          { id: 'top-right', label: t.layout.topRight, d: ic_north_east },
          { id: 'bottom-left', label: t.layout.bottomLeft, d: ic_south_west },
          { id: 'bottom-right', label: t.layout.bottomRight, d: ic_south_east },
        ];
  /** Corner layouts exist only for pictures: fall back to the centre when switching back to text. */
  function chooseMode(next: Mode) {
    setMode(next);
    // The text default is a 45° diagonal; a picture usually looks best upright.
    if (next === 'image' && mode === 'text' && angle === 45) setAngle(0);
    if (next === 'text' && mode === 'image' && angle === 0) setAngle(45);
    if (next === 'text' && layout !== 'tile' && layout !== 'center' && layout !== 'bottom-center')
      setLayout('center');
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-3xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.mark.title} icon={ic_branding_watermark}>
            <Segmented<Mode>
              label={t.mark.type}
              value={mode}
              onChange={chooseMode}
              options={[
                { value: 'text', label: t.mark.text },
                { value: 'image', label: t.mark.image },
              ]}
            />
            {mode === 'text' ? (
              <>
                <TextSetting label={t.text.label} value={text} onChange={setText} hint={t.text.hint} />
                <FontLibrary
                  bold={false}
                  italic={false}
                  value={typeof font === 'string' ? undefined : font}
                  onChange={setFont}
                  standard={{ selected: typeof font === 'string' ? font : undefined, onPick: setFont }}
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_IDS.map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setText(t.presets[id])}
                      className="rounded-lg bg-surface-container-low px-2 py-1 text-label-sm text-on-surface hover:bg-surface-container-high"
                    >
                      {t.presets[id]}
                    </button>
                  ))}
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-label-md font-medium text-on-surface">{t.text.ink}</span>
                  <div role="radiogroup" aria-label={t.text.ink} className="flex gap-2">
                    {INKS.map((c, i) => (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={ink === i}
                        aria-label={t.text[c.id]}
                        onClick={() => setInk(i)}
                        className={cn(
                          'h-8 w-8 rounded-full ring-offset-2',
                          ink === i && 'ring-2 ring-primary-container',
                        )}
                        style={{ background: c.css }}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <span className="text-label-md font-medium text-on-surface">{t.logo.label}</span>
                {logo ? (
                  <div className="flex items-center gap-2 rounded-xl bg-surface-container-low p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: URL */}
                    <img
                      src={logo.url}
                      alt={t.logo.alt}
                      className="h-12 w-12 shrink-0 rounded bg-white object-contain"
                    />
                    <span className="min-w-0 flex-1 truncate text-body-sm text-on-surface" title={logo.name}>
                      {logo.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLogo(null)}
                      aria-label={t.logo.remove}
                      className="rounded p-1 text-on-surface-variant hover:text-error"
                    >
                      <SvgIcon d={ic_close} size={18} />
                    </button>
                  </div>
                ) : null}
                <label className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-primary hover:bg-surface-container-high has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container">
                  <SvgIcon d={ic_image} size={18} />
                  {logo ? t.logo.chooseAnother : t.logo.choose}
                  <input
                    type="file"
                    accept={IMAGE_ACCEPT}
                    aria-label={t.logo.file}
                    className="sr-only"
                    onChange={(e) => {
                      void chooseLogo(e.target.files?.[0]);
                      e.target.value = '';
                    }}
                  />
                </label>
                {logoError && <ErrorNotice message={logoError} onDismiss={() => setLogoError(null)} />}
                <p className="text-body-sm text-on-surface-variant">{t.logo.note}</p>
              </div>
            )}
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                {t.settings.transparency}{' '}
                <span className="font-semibold text-primary">{percent(opacity)}</span>
              </span>
              <input
                type="range"
                min={5}
                max={100}
                value={opacity}
                onChange={(e) => setOpacity(Number(e.target.value))}
                className="accent-primary"
              />
            </label>
            {mode === 'text' ? (
              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-label-md text-on-surface">
                  {t.settings.size}{' '}
                  <span className="font-semibold text-primary">
                    {fmt(t.settings.points, { value: size })}
                  </span>
                </span>
                <input
                  type="range"
                  min={10}
                  max={120}
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="accent-primary"
                />
              </label>
            ) : (
              <label className="flex flex-col gap-1">
                <span className="flex justify-between text-label-md text-on-surface">
                  {t.settings.size}{' '}
                  <span className="font-semibold text-primary">
                    {fmt(t.settings.ofPageWidth, { percent: percent(logoSize) })}
                  </span>
                </span>
                <input
                  type="range"
                  aria-label={t.settings.imageSize}
                  min={5}
                  max={100}
                  value={logoSize}
                  onChange={(e) => setLogoSize(Number(e.target.value))}
                  className="accent-primary"
                />
              </label>
            )}
            <div className="flex flex-col gap-1.5">
              <span className="flex justify-between text-label-md text-on-surface">
                {t.settings.angle} <span className="font-semibold text-primary">{angle}°</span>
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: t.settings.horizontal, value: 0 },
                  { label: t.settings.diagonal, value: 45 },
                  { label: t.settings.subtle, value: 30 },
                ].map((a) => (
                  <button
                    key={a.label}
                    type="button"
                    aria-pressed={angle === a.value}
                    onClick={() => setAngle(a.value)}
                    className={cn(
                      'rounded-lg px-2.5 py-1 text-label-sm',
                      angle === a.value
                        ? 'bg-primary-fixed font-semibold text-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                    )}
                  >
                    {fmt(t.settings.anglePreset, { label: a.label, angle: a.value })}
                  </button>
                ))}
              </div>
              <input
                type="range"
                aria-label={t.settings.angle}
                min={0}
                max={90}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="accent-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <SectionLabel>{t.layout.title}</SectionLabel>
              <div role="radiogroup" aria-label={t.layout.title} className="grid grid-cols-3 gap-2">
                {layouts.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    role="radio"
                    aria-checked={layout === l.id}
                    onClick={() => setLayout(l.id)}
                    className={cn(
                      'flex flex-col items-center gap-1 rounded-xl py-2 text-label-sm',
                      layout === l.id
                        ? 'bg-primary-fixed/60 font-semibold text-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container',
                    )}
                  >
                    <SvgIcon d={l.d} size={20} />
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-6">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={t.empty.choose}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : count > 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <StampPreview file={file.file} pageCount={count} page={page} onPageChange={setPage}>
                {({ scale, widthPt, heightPt }) => overlay(scale, widthPt, heightPt)}
              </StampPreview>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={t.scope.title}
            icon={ic_menu_book}
            badge={
              <span className="text-label-sm font-semibold text-primary">
                {scoped.pages.length} / {count}
              </span>
            }
          >
            <div role="radiogroup" aria-label={t.scope.label} className="flex flex-col gap-1.5">
              {(
                [
                  {
                    id: 'all',
                    title: count ? fmt(t.scope.allWithCount, { count }) : t.scope.all,
                    body: t.scope.allBody,
                  },
                  { id: 'first', title: t.scope.first, body: t.scope.firstBody },
                  { id: 'custom', title: t.scope.custom, body: t.scope.customBody },
                ] as const
              ).map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-2 rounded-xl px-3 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    scope === o.id ? 'bg-primary-fixed/40' : 'bg-surface-container-low',
                  )}
                >
                  <input
                    type="radio"
                    name="scope"
                    checked={scope === o.id}
                    onChange={() => setScope(o.id)}
                    className="mt-1 accent-primary"
                  />
                  <span className="flex flex-col">
                    <span className="text-label-md font-semibold text-on-surface">{o.title}</span>
                    <span className="text-body-sm text-on-surface-variant">{o.body}</span>
                  </span>
                </label>
              ))}
              {scope === 'custom' && (
                <TextSetting
                  label={t.scope.pages}
                  value={custom}
                  onChange={setCustom}
                  placeholder={t.scope.pagesPlaceholder}
                  error={scoped.error ? errorText(scoped.error, errors, locale) : null}
                />
              )}
            </div>
          </StudioPanel>
          <StudioPanel title={t.export.title} icon={ic_verified}>
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              {t.export.note}
              {mode === 'image' && ` ${t.export.noteImage}`}
            </p>
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={apply}
                disabled={!count || !scoped.pages.length || task.running || (mode === 'image' && !logo)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-primary disabled:opacity-50"
              >
                <SvgIcon d={ic_branding_watermark} size={20} />
                {t.export.run}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
