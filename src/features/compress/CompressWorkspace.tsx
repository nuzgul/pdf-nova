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
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import type { PdfComposition } from '@/lib/pdf/compress';
import { LEVEL_PRESETS, type CompressionLevel } from '@/lib/pdf/compress-presets';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes, pluralize } from '@/lib/utils/format';
import { BeforeAfter } from './BeforeAfter';

type Preset = CompressionLevel | 'custom';

const PRESETS: { id: Preset; title: string; body: string; badge: string; icon: string }[] = [
  {
    id: 'max',
    title: 'Maximum Compression',
    body: 'Smallest file for email and web uploads.',
    badge: 'SMALLEST',
    icon: ic_bolt,
  },
  {
    id: 'balanced',
    title: 'Recommended Balance',
    body: 'Clear text and good-looking images for sharing.',
    badge: 'RECOMMENDED',
    icon: ic_verified,
  },
  {
    id: 'high',
    title: 'High Quality (Print)',
    body: 'Keeps images crisp for printing.',
    badge: 'PRINT',
    icon: ic_print,
  },
  {
    id: 'custom',
    title: 'Custom Fine-Tuning',
    body: 'Choose image resolution and JPEG quality.',
    badge: 'EXPERT',
    icon: ic_tune,
  },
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
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step('Optimising images and structure…');
      const result = await runPdfTask('compress', bytes, {
        level: preset === 'custom' ? 'balanced' : preset,
        maxDimension,
        quality: quality / 100,
        removeThumbnails: thumbs,
        removePieceInfo: pieceInfo,
        removeMetadata: metadata,
      });
      const improved = result.bytes.byteLength < result.originalSize;
      step('Checking result…');
      const after = improved ? await runPdfTask('analyze', result.bytes.slice()).catch(() => null) : null;
      const checksum = await sha256Hex(result.bytes);
      const name = outputName(`${baseName(file.file.name)}_compressed`, 'pdf');
      const out = {
        name,
        blob: improved ? pdfBlob(result.bytes) : file.file,
        detail: improved ? undefined : 'unchanged',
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
        { label: 'Images', before: composition.images, after: alloc?.images, color: 'bg-primary-container' },
        { label: 'Fonts', before: composition.fonts, after: alloc?.fonts, color: 'bg-secondary-container' },
        {
          label: 'Text, vectors & structure',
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
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <button
            type="button"
            onClick={compress}
            disabled={!ready || task.running}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
          >
            <SvgIcon d={ic_compress} size={20} /> Compress &amp; Download
          </button>
        </div>
      )}

      <SectionLabel className="mb-2 block">Target optimization presets</SectionLabel>
      <div
        role="radiogroup"
        aria-label="Compression level"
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
              'flex flex-col gap-2 rounded-xl p-3 text-left shadow-sm transition-all',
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
                  'rounded px-2 py-0.5 text-[10px] font-semibold',
                  p.id === 'balanced'
                    ? 'bg-primary-fixed text-primary'
                    : 'bg-surface-container-high text-on-surface-variant',
                )}
              >
                {p.badge}
              </span>
            </span>
            <span className="text-title-sm text-on-surface">{p.title}</span>
            <span className="text-body-sm text-on-surface-variant">{p.body}</span>
            <span className="mt-auto grid grid-cols-2 gap-x-2 text-[11px] text-on-surface-variant">
              <span>Image size cap</span>
              <span className="text-right font-semibold text-on-surface">
                {p.id === 'custom' ? `${maxDimension} px` : `${LEVEL_PRESETS[p.id].maxDimension} px`}
              </span>
              <span>JPEG quality</span>
              <span className="text-right font-semibold text-on-surface">
                {p.id === 'custom' ? `${quality}%` : `${Math.round(LEVEL_PRESETS[p.id].quality * 100)}%`}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title="Image optimisation"
            icon={ic_image}
            badge={
              <span className="rounded bg-tertiary-fixed/40 px-2 py-0.5 text-[11px] text-tertiary">
                In browser
              </span>
            }
          >
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                Image resolution cap <span className="font-semibold text-primary">{maxDimension} px</span>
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
              <span className="flex justify-between text-[11px] text-on-surface-variant">
                <span>800 (smaller)</span>
                <span>4000 (sharper)</span>
              </span>
            </label>
            <label className="flex flex-col gap-1">
              <span className="flex justify-between text-label-md text-on-surface">
                JPEG quality <span className="font-semibold text-primary">{quality}%</span>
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
            <p className="text-body-sm text-on-surface-variant">
              Text and vector graphics are never rasterised.
            </p>
          </StudioPanel>
          <StudioPanel title="Structural clean-up" icon={ic_account_tree}>
            <CheckboxSetting
              checked={thumbs}
              onChange={setThumbs}
              title="Remove embedded thumbnails"
              description="Readers generate previews on the fly."
            />
            <CheckboxSetting
              checked={pieceInfo}
              onChange={setPieceInfo}
              title="Remove editor data"
              description="Drops private application data (PieceInfo) left by design tools."
            />
            <CheckboxSetting
              checked={metadata}
              onChange={setMetadata}
              title="Remove metadata"
              description="Clears author, title and dates."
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
                label="Choose a PDF"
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
              title="Visual comparison"
              icon={ic_view_column}
              badge={<span className="text-label-sm text-on-surface-variant">Page 1</span>}
            >
              <div className="rounded-lg bg-surface-container-low p-4">
                <BeforeAfter before={file.file} after={outcome?.improved ? outcome.files[0].blob : null} />
              </div>
              {!outcome && (
                <p className="text-center text-body-sm text-on-surface-variant">
                  Compress to compare the result with the original.
                </p>
              )}
            </StudioPanel>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title="Size breakdown"
            icon={ic_data_usage}
            badge={
              <span className="text-[11px] text-on-surface-variant">
                {outcome?.after ? 'Before → after' : 'Current'}
              </span>
            }
          >
            {!composition ? (
              <p className="text-body-sm text-on-surface-variant">
                {file ? 'Analysing…' : 'Open a PDF to see what takes up space.'}
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {rows.map((r) => (
                  <li key={r.label} className="flex flex-col gap-1">
                    <span className="flex justify-between text-label-sm text-on-surface">
                      <span>
                        {r.label} ({Math.round((r.before / composition.total) * 100)}%)
                      </span>
                      <span className="font-semibold text-primary">
                        {formatBytes(r.before)}
                        {r.after !== undefined && ` → ${formatBytes(r.after)}`}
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
                  {pluralize(composition.imageCount, 'image')} across{' '}
                  {pluralize(composition.pageCount, 'page')}.
                </li>
              </ul>
            )}
          </StudioPanel>
          <StudioPanel title="Result">
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {outcome ? (
              outcome.improved ? (
                <ResultCard
                  title={`${Math.round((1 - outcome.newSize / outcome.originalSize) * 100)}% smaller`}
                  files={outcome.files}
                  checksum={outcome.checksum}
                  originalSize={outcome.originalSize}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                  extra={
                    <p className="text-label-sm text-on-surface-variant">
                      {outcome.imagesRecompressed} of {pluralize(outcome.imagesFound, 'image')} optimised.
                    </p>
                  }
                />
              ) : (
                <div className="flex flex-col gap-2 rounded-xl bg-surface-container-low p-3">
                  <p className="text-title-sm text-on-surface">This PDF is already well optimised</p>
                  <p className="text-body-sm text-on-surface-variant">
                    We couldn&apos;t make it smaller with these settings, so we didn&apos;t create a new file.
                    Try <strong>Maximum Compression</strong> or a lower resolution cap.
                  </p>
                  <button
                    type="button"
                    onClick={task.reset}
                    className="self-start rounded-lg bg-surface-container-high px-3 py-1.5 text-label-md font-semibold text-primary"
                  >
                    Try other settings
                  </button>
                </div>
              )
            ) : (
              <button
                type="button"
                onClick={compress}
                disabled={!ready || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_compress} size={20} />
                Compress PDF
              </button>
            )}
            {outcome?.improved && (
              <div className="flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-2">
                <div className="flex items-center justify-between text-label-sm">
                  <span className="text-on-surface">Size reduction</span>
                  <span className="rounded bg-tertiary-fixed px-2 py-0.5 font-semibold text-on-tertiary-fixed">
                    {Math.round((1 - outcome.newSize / outcome.originalSize) * 100)}%
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-tertiary-fixed">
                  <div
                    className="h-full bg-primary-container"
                    style={{ width: `${(outcome.newSize / outcome.originalSize) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-on-surface-variant">
                  <span>Original {formatBytes(outcome.originalSize)}</span>
                  <span className="font-semibold text-primary">Result {formatBytes(outcome.newSize)}</span>
                </div>
              </div>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
