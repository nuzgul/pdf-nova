'use client';

/* eslint-disable @next/next/no-img-element -- local blob previews */
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ic_auto_fix_high,
  ic_compare,
  ic_crop,
  ic_delete_sweep,
  ic_download,
  ic_photo_camera,
  ic_rotate_right,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { buttonClasses } from '@/components/ui/Button';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CountChip, StudioPanel } from '@/features/workspace/StudioPanel';
import { useSortable } from '@/features/workspace/useSortable';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { useHydrated } from '@/hooks/useHydrated';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/scan';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { commitActiveDocument } from '@/lib/files/document-session';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { cn } from '@/lib/utils/cn';
import { CameraCapture, TakePhotoButton, useCoarsePointer } from './CameraCapture';
import { CompareView } from './CompareView';
import { CornerEditor } from './CornerEditor';
import { exportScanPdf, type ExportResult, type ExportStep } from './export';
import { FilterStrip } from './FilterStrip';
import { PageStrip } from './PageStrip';
import { AdjustPanel, FoldPanel, PdfPanel, type PdfSettings } from './Panels';
import { ResultExtras } from './ResultExtras';
import { defaultOcrLanguage, pageTone } from './scan-state';
import { useScanPages } from './useScanPages';

interface Done {
  file: ResultFile;
  checksum: string;
  result: ExportResult;
  skipped: number;
}

const toolbarButton = (extra?: string) => buttonClasses({ variant: 'tonal', size: 'sm', className: extra });

