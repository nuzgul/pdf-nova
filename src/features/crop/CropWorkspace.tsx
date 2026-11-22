'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  ic_auto_fix_high,
  ic_crop,
  ic_link,
  ic_link_off,
  ic_restart_alt,
  ic_select_all,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { Segmented, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StampPreview, type PreviewGeometry } from '@/features/workspace/StampPreview';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/crop';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { MM_TO_PT } from '@/lib/pdf/geometry';
import { type PageRangeError, parsePageSelection } from '@/lib/pdf/ranges';
import { openPdf } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Unit = 'mm' | 'in' | 'pt';
type Scope = 'current' | 'all' | 'odd' | 'even' | 'custom';
type Side = 'top' | 'right' | 'bottom' | 'left';
type Margins = Record<Side, number>;

const PER_UNIT: Record<Unit, number> = { mm: MM_TO_PT, in: 72, pt: 1 };
const ZERO: Margins = { top: 0, right: 0, bottom: 0, left: 0 };

/** Find the bounding box of non-white content on a rendered page, as margins in points. */
async function detectContent(file: Blob, pageIndex: number): Promise<Margins | null> {
  const r = await openPdf(file);
  if (!r.ok) return null;
  const page = await r.doc.getPage(pageIndex + 1);
  const vp = page.getViewport({ scale: 1 });
  const scale = Math.min(2, 600 / vp.width);
  const view = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(view.width);
  canvas.height = Math.ceil(view.height);
  await page.render({ canvas, viewport: view }).promise;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width,
    minY = height,
    maxX = -1,
    maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  canvas.width = canvas.height = 0;
  if (maxX < 0) return null;
  const pad = 6; // points of breathing room
  const toPt = (px: number) => px / scale;
  return {
    left: Math.max(0, toPt(minX) - pad),
    top: Math.max(0, toPt(minY) - pad),
    right: Math.max(0, vp.width - toPt(maxX + 1) - pad),
    bottom: Math.max(0, vp.height - toPt(maxY + 1) - pad),
  };
}

