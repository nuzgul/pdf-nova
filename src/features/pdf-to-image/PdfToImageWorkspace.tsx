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
import { downloadBlob, outputName, zipFiles } from '@/lib/files/download';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { openPdf, renderPage, renderPageToBlob } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes, pluralize } from '@/lib/utils/format';

type Format = 'image/png' | 'image/jpeg' | 'image/webp';
type Scope = 'all' | 'selected' | 'range';

const FORMATS: { id: Format; title: string; body: string; badge?: string; ext: string }[] = [
  { id: 'image/png', title: 'PNG Lossless', body: 'Sharp text and line art', badge: 'LOSSLESS', ext: 'png' },
  { id: 'image/jpeg', title: 'JPEG', body: 'Smallest files for photos (quality 92%)', ext: 'jpg' },
  { id: 'image/webp', title: 'WebP', body: 'Modern format, small and sharp', badge: 'ECO', ext: 'webp' },
];

const DPIS = [
  { dpi: 72, label: 'Screen' },
  { dpi: 150, label: 'Documents' },
  { dpi: 300, label: 'Print' },
  { dpi: 600, label: 'High detail' },
];

/** Browsers cap canvas area; stay well inside the common limits. */
const MAX_PIXELS = 36_000_000;

/** PDF to JPG / PNG — Stitch "PDF to Image & High-Res Raster Studio" (c34ceae4a8b24dfb9b1a6c2661c54847). */
export default function PdfToImageWorkspace({ slug, accept }: WorkspaceProps) {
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
      return { pages: [], error: (err as Error).message };
    }
  }, [scope, range, count]);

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
      if (pages.length === 0) throw new UserFacingError('Choose at least one page to convert.');
      const opened = await openPdf(file.file);
      if (!opened.ok) throw new UserFacingError(problem ?? 'This PDF could not be opened.');
      const base = baseName(file.file.name);
      const width = String(count).length;
      const outputs: { name: string; bytes: Uint8Array; blob: Blob }[] = [];
      for (const [k, index] of pages.entries()) {
        step(`Rendering page ${index + 1} (${k + 1} of ${pages.length})…`);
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
          throw new UserFacingError('Your browser could not create an image this large. Try a lower DPI.');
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
      step('Packing ZIP…');
      const archive = await zipFiles(outputs.map((o) => ({ name: o.name, bytes: o.bytes })));
      const zipName = outputName(`${base}_${ext}`, 'zip');
      downloadBlob(archive, zipName);
      return {
        files: [
          { name: zipName, blob: archive, detail: pluralize(outputs.length, 'image') },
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
          <div className="max-w-xl min-w-0 flex-1">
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
                <SvgIcon d={ic_check_box} size={18} /> Select all ({count})
              </button>
              <button
                type="button"
                onClick={convert}
                disabled={!pages.length || task.running}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-secondary-container disabled:opacity-50"
              >
                <SvgIcon d={ic_photo_library} size={18} /> Convert {pluralize(pages.length, 'page')} to{' '}
                {ext.toUpperCase()}
              </button>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Engine settings */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title="Image settings" icon={ic_image}>
            <div role="radiogroup" aria-label="Image format" className="flex flex-col gap-2">
              <SectionLabel>Target image format</SectionLabel>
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
                    <span className="text-label-md font-semibold text-on-surface">{f.title}</span>
                    <span className="text-body-sm text-on-surface-variant">{f.body}</span>
                  </span>
                  {f.badge && (
                    <span className="rounded bg-surface-container-high px-1.5 py-0.5 text-[10px] font-semibold text-on-surface-variant">
                      {f.badge}
                    </span>
                  )}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center justify-between">
                <SectionLabel>Resolution</SectionLabel>
                <span className="text-label-sm font-semibold text-primary">{dpi} DPI</span>
              </div>
              <div role="radiogroup" aria-label="Resolution" className="grid grid-cols-2 gap-2">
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
                    <span className="text-label-md font-semibold">{d.dpi} DPI</span>
                    <span
                      className={cn(
                        'text-label-sm',
                        dpi === d.dpi ? 'text-on-primary-container' : 'text-on-surface-variant',
                      )}
                    >
                      {d.label}
                    </span>
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-container-low px-3 py-2">
                <span className="flex flex-col">
                  <span className="text-label-sm text-on-surface-variant">
                    Pixel output (page {active + 1})
                  </span>
                  <span className="text-title-sm text-on-surface">
                    {px ? `${px.w.toLocaleString('en-US')} × ${px.h.toLocaleString('en-US')} px` : '—'}
                  </span>
                </span>
                <SvgIcon d={ic_aspect_ratio} size={20} className="text-on-surface-variant" />
              </div>
              {clamped && (
                <p className="text-body-sm text-amber-800">
                  Very large pages are capped at about 36 megapixels to stay within browser limits.
                </p>
              )}
            </div>
            <CheckboxSetting
              checked={transparent}
              onChange={setTransparent}
              disabled={format === 'image/jpeg'}
              title="Transparent background"
              description={
                format === 'image/jpeg'
                  ? 'Not available for JPEG.'
                  : 'Leave the page background transparent instead of white.'
              }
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
                label="Choose a PDF"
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
                    Preview: Page {active + 1}
                  </h2>
                  <span className="text-label-sm text-on-surface-variant">
                    Click a page below to preview it
                  </span>
                </div>
                {problem ? (
                  <ErrorNotice message={problem} />
                ) : (
                  <div className="flex max-h-[560px] items-center justify-center overflow-auto rounded-lg bg-surface-container-low p-4">
                    <canvas
                      ref={previewRef}
                      className="h-auto max-w-full bg-white shadow-md"
                      aria-label={`Preview of page ${active + 1}`}
                      role="img"
                    />
                  </div>
                )}
              </div>
              {count > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <SectionLabel>Select pages to convert</SectionLabel>
                    <span className="text-label-sm text-on-surface-variant">
                      {pages.length} of {count} selected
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
          <StudioPanel title="Export" icon={ic_inventory_2}>
            <div role="radiogroup" aria-label="Pages to export" className="flex flex-col gap-2">
              <SectionLabel>Export scope</SectionLabel>
              {(
                [
                  { id: 'all', label: `All pages${count ? ` (${count})` : ''}` },
                  { id: 'selected', label: `Selected pages${selected.size ? ` (${selected.size})` : ''}` },
                  { id: 'range', label: 'Custom page range' },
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
                      Pages {formatIndices([...selected])}
                    </span>
                  )}
                </label>
              ))}
              {scope === 'range' && (
                <TextSetting
                  label="Pages"
                  value={range}
                  onChange={setRange}
                  placeholder="e.g. 1-3, 5"
                  error={rangeResult.error}
                />
              )}
            </div>
            <TextSetting
              label="File naming"
              value={pattern}
              onChange={setPattern}
              hint={
                <>
                  Tokens {'{name}'} and {'{n}'} — e.g.{' '}
                  <span className="font-mono">
                    {pattern
                      .replaceAll('{name}', file ? baseName(file.file.name) : 'document')
                      .replaceAll('{n}', '1')}
                    .{ext}
                  </span>
                </>
              }
            />
            <CheckboxSetting
              checked={zip}
              onChange={setZip}
              title="Download as one ZIP"
              description="Recommended for more than one page. Otherwise each image downloads separately."
            />
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                title="Images ready"
                files={task.state.result.files.slice(0, 12)}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
                extra={
                  task.state.result.files.length > 12 ? (
                    <p className="text-label-sm text-on-surface-variant">
                      Total {formatBytes(task.state.result.files[0].blob.size)} •{' '}
                      {task.state.result.files.length - 1} images
                    </p>
                  ) : undefined
                }
              />
            ) : (
              <button
                type="button"
                onClick={convert}
                disabled={!file || !pages.length || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary-container px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-secondary-container disabled:opacity-50"
              >
                <SvgIcon d={ic_folder_zip} size={20} />
                {pages.length > 1 && zip
                  ? `Convert & Download ZIP (${pages.length})`
                  : `Convert & Download ${ext.toUpperCase()}`}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
