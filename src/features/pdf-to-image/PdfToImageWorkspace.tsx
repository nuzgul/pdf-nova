'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ic_aspect_ratio,
  ic_check_box,
  ic_folder_zip,
  ic_image,
  ic_inventory_2,
  ic_photo_library,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { PageGrid } from '@/features/workspace/PageGrid';
import { CheckboxSetting, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import enConvert from '@/i18n/messages/en/workspaces/pdf-convert';
import en from '@/i18n/messages/en/workspaces/pdf-to-image';
import { fmtNodes } from '@/i18n/nodes';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, zipFiles } from '@/lib/files/download';
import { formatIndices, parsePageSelection, type PageRangeError } from '@/lib/pdf/ranges';
import { openPdf, renderPage, renderPageToBlob } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes } from '@/lib/utils/format';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
type Scope = 'all' | 'selected' | 'range';

const FORMATS: { id: Format; key: 'png' | 'jpeg' | 'webp'; ext: string }[] = [
  { id: 'image/png', key: 'png', ext: 'png' },
  { id: 'image/jpeg', key: 'jpeg', ext: 'jpg' },
  { id: 'image/webp', key: 'webp', ext: 'webp' },
];

const DPIS = [
  { dpi: 72, key: 'screen' },
  { dpi: 150, key: 'documents' },
  { dpi: 300, key: 'print' },
  { dpi: 600, key: 'highDetail' },
] as const;

/** Browsers cap canvas area; stay well inside the common limits. */
const MAX_PIXELS = 36_000_000;