/** Crop PDF — Stitch "Precision Crop & Margin Studio" (5e6e591ade674669a547de34f7e5bb51). */
export default function CropWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('crop', en);
  const errors = useScopedMessages('errors');
  const pl = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [unit, setUnit] = useState<Unit>('mm');
  const [margins, setMargins] = useState<Margins>(ZERO);
  const [linked, setLinked] = useState(false);
  const [page, setPage] = useState(0);
  const [scope, setScope] = useState<Scope>('all');
  const [custom, setCustom] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const drag = useRef<{
    side: Side | 'move';
    x: number;
    y: number;
    start: Margins;
    geo: PreviewGeometry;
  } | null>(null);
  const problem = fileProblem(file, m.workspace.sourceFile);

  const scoped = useMemo(() => {
    const all = Array.from({ length: count }, (_, i) => i);
    try {
      switch (scope) {
        case 'current':
          return { pages: [page], error: null };
        case 'odd':
          return { pages: all.filter((i) => i % 2 === 0), error: null };
        case 'even':
          return { pages: all.filter((i) => i % 2 === 1), error: null };
        case 'custom':
          return { pages: parsePageSelection(custom, count), error: null };
        default:
          return { pages: all, error: null };
      }
    } catch (err) {
      return { pages: [] as number[], error: err as PageRangeError };
    }
  }, [scope, page, custom, count]);

  const setSide = (side: Side, pt: number) =>
    setMargins((m) =>
      linked
        ? { top: Math.max(0, pt), right: Math.max(0, pt), bottom: Math.max(0, pt), left: Math.max(0, pt) }
        : { ...m, [side]: Math.max(0, pt) },
    );

  function startDrag(side: Side | 'move', geo: PreviewGeometry) {
    return (e: ReactPointerEvent<HTMLElement>) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { side, x: e.clientX, y: e.clientY, start: margins, geo };
    };
  }

  function onDrag(e: ReactPointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = (e.clientX - d.x) / d.geo.scale;
    const dy = (e.clientY - d.y) / d.geo.scale;
    const { start: s, geo } = d;
    const clampX = (v: number, other: number) => Math.min(Math.max(0, v), geo.widthPt - other - 36);
    const clampY = (v: number, other: number) => Math.min(Math.max(0, v), geo.heightPt - other - 36);
    if (d.side === 'move') {
      const nx = Math.min(Math.max(-s.left, dx), s.right);
      const ny = Math.min(Math.max(-s.top, dy), s.bottom);
      setMargins({ left: s.left + nx, right: s.right - nx, top: s.top + ny, bottom: s.bottom - ny });
    } else if (d.side === 'left') setMargins({ ...s, left: clampX(s.left + dx, s.right) });
    else if (d.side === 'right') setMargins({ ...s, right: clampX(s.right - dx, s.left) });
    else if (d.side === 'top') setMargins({ ...s, top: clampY(s.top + dy, s.bottom) });
    else setMargins({ ...s, bottom: clampY(s.bottom - dy, s.top) });
  }

  async function autoDetect() {
    if (!file) return;
    setDetecting(true);
    setNotice(null);
    // Union of the content on every page the crop applies to, so no page loses content
    // (detecting only the previewed page cut pictures off the other pages).
    // ponytail: renders each page in scope; sample pages if very long documents get slow.
    let found: Margins | null = null;
    for (const i of scoped.pages.length ? scoped.pages : [page]) {
      const m = await detectContent(file.file, i).catch(() => null);
      if (!m) continue;
      found = found
        ? {
            top: Math.min(found.top, m.top),
            right: Math.min(found.right, m.right),
            bottom: Math.min(found.bottom, m.bottom),
            left: Math.min(found.left, m.left),
          }
        : m;
    }
    setDetecting(false);
    if (found) {
      setLinked(false);
      setMargins(found);
    } else setNotice(t.margins.nothingFound);
  }

  const markSessionSaved = useOperationSession(
    JSON.stringify({ margins, scope, custom }),
    Boolean(file),
    () => apply(),
  );

  async function apply() {
    if (!file) return;
    await task.run(async (step, signal) => {
      if (scoped.error) throw scoped.error;
      if (!scoped.pages.length) throw new UserFacingError(t.steps.noPages);
      if (!margins.top && !margins.right && !margins.bottom && !margins.left) {
        throw new UserFacingError(t.steps.noMargin);
      }
      step(t.steps.reading);
      const bytes = await fileBytes(file.file);
      step(pl(t.steps.cropping, scoped.pages.length));
      const out = await runPdfTask('crop', bytes, { margins, pages: scoped.pages });
      const checksum = await sha256Hex(out);
      const f = {
        name: outputName(`${baseName(file.file.name)}_${t.steps.suffixCropped}`, 'pdf'),
        blob: pdfBlob(out),
      };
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
    setMargins(ZERO);
    setPage(0);
  }

  /** Value of a margin field: number inputs need a "." decimal separator. */
  const show = (pt: number) => (pt / PER_UNIT[unit]).toFixed(unit === 'pt' ? 0 : 1);
  /** Size shown on the crop box, in the page language. */
  const showLocal = (pt: number) => {
    const digits = unit === 'pt' ? 0 : 1;
    return formatNumber(locale, pt / PER_UNIT[unit], {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: false,
    });
  };
  const unitName = { mm: t.margins.unitMm, in: t.margins.unitIn, pt: t.margins.unitPt }[unit];
  const sideLabel = {
    top: t.margins.top,
    bottom: t.margins.bottom,
    left: t.margins.left,
    right: t.margins.right,
  };
  const appliesToPreview = scoped.pages.includes(page);

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-3xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.margins.title} icon={ic_crop}>
            <Segmented<Unit>
              label={t.margins.unitLabel}
              value={unit}
              onChange={setUnit}
              options={[
                { value: 'mm', label: t.margins.unitMm },
                { value: 'in', label: t.margins.unitIn },
                { value: 'pt', label: t.margins.unitPt },
              ]}
            />
            <div className="flex flex-col gap-2">
              <SectionLabel>{t.margins.presets}</SectionLabel>
              <button
                type="button"
                onClick={autoDetect}
                disabled={!count || detecting}
                className="flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2 text-start text-label-md font-semibold text-on-surface hover:bg-surface-container disabled:opacity-50"
              >
                <span className="flex items-center gap-2">
                  <SvgIcon d={ic_auto_fix_high} size={18} className="text-primary" />
                  {detecting ? t.margins.detecting : t.margins.autoDetect}
                </span>
              </button>
              {[5, 10, 20].map((mm) => (
                <button
                  key={mm}
                  type="button"
                  onClick={() =>
                    setMargins({
                      top: mm * MM_TO_PT,
                      right: mm * MM_TO_PT,
                      bottom: mm * MM_TO_PT,
                      left: mm * MM_TO_PT,
                    })
                  }
                  className="rounded-xl bg-surface-container-low px-3 py-2 text-start text-label-md text-on-surface hover:bg-surface-container"
                >
                  {fmt(t.margins.trim, { mm })}
                </button>
              ))}
              {notice && <p className="text-body-sm text-amber-800">{notice}</p>}
            </div>
            <div className="flex items-center justify-between pt-1">
              <SectionLabel>{t.margins.heading}</SectionLabel>
              <button
                type="button"
                aria-pressed={linked}
                onClick={() => setLinked((l) => !l)}
                className="flex items-center gap-1 text-label-sm font-semibold text-primary"
              >
                <SvgIcon d={linked ? ic_link : ic_link_off} size={16} />
                {linked ? t.margins.linked : t.margins.independent}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['top', 'bottom', 'left', 'right'] as Side[]).map((side) => (
                <TextSetting
                  key={side}
                  type="number"
                  label={sideLabel[side]}
                  value={show(margins[side])}
                  suffix={unitName}
                  min={0}
                  step={unit === 'pt' ? 1 : 0.5}
                  onChange={(v) => setSide(side, Number(v) * PER_UNIT[unit] || 0)}
                />
              ))}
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
                label={t.preview.choose}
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
            <div className="rounded-2xl bg-inverse-surface p-3 shadow-sm">
              <StampPreview
                file={file.file}
                pageCount={count}
                page={page}
                onPageChange={setPage}
                maxWidth={560}
                onDark
              >
                {(geo) =>
                  appliesToPreview ? (
                    <div
                      className="pointer-events-auto absolute inset-0"
                      onPointerMove={onDrag}
                      onPointerUp={() => (drag.current = null)}
                    >
                      {/* dim outside the crop box */}
                      <div
                        className="absolute border-2 border-primary-container bg-transparent shadow-[0_0_0_9999px_rgba(19,27,46,0.55)]"
                        style={{
                          left: margins.left * geo.scale,
                          top: margins.top * geo.scale,
                          right: margins.right * geo.scale,
                          bottom: margins.bottom * geo.scale,
                        }}
                      >
                        <div
                          className="absolute inset-0 cursor-move"
                          onPointerDown={startDrag('move', geo)}
                          style={{ touchAction: 'none' }}
                        />
                        {(['top', 'right', 'bottom', 'left'] as Side[]).map((side) => (
                          <span
                            key={side}
                            onPointerDown={startDrag(side, geo)}
                            style={{ touchAction: 'none' }}
                            className={cn(
                              'absolute h-3 w-3 rounded-sm border border-primary-container bg-white',
                              side === 'top' && '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                              side === 'bottom' && '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize',
                              side === 'left' && 'top-1/2 -left-1.5 -translate-y-1/2 cursor-ew-resize',
                              side === 'right' && 'top-1/2 -right-1.5 -translate-y-1/2 cursor-ew-resize',
                            )}
                          />
                        ))}
                        <span className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 rounded bg-primary-container px-1.5 py-0.5 font-mono text-[0.625rem] whitespace-nowrap text-on-primary">
                          {showLocal(geo.widthPt - margins.left - margins.right)} ×{' '}
                          {showLocal(geo.heightPt - margins.top - margins.bottom)} {unitName}
                        </span>
                      </div>
                    </div>
                  ) : null
                }
              </StampPreview>
              <div className="mt-2 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setMargins(ZERO)}
                  className="flex items-center gap-1 rounded-lg bg-surface-container-lowest/10 px-3 py-1.5 text-label-md text-inverse-on-surface hover:bg-surface-container-lowest/20"
                >
                  <SvgIcon d={ic_restart_alt} size={16} /> {t.preview.reset}
                </button>
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={t.scope.title}
            icon={ic_select_all}
            badge={
              <span className="rounded bg-primary-fixed px-2 py-0.5 text-label-sm text-primary">
                {pl(t.scope.pages, scoped.pages.length)}
              </span>
            }
          >
            <div role="radiogroup" aria-label={t.scope.label} className="flex flex-col gap-1.5">
              {(
                [
                  { id: 'current', label: fmt(t.scope.current, { page: page + 1 }) },
                  { id: 'all', label: count ? fmt(t.scope.allCount, { count }) : t.scope.all },
                  { id: 'odd', label: t.scope.odd },
                  { id: 'even', label: t.scope.even },
                  { id: 'custom', label: t.scope.custom },
                ] as const
              ).map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-label-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    scope === o.id
                      ? 'bg-primary-container text-on-primary'
                      : 'bg-surface-container-low text-on-surface',
                  )}
                >
                  {o.label}
                  <input
                    type="radio"
                    name="crop-scope"
                    checked={scope === o.id}
                    onChange={() => setScope(o.id)}
                    className="accent-white"
                  />
                </label>
              ))}
              {scope === 'custom' && (
                <TextSetting
                  label={t.scope.pagesField}
                  value={custom}
                  onChange={setCustom}
                  placeholder={t.scope.placeholder}
                  error={scoped.error ? errorText(scoped.error, errors, locale) : null}
                />
              )}
            </div>
            <ul className="flex flex-col gap-1 text-body-sm text-on-surface-variant">
              <li>✓ {t.scope.lossless}</li>
              <li>✓ {t.scope.hiddenNote}</li>
            </ul>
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
                disabled={!count || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_crop} size={20} /> {t.scope.run}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