/** Scan to PDF: photos → automatically cropped, flattened, cleaned pages → one PDF. Everything runs on this device. */
export default function ScanWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('scan', en);
  const hydrated = useHydrated();
  const coarse = useCoarsePointer();
  const { files, add, remove, clear, move, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'image',
    multiple: true,
    heic: true,
  });
  const dropMany = useCallback((ids: string[]) => ids.forEach(remove), [remove]);
  const scan = useScanPages(files, dropMany);
  const { pages, batch } = scan;
  const sortable = useSortable(files.length, move);
  const task = useTask<Done>();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [camera, setCamera] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [comparing, setComparing] = useState<string | null>(null);
  const [pdf, setPdf] = useState<PdfSettings>(() => ({
    name: t.defaultName,
    searchable: false,
    languages: [defaultOcrLanguage(locale)],
    paper: 'auto',
    quality: 'balanced',
  }));
  const patchPdf = (patch: Partial<PdfSettings>) => setPdf((p) => ({ ...p, ...patch }));

  const order = files.map((f) => f.id);
  const currentId = selectedId && order.includes(selectedId) ? selectedId : (order[0] ?? null);
  const page = currentId ? pages[currentId] : undefined;
  const settings = page?.settings;
  const tone = page ? pageTone(page) : null;
  const count = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);

  // Photos pasted from the clipboard.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && /^(input|textarea|select)$/i.test(target.tagName)) return;
      const images = Array.from(e.clipboardData?.files ?? []).filter((f) => f.type.startsWith('image/'));
      if (images.length) add(images);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, [add]);

  // "Replace photo": the new photo takes the place of the old one in the page order.
  const replaceInput = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);
  const moveTo = useRef<{ index: number; known: Set<string> } | null>(null);
  useEffect(() => {
    const job = moveTo.current;
    if (!job) return;
    const at = files.findIndex((f) => !job.known.has(f.id));
    if (at < 0) return;
    moveTo.current = null;
    move(at, job.index);
    setSelectedId(files[at].id);
  }, [files, move]);
  function replacePhoto(file: File | undefined) {
    const id = replacing.current;
    replacing.current = null;
    if (!file || !id) return;
    const index = files.findIndex((f) => f.id === id);
    moveTo.current = { index, known: new Set(files.filter((f) => f.id !== id).map((f) => f.id)) };
    setTimeout(() => (moveTo.current = null), 2000);
    remove(id);
    add([file]);
  }

  const exportable = files.flatMap((f) => {
    const p = pages[f.id];
    return p?.settings && p.status !== 'error' ? [p] : [];
  });
  const skipped = files.length - exportable.length;
  const working = files.some((f) => {
    const p = pages[f.id];
    return !p || p.status === 'queued' || p.status === 'processing' || p.stale;
  });
  const queueActive =
    batch.total > 0 && files.some((f) => ['queued', 'processing'].includes(pages[f.id]?.status ?? ''));
  const processing = files.map((f) => pages[f.id]).find((p) => p?.status === 'processing');

  function stepText(step: ExportStep): string {
    switch (step.kind) {
      case 'page':
        return fmt(t.steps.page, { page: step.page, total: step.total });
      case 'pdf':
        return t.steps.pdf;
      case 'ocr-engine':
        return fmt(t.steps.ocrEngine, { percent: step.percent });
      case 'ocr-page':
        return fmt(t.steps.ocrPage, { page: step.page, total: step.total });
      case 'ocr-layer':
        return t.steps.ocrLayer;
    }
  }

  async function download() {
    await task.run(async (step, signal) => {
      if (exportable.length === 0) throw new UserFacingError(t.steps.noPages);
      const result = await exportScanPdf(
        exportable.map((p) => ({ key: p.id, file: p.file, settings: p.settings! })),
        { quality: pdf.quality, paper: pdf.paper, searchable: pdf.searchable, languages: pdf.languages },
        (s) => step(stepText(s)),
        signal,
      );
      const name = outputName(pdf.name, 'pdf', t.defaultName);
      const blob = pdfBlob(result.bytes);
      const checksum = await sha256Hex(result.bytes);
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([blob], name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(blob, name);
      return { file: { name, blob, detail: count(t.pages, exportable.length) }, checksum, result, skipped };
    });
  }

  function startOver() {
    task.reset();
    clear();
    setSelectedId(null);
  }

  const queueText = processing
    ? fmt(t.queue.progress, {
        step: processing.stage === 'detect' ? t.queue.detecting : t.queue.correcting,
        n: Math.min(batch.done + 1, batch.total),
        total: batch.total,
      })
    : t.queue.detecting;

  const downloadButton = (className: string) => (
    <button
      type="button"
      onClick={() => void download()}
      disabled={!exportable.length || working || task.running}
      className={buttonClasses({ size: 'lg', block: true, className: cn('disabled:opacity-50', className) })}
    >
      <SvgIcon d={ic_download} size={20} />
      {fmt(t.pdf.run, { pages: count(t.pages, exportable.length) })}
    </button>
  );

  const feedback = (
    <>
      {rejected && <ErrorNotice message={rejected} onDismiss={dismissRejected} />}
      {queueActive && <ProcessingNotice step={queueText} onCancel={scan.cancelQueue} />}
      {task.state.status === 'running' && <ProcessingNotice step={task.state.step} onCancel={task.cancel} />}
      {task.state.status === 'error' && <ErrorNotice message={task.state.message} onDismiss={task.reset} />}
      {task.state.status === 'done' && (
        <ResultCard
          files={[task.state.result.file]}
          checksum={task.state.result.checksum}
          onDownload={(f) => downloadBlob(f.blob, f.name)}
          onReset={startOver}
          extra={
            <ResultExtras
              t={t}
              locale={locale}
              file={
                new File([task.state.result.file.blob], task.state.result.file.name, {
                  type: 'application/pdf',
                })
              }
              result={task.state.result.result}
              skipped={task.state.result.skipped}
            />
          }
        />
      )}
    </>
  );

  /* ---------- first screen ---------- */
  if (files.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1100px] flex-col gap-4 px-4 py-4 sm:px-6">
        {feedback}
        {camera ? (
          <StudioPanel title={t.camera.title} icon={ic_photo_camera}>
            <CameraCapture t={t} locale={locale} onCapture={add} onStop={() => setCamera(false)} />
          </StudioPanel>
        ) : (
          <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple
                onFiles={add}
                label={t.upload.choose}
                hint={t.upload.hint}
                inputLabel={t.upload.inputLabel}
              />
            </div>
            <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-container-lowest p-6 text-center shadow-sm">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-surface-container-low text-primary shadow-sm">
                <SvgIcon d={ic_photo_camera} size={34} />
              </span>
              <h2 className="text-title-md text-on-surface">{t.empty.cameraTitle}</h2>
              <p className="max-w-xs text-body-sm text-on-surface-variant">{t.empty.cameraHint}</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  disabled={!hydrated}
                  onClick={() => setCamera(true)}
                  className={buttonClasses({ size: 'lg', className: 'disabled:opacity-50' })}
                >
                  <SvgIcon d={ic_photo_camera} size={20} />
                  {t.camera.use}
                </button>
                {coarse && <TakePhotoButton t={t} onFiles={add} className="min-h-12" />}
              </div>
            </div>
          </div>
        )}
        <p className="text-center text-body-sm text-on-surface-variant">{t.privacy}</p>
      </div>
    );
  }

  /* ---------- review ---------- */
  const ready = !!page && !!settings && !!page.display;
  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 pb-28 sm:px-6 lg:pb-4">
      <input
        ref={replaceInput}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          replacePhoto(e.currentTarget.files?.[0]);
          e.currentTarget.value = '';
        }}
      />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* centre: preview */}
        <div className="flex flex-col gap-3 lg:order-2 lg:col-span-6">
          {feedback}
          <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
            {camera ? (
              <CameraCapture t={t} locale={locale} onCapture={add} onStop={() => setCamera(false)} />
            ) : editing === currentId && page?.display && settings && page.detection ? (
              <CornerEditor
                key={currentId}
                t={t}
                photo={page.display}
                start={settings.quad}
                auto={page.detection.quad}
                onCancel={() => setEditing(null)}
                onApply={(quad) => {
                  scan.setCorners(page.id, quad);
                  setEditing(null);
                }}
              />
            ) : (
              <>
                <div
                  role="toolbar"
                  aria-label={t.toolbar.label}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => setEditing(currentId)}
                    className={toolbarButton('disabled:opacity-50')}
                  >
                    <SvgIcon d={ic_crop} size={18} />
                    <span className="sr-only sm:not-sr-only">{t.toolbar.adjustCorners}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!ready}
                    aria-label={t.toolbar.rotate}
                    title={t.toolbar.rotate}
                    onClick={() => currentId && scan.rotate(currentId)}
                    className={toolbarButton('disabled:opacity-50')}
                  >
                    <SvgIcon d={ic_rotate_right} size={18} />
                    <span aria-hidden className="sr-only sm:not-sr-only">
                      {t.toolbar.rotateShort}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={!ready || !page?.preview}
                    aria-pressed={comparing === currentId}
                    onClick={() => setComparing(comparing === currentId ? null : currentId)}
                    className={cn(
                      toolbarButton('disabled:opacity-50'),
                      comparing === currentId && 'ring-2 ring-primary-container',
                    )}
                  >
                    <SvgIcon d={ic_compare} size={18} />
                    <span className="sr-only sm:not-sr-only">{t.toolbar.compare}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!ready}
                    onClick={() => currentId && scan.rescan(currentId)}
                    className={toolbarButton('disabled:opacity-50')}
                  >
                    <SvgIcon d={ic_auto_fix_high} size={18} />
                    <span className="sr-only sm:not-sr-only">{t.toolbar.rescan}</span>
                  </button>
                  <span className="ms-auto text-label-md text-on-surface-variant">
                    {fmt(t.list.page, { page: order.indexOf(currentId!) + 1 })}
                  </span>
                </div>
                {tone === 'check' && page?.detection && (
                  <div
                    role="status"
                    className="flex flex-wrap items-center gap-2 rounded-lg bg-error-container p-2.5 text-body-sm text-on-error-container"
                  >
                    <SvgIcon d={ic_warning} size={18} />
                    <span className="min-w-0 flex-1">
                      {page.detection.found ? t.notices.check : t.notices.notFound}
                    </span>
                    <button
                      type="button"
                      onClick={() => setEditing(currentId)}
                      className={buttonClasses({ variant: 'solid', size: 'sm' })}
                    >
                      {t.notices.fix}
                    </button>
                  </div>
                )}
                {/* Text the photo itself has lost is said, never drawn in: the scanner cannot bring it back. */}
                {page?.status === 'ready' &&
                  (page.quality ?? []).map((issue) => (
                    <p
                      key={issue.kind}
                      role="note"
                      data-scan-quality={issue.kind}
                      className="flex items-start gap-2 rounded-lg bg-tertiary-container p-2.5 text-body-sm text-on-tertiary-container"
                    >
                      <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                      <span>
                        {fmt(t.notices.lost[issue.kind], {
                          percent: Math.max(1, Math.round(issue.area * 100)),
                        })}
                      </span>
                    </p>
                  ))}
                {comparing === currentId && page?.display && page.preview ? (
                  <CompareView t={t} before={page.display} after={page.preview} />
                ) : page?.preview ? (
                  <div className="relative flex items-center justify-center rounded-lg bg-surface-container-low p-2 sm:p-4">
                    <img
                      data-scan-preview
                      src={page.preview.url}
                      alt={fmt(t.preview.alt, { page: order.indexOf(currentId!) + 1 })}
                      className={cn(
                        'max-h-[70dvh] w-auto max-w-full bg-white object-contain shadow-md transition-opacity',
                        page.stale && 'opacity-60',
                      )}
                    />
                    {page.stale && (
                      <span
                        role="status"
                        className="absolute start-3 top-3 rounded bg-surface-container-lowest px-2 py-0.5 text-label-sm text-on-surface-variant shadow-sm"
                      >
                        {t.preview.updating}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex min-h-64 flex-col items-center justify-center gap-2 rounded-lg bg-surface-container-low p-4 text-center text-body-sm text-on-surface-variant">
                    {page?.status === 'error' ? (
                      <span className="text-error">{t.errors[page.error ?? 'failed']}</span>
                    ) : (
                      <>
                        <span
                          aria-hidden
                          className="size-6 animate-spin rounded-full border-[3px] border-primary border-t-transparent motion-reduce:animate-none"
                        />
                        {t.preview.placeholder}
                      </>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* left: pages */}
        <div className="flex flex-col gap-3 lg:order-1 lg:col-span-3">
          <StudioPanel
            title={t.list.title}
            badge={<CountChip>{count(t.list.items, files.length)}</CountChip>}
            actions={
              <button
                type="button"
                aria-label={t.list.removeAll}
                title={t.list.removeAll}
                onClick={startOver}
                className="ms-auto flex size-9 items-center justify-center rounded text-error hover:bg-surface-container-high pointer-coarse:size-11"
              >
                <SvgIcon d={ic_delete_sweep} size={18} />
              </button>
            }
          >
            <PageStrip
              t={t}
              order={order}
              pages={pages}
              selected={currentId}
              sortable={sortable}
              onSelect={(id) => {
                setSelectedId(id);
                setCamera(false);
              }}
              onRemove={remove}
              onReplace={(id) => {
                replacing.current = id;
                replaceInput.current?.click();
              }}
              onRetry={scan.retry}
            />
            <div className="flex flex-col gap-2">
              <AddFilesZone
                accept={accept}
                multiple
                onFiles={add}
                label={t.upload.add}
                hint={t.upload.addHint}
                inputLabel={t.upload.inputLabel}
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!hydrated || camera}
                  onClick={() => {
                    setEditing(null);
                    setCamera(true);
                  }}
                  className={buttonClasses({ variant: 'tonal', className: 'flex-1 disabled:opacity-50' })}
                >
                  <SvgIcon d={ic_photo_camera} size={20} />
                  {t.camera.use}
                </button>
                {coarse && <TakePhotoButton t={t} onFiles={add} className="flex-1" />}
              </div>
              <p className="text-body-sm text-on-surface-variant">{t.privacy}</p>
            </div>
          </StudioPanel>
        </div>

        {/* right: filters, adjustments, PDF */}
        <div className="flex flex-col gap-3 lg:order-3 lg:col-span-3">
          {page && settings && (
            <StudioPanel title={t.filter.title} icon={ic_auto_fix_high}>
              <FilterStrip
                t={t}
                pageId={page.id}
                file={page.file}
                settings={settings}
                disabled={page.status !== 'ready'}
                onSelect={(filter) => scan.setFilter(page.id, filter)}
              />
            </StudioPanel>
          )}
          {page && settings && (
            <FoldPanel title={t.adjust.title}>
              <AdjustPanel
                t={t}
                locale={locale}
                settings={settings}
                disabled={page.status !== 'ready'}
                onChange={(patch) => scan.setAdjust(page.id, patch)}
                onReset={() => scan.resetAdjust(page.id)}
              />
            </FoldPanel>
          )}
          {page && settings && files.length > 1 && (
            <FoldPanel title={t.applyAll.title}>
              <p className="text-body-sm text-on-surface-variant">{t.applyAll.hint}</p>
              <button
                type="button"
                disabled={page.status !== 'ready'}
                onClick={() => scan.applyToAll(page.id)}
                className={buttonClasses({ variant: 'tonal', className: 'disabled:opacity-50' })}
              >
                {t.applyAll.button}
              </button>
            </FoldPanel>
          )}
          <FoldPanel title={t.pdf.title}>
            <PdfPanel t={t} value={pdf} onChange={patchPdf} />
            {downloadButton('hidden lg:flex')}
          </FoldPanel>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-outline-variant/40 bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
        {downloadButton('')}
      </div>
    </div>
  );
}
