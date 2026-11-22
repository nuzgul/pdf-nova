'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useState } from 'react';
import {
  ic_bolt,
  ic_compress,
  ic_image,
  ic_print,
  ic_tune,
  ic_verified,
  ic_view_column,
  ic_account_tree,
  ic_data_usage,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import {
  ErrorNotice,
  ProcessingNotice,
  ResultCard,
  Reveal,
  type ResultFile,
} from '@/features/workspace/Feedback';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/compress';
import { fmtNodes } from '@/i18n/nodes';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import type { PdfComposition } from '@/lib/pdf/compress';
import { LEVEL_PRESETS, type CompressionLevel } from '@/lib/pdf/compress-presets';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes } from '@/lib/utils/format';
import { BeforeAfter } from './BeforeAfter';

type Preset = CompressionLevel | 'custom';

const PRESETS: { id: Preset; icon: string }[] = [
  { id: 'max', icon: ic_bolt },
  { id: 'balanced', icon: ic_verified },
  { id: 'high', icon: ic_print },
  { id: 'custom', icon: ic_tune },
];

interface CompressOutcome {
  files: ResultFile[];
  checksum: string;
  originalSize: number;
  newSize: number;
  imagesRecompressed: number;
  imagesFound: number;
  after: PdfComposition | null;
  improved: boolean;
}