/** PDF to JPG / PNG — Stitch "PDF to Image & High-Res Raster Studio" (c34ceae4a8b24dfb9b1a6c2661c54847). */
export default function PdfToImageWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('pdf-to-image', en);
  const c = useWorkspaceMessages('pdf-convert', enConvert);
  const errors = useScopedMessages('errors');
  const pageCount = (n: number) => plural(locale, c.pageCount, n);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [format, setFormat] = useState<Format>(slug === 'pdf-to-png' ? 'image/png' : 'image/jpeg');
  const [dpi, setDpi] = useState(150);
  const [transparent, setTransparent] = useState(false);
  const [scope, setScope] = useState<Scope>('all');
  const [range, setRange] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [active, setActive] = useState(0);
  const [pattern, setPattern] = useState('{name}_page_{n}');
  const [zip, setZip] = useState(true);
  const [pageSize, setPageSize] = useState<{ w: number; h: number } | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const task = useTask<{ files: ResultFile[] }>();
  const ext = FORMATS.find((f) => f.id === format)!.ext;
  const problem = fileProblem(file);

  // Page 1 size (points) for the pixel output readout.
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    openPdf(file.file).then(async (r) => {
      if (!r.ok || cancelled) return;
      const vp = (await r.doc.getPage(active + 1)).getViewport({ scale: 1 });
      if (!cancelled) setPageSize({ w: vp.width, h: vp.height });
      if (previewRef.current) await renderPage(r.doc, active + 1, previewRef.current, 640).catch(() => {});
    });
    return () => {
      cancelled = true;
    };
  }, [file, active]);

  const rangeResult = useMemo(() => {
    if (scope !== 'range' || !count) return { pages: [] as number[], error: null as string | null };
    try {
      return { pages: parsePageSelection(range, count), error: null };
    } catch (err) {
      return { pages: [], error: errorText(err as PageRangeError, errors, locale) };
    }
  }, [scope, range, count, errors, locale]);

  const pages =
    scope === 'all'
      ? Array.from({ length: count }, (_, i) => i)
      : scope === 'selected'
        ? [...selected].sort((a, b) => a - b)
        : rangeResult.pages;

  const scale = dpi / 72;
  const px = pageSize ? { w: Math.round(pageSize.w * scale), h: Math.round(pageSize.h * scale) } : null;
  const clamped = px ? px.w * px.h > MAX_PIXELS : false;

  async function convert() {
    if (!file) return;
    await task.run(async (step) => {
      if (pages.length === 0) throw new UserFacingError(t.steps.noPages);
      const opened = await openPdf(file.file);
      if (!opened.ok) throw new UserFacingError(problem ?? c.unreadable);
      const base = baseName(file.file.name);
      const width = String(count).length;
      const outputs: { name: string; bytes: Uint8Array; blob: Blob }[] = [];
      for (const [k, index] of pages.entries()) {
        step(fmt(t.steps.rendering, { page: index + 1, n: k + 1, total: pages.length }));
        const page = await opened.doc.getPage(index + 1);
        const vp = page.getViewport({ scale: 1 });
        let s = scale;
        if (vp.width * vp.height * s * s > MAX_PIXELS) s = Math.sqrt(MAX_PIXELS / (vp.width * vp.height));
        let blob: Blob;
        try {
          blob = await renderPageToBlob(
            opened.doc,
            index + 1,
            s,
            format,
            0.92,
            transparent && format !== 'image/jpeg',
          );
        } catch {
          throw new UserFacingError(t.steps.tooLarge);
        }
        const name = outputName(
          pattern.replaceAll('{name}', base).replaceAll('{n}', String(index + 1).padStart(width, '0')),
          ext,
          `${base}_${index + 1}`,
        );
        outputs.push({ name, blob, bytes: new Uint8Array(await blob.arrayBuffer()) });
        // Yield so the page stays responsive between renders.
        await new Promise((r) => setTimeout(r, 0));
      }
      if (outputs.length === 1 || !zip) {
        outputs.forEach((o) => downloadBlob(o.blob, o.name));
        return { files: outputs.map((o) => ({ name: o.name, blob: o.blob })) };
      }
      step(t.steps.packing);
      const archive = await zipFiles(outputs.map((o) => ({ name: o.name, bytes: o.bytes })));
      const zipName = outputName(`${base}_${ext}`, 'zip');
      downloadBlob(archive, zipName);
      return {
        files: [
          { name: zipName, blob: archive, detail: plural(locale, t.export.images, outputs.length) },
          ...outputs.map((o) => ({ name: o.name, blob: o.blob })),
        ],
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setSelected(new Set());
    setActive(0);
    setPageSize(null);
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {count > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelected(new Set(Array.from({ length: count }, (_, i) => i)));
                  setScope('selected');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-on-surface hover:bg-surface-container-high"
              >
                <SvgIcon d={ic_check_box} size={18} />{' '}
                {fmt(t.selectAll, { count: formatNumber(locale, count) })}
              </button>
              <button
                type="button"
                onClick={convert}
                disabled={!pages.length || task.running}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
              >
                <SvgIcon d={ic_photo_library} size={18} />{' '}
                {fmt(t.convert, { pages: pageCount(pages.length), format: ext.toUpperCase() })}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Engine settings */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.settings.title} icon={ic_image}>
            <div role="radiogroup" aria-label={t.settings.formatLabel} className="flex flex-col gap-2">
              <SectionLabel>{t.settings.formatHeading}</SectionLabel>
              {FORMATS.map((f) => (
                <label
                  key={f.id}
                  className={cn(
                    'flex cursor-pointer items-start gap-2 rounded-xl p-2.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    format === f.id
                      ? 'bg-primary-fixed/50 ring-1 ring-primary-container/30'
                      : 'bg-surface-container-low hover:bg-surface-container',
                  )}
                >
                  <input
                    type="radio"
                    name="format"
                    checked={format === f.id}
                    onChange={() => setFormat(f.id)}
                    className="mt-1 accent-primary"
                  />
                  <span className="flex flex-1 flex-col">
                    <span className="text-label-md font-semibold text-on-surface">
                      {t.settings[f.key].title}
                    </span>
                    <span className="text-body-sm text-on-surface-variant">{t.settings[f.key].body}</span>
                  </span>
                  {(t.settings[f.key] as { badge?: string }).badge && (
                    <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-[0.625rem] font-semibold text-on-surface-variant">
                      {(t.settings[f.key] as { badge?: string }).badge}
                    </span>
                  )}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <SectionLabel>{t.settings.resolution}</SectionLabel>
                <span className="text-label-sm font-semibold text-primary">
                  {fmt(t.settings.dpi, { dpi })}
                </span>
              </div>
              <div role="radiogroup" aria-label={t.settings.resolution} className="grid grid-cols-2 gap-2">
                {DPIS.map((d) => (
                  <button
                    key={d.dpi}
                    type="button"
                    role="radio"
                    aria-checked={dpi === d.dpi}
                    onClick={() => setDpi(d.dpi)}
                    className={cn(
                      'flex flex-col items-start rounded-xl px-3 py-2 text-left transition-colors',
                      dpi === d.dpi
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-container-low text-on-surface hover:bg-surface-container',
                    )}
                  >
                    <span className="text-label-md font-semibold">{fmt(t.settings.dpi, { dpi: d.dpi })}</span>
                    <span
                      className={cn(
                        'text-label-sm',
                        dpi === d.dpi ? 'text-on-primary-container' : 'text-on-surface-variant',
                      )}
                    >
                      {t.settings[d.key]}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2">
                <span className="flex flex-col">
                  <span className="text-label-sm text-on-surface-variant">
                    {fmt(t.settings.pixelOutput, { page: active + 1 })}
                  </span>
                  <span className="text-title-sm text-on-surface">
                    {px
                      ? fmt(t.settings.pixels, {
                          width: formatNumber(locale, px.w),
                          height: formatNumber(locale, px.h),
                        })
                      : '—'}
                  </span>
                </span>
                <SvgIcon d={ic_aspect_ratio} size={20} className="text-on-surface-variant" />
              </div>
              {clamped && <p className="text-body-sm text-amber-800">{t.settings.capped}</p>}
            </div>
            <CheckboxSetting
              checked={transparent}
              onChange={setTransparent}
              disabled={format === 'image/jpeg'}
              title={t.settings.transparent}
              description={format === 'image/jpeg' ? t.settings.transparentJpeg : t.settings.transparentHint}
            />
          </StudioPanel>
        </div>

        {/* Preview + page selection */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={c.choosePdf}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 text-title-md text-on-surface">
                    <span className="h-2 w-2 rounded-full bg-primary-container" aria-hidden="true" />
                    {fmt(t.preview.title, { page: active + 1 })}
                  </h2>
                  <span className="text-label-sm text-on-surface-variant">{t.preview.hint}</span>
                </div>
                {problem ? (
                  <ErrorNotice message={problem} />
                ) : (
                  <div className="flex max-h-[560px] items-center justify-center overflow-auto rounded-lg bg-surface-container-low p-4">
                    <canvas
                      ref={previewRef}
                      className="h-auto max-w-full bg-white shadow-md"
                      aria-label={fmt(t.preview.alt, { page: active + 1 })}
                      role="img"
                    />
                  </div>
                )}
              </div>
              {count > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <SectionLabel>{t.preview.selectPages}</SectionLabel>
                    <span className="text-label-sm text-on-surface-variant">
                      {fmt(t.preview.selectedOf, {
                        selected: formatNumber(locale, pages.length),
                        total: formatNumber(locale, count),
                      })}
                    </span>
                  </div>
                  <div className="max-h-[520px] overflow-y-auto pr-1">
                    <PageGrid
                      file={file.file}
                      pageCount={count}
                      thumbWidth={130}
                      onToggle={(i) => {
                        setActive(i);
                        setScope('selected');
                        setSelected((s) => {
                          const next = new Set(scope === 'selected' ? s : pages);
                          if (next.has(i)) next.delete(i);
                          else next.add(i);
                          return next;
                        });
                      }}
                      tile={(i) => ({ selected: pages.includes(i) })}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Batch packaging */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.export.title} icon={ic_inventory_2}>
            <div role="radiogroup" aria-label={t.export.scopeLabel} className="flex flex-col gap-2">
              <SectionLabel>{t.export.scopeHeading}</SectionLabel>
              {(
                [
                  {
                    id: 'all',
                    label: count
                      ? fmt(c.pages.allCount, { count: formatNumber(locale, count) })
                      : c.pages.all,
                  },
                  {
                    id: 'selected',
                    label: selected.size
                      ? fmt(t.export.selected, { count: formatNumber(locale, selected.size) })
                      : t.export.selectedNoCount,
                  },
                  { id: 'range', label: t.export.custom },
                ] as const
              ).map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'flex cursor-pointer flex-col rounded-xl px-3 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    scope === o.id ? 'bg-primary-fixed/50' : 'bg-surface-container-low',
                  )}
                >
                  <span className="flex items-center gap-2 text-label-md text-on-surface">
                    <input
                      type="radio"
                      name="scope"
                      checked={scope === o.id}
                      onChange={() => setScope(o.id)}
                      className="accent-primary"
                    />
                    {o.label}
                  </span>
                  {o.id === 'selected' && scope === 'selected' && selected.size > 0 && (
                    <span className="pl-6 text-label-sm text-primary">
                      {fmt(c.pages.selected, { pages: formatIndices([...selected]) })}
                    </span>
                  )}
                </label>
              ))}
              {scope === 'range' && (
                <TextSetting
                  label={t.export.rangeLabel}
                  value={range}
                  onChange={setRange}
                  placeholder={t.export.rangePlaceholder}
                  error={rangeResult.error}
                />
              )}
            </div>
            <TextSetting
              label={t.export.namingLabel}
              value={pattern}
              onChange={setPattern}
              hint={fmtNodes(t.export.namingHint, {
                tokenName: '{name}',
                tokenN: '{n}',
                example: (
                  <span className="font-mono">
                    {pattern
                      .replaceAll('{name}', file ? baseName(file.file.name) : 'document')
                      .replaceAll('{n}', '1')}
                    .{ext}
                  </span>
                ),
              })}
            />
            <CheckboxSetting
              checked={zip}
              onChange={setZip}
              title={t.export.zip}
              description={t.export.zipHint}
            />
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                title={t.export.resultTitle}
                files={task.state.result.files.slice(0, 12)}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
                extra={
                  task.state.result.files.length > 12 ? (
                    <p className="text-label-sm text-on-surface-variant">
                      {fmt(t.export.total, {
                        size: formatBytes(task.state.result.files[0].blob.size, locale),
                        images: plural(locale, t.export.images, task.state.result.files.length - 1),
                      })}
                    </p>
                  ) : undefined
                }
              />
            ) : (
              <button
                type="button"
                onClick={convert}
                disabled={!file || !pages.length || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-primary disabled:opacity-50"
              >
                <SvgIcon d={ic_folder_zip} size={20} />
                {pages.length > 1 && zip
                  ? fmt(t.export.runZip, { count: formatNumber(locale, pages.length) })
                  : fmt(t.export.run, { format: ext.toUpperCase() })}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