/** Compress PDF — Stitch "Compress & Multi-Tier Optimization Engine" (be936b8dac84495f8825a69553d6d164). */
export default function CompressWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('compress', en);
  const percent = (ratio: number) => formatNumber(locale, ratio, { style: 'percent' });
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const ready = file?.status === 'ready';
  const [preset, setPreset] = useState<Preset>('balanced');
  const [maxDimension, setMaxDimension] = useState(2000);
  const [quality, setQuality] = useState(72);
  const [thumbs, setThumbs] = useState(true);
  const [pieceInfo, setPieceInfo] = useState(true);
  const [metadata, setMetadata] = useState(false);
  const [composition, setComposition] = useState<PdfComposition | null>(null);
  const task = useTask<CompressOutcome>();
  const problem = fileProblem(file);

  // Analyse the file once it's ready (size breakdown for the allocation panel).
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    fileBytes(file.file)
      .then((b) => runPdfTask('analyze', b))
      .then((c) => !cancelled && setComposition(c))
      .catch(() => !cancelled && setComposition(null));
    return () => {
      cancelled = true;
    };
  }, [file]);

  function choose(p: Preset) {
    setPreset(p);
    if (p !== 'custom') {
      setMaxDimension(LEVEL_PRESETS[p].maxDimension);
      setQuality(Math.round(LEVEL_PRESETS[p].quality * 100));
    }
  }

  async function compress() {
    if (!file) return;
    await task.run(async (step, signal) => {
      step(t.steps.reading);
      const bytes = await fileBytes(file.file);
      step(t.steps.optimising);
      const result = await runPdfTask('compress', bytes, {
        level: preset === 'custom' ? 'balanced' : preset,
        maxDimension,
        quality: quality / 100,
        removeThumbnails: thumbs,
        removePieceInfo: pieceInfo,
        removeMetadata: metadata,
      });
      const improved = result.bytes.byteLength < result.originalSize;
      step(t.steps.checking);
      const after = improved ? await runPdfTask('analyze', result.bytes.slice()).catch(() => null) : null;
      const checksum = await sha256Hex(result.bytes);
      const name = outputName(`${baseName(file.file.name)}_compressed`, 'pdf');
      const out = {
        name,
        blob: improved ? pdfBlob(result.bytes) : file.file,
        detail: improved ? undefined : t.result.unchanged,
      };
      if (improved) {
        if (signal.aborted) return undefined as never;
        await commitActiveDocument(new File([out.blob], name, { type: 'application/pdf' }), slug);
        if (!signal.aborted) downloadBlob(out.blob, name);
      }
      return {
        files: improved ? [out] : [],
        checksum,
        originalSize: result.originalSize,
        newSize: improved ? result.bytes.byteLength : result.originalSize,
        imagesRecompressed: result.imagesRecompressed,
        imagesFound: result.imagesFound,
        after,
        improved,
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setComposition(null);
  }

  const outcome = task.state.status === 'done' ? task.state.result : null;
  const alloc = outcome?.after ?? null;
  const rows = composition
    ? [
        {
          label: t.breakdown.images,
          before: composition.images,
          after: alloc?.images,
          color: 'bg-primary-container',
        },
        { label: t.breakdown.fonts, before: composition.fonts, after: alloc?.fonts, color: 'bg-secondary' },
        {
          label: t.breakdown.other,
          before: composition.other,
          after: alloc?.other,
          color: 'bg-tertiary',
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <button
            type="button"
            onClick={compress}
            disabled={!ready || task.running}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
          >
            <SvgIcon d={ic_compress} size={20} /> {t.run}
          </button>
        </div>
      )}

      <SectionLabel className="mb-2 block">{t.presets.heading}</SectionLabel>
      <div
        role="radiogroup"
        aria-label={t.presets.label}
        className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
      >
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="radio"
            aria-checked={preset === p.id}
            onClick={() => choose(p.id)}
            className={cn(
              'flex flex-col gap-2 rounded-xl p-3 text-start shadow-sm transition',
              preset === p.id
                ? 'bg-surface-container-lowest ring-2 ring-primary-container'
                : 'bg-surface-container-lowest hover:shadow-md',
            )}
          >
            <span className="flex items-center justify-between">
              <span
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg',
                  preset === p.id
                    ? 'bg-primary-container text-on-primary'
                    : 'bg-surface-container-low text-on-surface',
                )}
              >
                <SvgIcon d={p.icon} size={20} />
              </span>
              <span
                className={cn(
                  'rounded px-2 py-0.5 text-[0.625rem] font-semibold',
                  p.id === 'balanced'
                    ? 'bg-primary-fixed text-primary'
                    : 'bg-surface-container-high text-on-surface-variant',
                )}
              >
                {t.presets[p.id].badge}
              </span>
            </span>
            <span className="text-title-sm text-on-surface">{t.presets[p.id].title}</span>
            <span className="text-body-sm text-on-surface-variant">{t.presets[p.id].body}</span>
            <span className="mt-auto grid grid-cols-2 gap-x-2 text-[0.6875rem] text-on-surface-variant">
              <span>{t.presets.imageCap}</span>
              <span className="text-end font-semibold text-on-surface">
                {fmt(t.presets.px, {
                  value: p.id === 'custom' ? maxDimension : LEVEL_PRESETS[p.id].maxDimension,
                })}
              </span>
              <span>{t.presets.jpegQuality}</span>
              <span className="text-end font-semibold text-on-surface">
                {percent(
                  p.id === 'custom' ? quality / 100 : Math.round(LEVEL_PRESETS[p.id].quality * 100) / 100,
                )}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={t.images.title}
            icon={ic_image}
            badge={
              <span className="rounded bg-tertiary-fixed/40 px-2 py-0.5 text-[0.6875rem] text-tertiary">
                {t.images.local}
              </span>
            }
          >
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                {t.images.cap}{' '}
                <span className="font-semibold text-primary">
                  {fmt(t.presets.px, { value: maxDimension })}
                </span>
              </span>
              <input
                type="range"
                min={800}
                max={4000}
                step={100}
                value={maxDimension}
                onChange={(e) => {
                  setPreset('custom');
                  setMaxDimension(Number(e.target.value));
                }}
                className="accent-primary"
              />
              <span className="flex justify-between text-[0.6875rem] text-on-surface-variant">
                <span>{t.images.capMin}</span>
                <span>{t.images.capMax}</span>
              </span>
            </label>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                {t.presets.jpegQuality}{' '}
                <span className="font-semibold text-primary">{percent(quality / 100)}</span>
              </span>
              <input
                type="range"
                min={30}
                max={95}
                value={quality}
                onChange={(e) => {
                  setPreset('custom');
                  setQuality(Number(e.target.value));
                }}
                className="accent-primary"
              />
            </label>
            <p className="text-body-sm text-on-surface-variant">{t.images.note}</p>
          </StudioPanel>
          <StudioPanel title={t.cleanup.title} icon={ic_account_tree}>
            <CheckboxSetting
              checked={thumbs}
              onChange={setThumbs}
              title={t.cleanup.thumbnails}
              description={t.cleanup.thumbnailsHint}
            />
            <CheckboxSetting
              checked={pieceInfo}
              onChange={setPieceInfo}
              title={t.cleanup.editorData}
              description={t.cleanup.editorDataHint}
            />
            <CheckboxSetting
              checked={metadata}
              onChange={setMetadata}
              title={t.cleanup.metadata}
              description={t.cleanup.metadataHint}
            />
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
          ) : ready ? (
            <StudioPanel
              title={t.comparison.title}
              icon={ic_view_column}
              badge={
                <span className="text-label-sm text-on-surface-variant">
                  {fmt(t.comparison.page, { page: 1 })}
                </span>
              }
            >
              <div className="rounded-lg bg-surface-container-low p-4">
                <BeforeAfter before={file.file} after={outcome?.improved ? outcome.files[0].blob : null} />
              </div>
              {!outcome && (
                <p className="text-center text-body-sm text-on-surface-variant">{t.comparison.hint}</p>
              )}
            </StudioPanel>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={t.breakdown.title}
            icon={ic_data_usage}
            badge={
              <span className="text-[0.6875rem] text-on-surface-variant">
                {outcome?.after ? t.breakdown.after : t.breakdown.current}
              </span>
            }
          >
            {!composition ? (
              <p className="text-body-sm text-on-surface-variant">
                {file ? t.breakdown.analysing : t.breakdown.empty}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {rows.map((r) => (
                  <li key={r.label} className="flex flex-col gap-1">
                    <span className="flex justify-between text-label-sm text-on-surface">
                      <span>
                        {fmt(t.breakdown.row, {
                          label: r.label,
                          percent: percent(r.before / composition.total),
                        })}
                      </span>
                      <span className="font-semibold text-primary">
                        {formatBytes(r.before, locale)}
                        {r.after !== undefined && ` → ${formatBytes(r.after, locale)}`}
                      </span>
                    </span>
                    <span className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
                      <span
                        className={cn('block h-full rounded-full', r.color)}
                        style={{ width: `${Math.max(2, (r.before / composition.total) * 100)}%` }}
                      />
                    </span>
                  </li>
                ))}
                <li className="text-body-sm text-on-surface-variant">
                  {fmt(t.breakdown.contents, {
                    images: plural(locale, t.breakdown.imageCount, composition.imageCount),
                    pages: plural(locale, t.breakdown.pageCount, composition.pageCount),
                  })}
                </li>
              </ul>
            )}
          </StudioPanel>
          <StudioPanel title={t.result.title}>
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {outcome ? (
              outcome.improved ? (
                <ResultCard
                  title={fmt(t.result.smaller, {
                    percent: percent(1 - outcome.newSize / outcome.originalSize),
                  })}
                  files={outcome.files}
                  checksum={outcome.checksum}
                  originalSize={outcome.originalSize}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  extra={
                    <p className="text-label-sm text-on-surface-variant">
                      {plural(locale, t.result.optimised, outcome.imagesFound, {
                        done: outcome.imagesRecompressed,
                      })}
                    </p>
                  }
                />
              ) : (
                <Reveal className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
                  <p tabIndex={-1} data-reveal-focus className="text-title-sm text-on-surface">
                    {t.result.notSmaller}
                  </p>
                  <p className="text-body-sm text-on-surface-variant">
                    {fmtNodes(t.result.notSmallerBody, { max: <strong>{t.presets.max.title}</strong> })}
                  </p>
                  <button
                    type="button"
                    onClick={task.reset}
                    className="self-start rounded-lg bg-surface-container-high px-3 py-1.5 text-label-md font-semibold text-primary"
                  >
                    {t.result.tryOther}
                  </button>
                </Reveal>
              )
            ) : (
              <button
                type="button"
                onClick={compress}
                disabled={!ready || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_compress} size={20} />
                {t.runPanel}
              </button>
            )}
            {outcome?.improved && (
              <div className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-2">
                <div className="flex items-center justify-between text-label-sm">
                  <span className="text-on-surface">{t.result.sizeReduction}</span>
                  <span className="rounded bg-tertiary-fixed px-2 py-0.5 font-semibold text-on-tertiary-fixed">
                    {percent(1 - outcome.newSize / outcome.originalSize)}
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-tertiary-fixed">
                  <div
                    className="h-full bg-primary-container"
                    style={{ width: `${(outcome.newSize / outcome.originalSize) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[0.6875rem] text-on-surface-variant">
                  <span>{fmt(t.result.original, { size: formatBytes(outcome.originalSize, locale) })}</span>
                  <span className="font-semibold text-primary">
                    {fmt(t.result.resultSize, { size: formatBytes(outcome.newSize, locale) })}
                  </span>
                </div>
              </div>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
