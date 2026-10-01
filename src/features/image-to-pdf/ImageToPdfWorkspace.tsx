'use client';

import { ScanCapture } from './ScanCapture';
import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useMemo, useState } from 'react';
import {
  ic_collections,
  ic_delete_sweep,
  ic_picture_as_pdf,
  ic_rotate_right,
  ic_settings_suggest,
  ic_sort_by_alpha,
  ic_swap_vert,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { FileRow } from '@/features/workspace/FileRow';
import { Segmented, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { CountChip, SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useSortable } from '@/features/workspace/useSortable';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { prepareImage } from '@/lib/files/images';
import { runPdfTask } from '@/lib/pdf/client';
import { PAGE_SIZES, type PageSizeId } from '@/lib/pdf/geometry';
import { cn } from '@/lib/utils/cn';
import { formatBytes, pluralize } from '@/lib/utils/format';

type PageSize = 'fit' | PageSizeId;
type Orientation = 'auto' | 'portrait' | 'landscape';
type Rotation = 0 | 90 | 180 | 270;
type Fit = 'contain' | 'cover';
const MARGINS = { none: 0, small: 10, large: 20 } as const;

/** Object-URL backed image preview (revoked on unmount). */
function ImagePreview({
  file,
  alt,
  rotation,
  fit,
  aspect,
}: {
  file: File;
  alt: string;
  rotation: Rotation;
  fit: Fit;
  /** Tile height / width. */
  aspect: number;
}) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const sideways = rotation === 90 || rotation === 270;
  // Sideways, the image box is laid out with swapped dimensions, then rotated into place.
  const style = {
    width: sideways ? `${aspect * 100}%` : '100%',
    height: sideways ? `${100 / aspect}%` : '100%',
    transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
  };
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not an optimisable asset
    <img
      src={url}
      alt={alt}
      style={style}
      decoding="async"
      className={cn(
        'absolute top-1/2 left-1/2 max-w-none',
        fit === 'cover' ? 'object-cover' : 'object-contain',
      )}
    />
  );
}

/** Image to PDF — local JPG/PNG/WebP → PDF (layout follows the Stitch merge studio). */
export default function ImageToPdfWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, remove, clear, move, sort, reverse, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'image',
    multiple: true,
  });
  const sortable = useSortable(files.length, move);
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [margin, setMargin] = useState<keyof typeof MARGINS>('small');
  const [fit, setFit] = useState<Fit>('contain');
  const [rotations, setRotations] = useState<Record<string, Rotation>>({});
  const rotate = (id: string) =>
    setRotations((r) => ({ ...r, [id]: (((r[id] ?? 0) + 90) % 360) as Rotation }));
  const [name, setName] = useState('images');
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const total = files.reduce((n, f) => n + f.file.size, 0);

  const paper = pageSize === 'fit' ? null : PAGE_SIZES[pageSize];
  const previewAspect = paper
    ? orientation === 'landscape'
      ? paper.width / paper.height
      : paper.height / paper.width
    : null;

  async function create() {
    await task.run(async (step, signal) => {
      if (files.length === 0) throw new UserFacingError('Add at least one image.');
      const prepared = [];
      for (const [i, f] of files.entries()) {
        step(`Preparing image ${i + 1} of ${files.length}…`);
        try {
          prepared.push({ ...(await prepareImage(f.file)), rotation: rotations[f.id] ?? 0 });
        } catch {
          throw new UserFacingError(`“${f.file.name}” could not be read. Try re-saving it as JPG or PNG.`);
        }
      }
      step('Creating PDF…');
      const bytes = await runPdfTask('imagesToPdf', prepared, {
        pageSize,
        orientation,
        marginMm: MARGINS[margin],
        fit,
      });
      const checksum = await sha256Hex(bytes);
      const file = {
        name: outputName(name, 'pdf', 'images'),
        blob: pdfBlob(bytes),
        detail: pluralize(files.length, 'page'),
      };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([file.blob], file.name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(file.blob, file.name);
      return { files: [file], checksum };
    });
  }

  function reset() {
    task.reset();
    clear();
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {slug === 'scan-to-pdf' && (
          <div className="lg:col-span-12">
            <ScanCapture onCapture={add} />
          </div>
        )}
        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel
            title="Images"
            icon={ic_collections}
            badge={<CountChip>{pluralize(files.length, 'item')}</CountChip>}
          >
            <AddFilesZone
              accept={accept}
              multiple
              onFiles={add}
              label="+ Add Images"
              hint="JPG, PNG, WebP, GIF or BMP"
            />
            {rejected && <ErrorNotice message={rejected} onDismiss={dismissRejected} />}
            {files.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-1.5 pt-1.5">
                  <SectionLabel>Order</SectionLabel>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label="Sort by name"
                      title="Sort by name"
                      onClick={() =>
                        sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true }))
                      }
                      className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_sort_by_alpha} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Reverse order"
                      title="Reverse order"
                      onClick={reverse}
                      className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_swap_vert} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove all images"
                      title="Remove all"
                      onClick={reset}
                      className="rounded p-1 text-error hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_delete_sweep} size={16} />
                    </button>
                  </div>
                </div>
                <ul className="flex flex-col gap-1.5" aria-label="Images, in page order">
                  {files.map((f, i) => (
                    <FileRow
                      key={f.id}
                      file={f}
                      index={i}
                      itemRef={sortable.itemRef(i)}
                      handleProps={sortable.handleProps(i)}
                      dragging={sortable.activeIndex === i}
                      onRemove={() => remove(f.id)}
                      meta={`Page ${i + 1} • ${formatBytes(f.file.size)}`}
                    />
                  ))}
                </ul>
                <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-2">
                  <span className="text-label-sm text-on-surface-variant">Total size</span>
                  <span className="text-label-sm font-semibold text-on-surface">
                    {formatBytes(total)} in this tab
                  </span>
                </div>
              </>
            )}
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-6">
          {files.length === 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple
                onFiles={add}
                label="Choose images"
                hint="or drop them here — they stay on your device"
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <div>
                <h2 className="text-title-md text-on-surface">Page preview</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Each image becomes one page. Drag images in the list to reorder.
                </p>
              </div>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
                {files.map((f, i) => (
                  <li key={f.id} className="flex flex-col gap-1">
                    <div
                      className="relative overflow-hidden rounded-md bg-white shadow-md ring-1 ring-surface-container-high"
                      style={{
                        aspectRatio: previewAspect ? `1 / ${previewAspect}` : '3 / 4',
                        padding: `${MARGINS[margin] / 2}%`,
                      }}
                    >
                      <div className="relative h-full w-full overflow-hidden">
                        <ImagePreview
                          file={f.file}
                          alt={`Page ${i + 1}: ${f.file.name}`}
                          rotation={rotations[f.id] ?? 0}
                          fit={pageSize === 'fit' ? 'contain' : fit}
                          aspect={previewAspect ?? 4 / 3}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => rotate(f.id)}
                        aria-label={`Rotate page ${i + 1} clockwise`}
                        title="Rotate 90°"
                        className="absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-lowest/90 text-primary shadow-sm hover:bg-surface-container-high"
                      >
                        <SvgIcon d={ic_rotate_right} size={16} />
                      </button>
                    </div>
                    <span className="text-center text-[11px] font-semibold text-on-surface">
                      Page {i + 1}
                      {(rotations[f.id] ?? 0) > 0 && (
                        <span className="font-normal text-on-surface-variant"> • {rotations[f.id]}°</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel title="Page Settings" icon={ic_settings_suggest}>
            <SelectSetting<PageSize>
              label="Page size"
              value={pageSize}
              onChange={setPageSize}
              options={[
                { value: 'fit', label: 'Fit to image size' },
                { value: 'a4', label: PAGE_SIZES.a4.label },
                { value: 'letter', label: PAGE_SIZES.letter.label },
                { value: 'legal', label: PAGE_SIZES.legal.label },
                { value: 'a3', label: PAGE_SIZES.a3.label },
                { value: 'a5', label: PAGE_SIZES.a5.label },
              ]}
            />
            <div className={cn('flex flex-col gap-1.5', pageSize === 'fit' && 'opacity-50')}>
              <span className="text-label-md font-medium text-on-surface">Orientation</span>
              <Segmented<Orientation>
                label="Orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'auto', label: 'Auto', disabled: pageSize === 'fit' },
                  { value: 'portrait', label: 'Portrait', disabled: pageSize === 'fit' },
                  { value: 'landscape', label: 'Landscape', disabled: pageSize === 'fit' },
                ]}
              />
            </div>
            <div className={cn('flex flex-col gap-1.5', pageSize === 'fit' && 'opacity-50')}>
              <span className="text-label-md font-medium text-on-surface">Image placement</span>
              <Segmented<Fit>
                label="Image placement"
                value={fit}
                onChange={setFit}
                options={[
                  { value: 'contain', label: 'Fit whole image', disabled: pageSize === 'fit' },
                  { value: 'cover', label: 'Fill page', disabled: pageSize === 'fit' },
                ]}
              />
              {fit === 'cover' && pageSize !== 'fit' && (
                <span className="text-body-sm text-on-surface-variant">
                  Edges that don’t fit are cropped.
                </span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md font-medium text-on-surface">Margin</span>
              <Segmented<keyof typeof MARGINS>
                label="Margin"
                value={margin}
                onChange={setMargin}
                options={[
                  { value: 'none', label: 'None' },
                  { value: 'small', label: 'Small' },
                  { value: 'large', label: 'Large' },
                ]}
              />
            </div>
            <TextSetting label="File name" value={name} onChange={setName} suffix=".pdf" />
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              JPG and PNG images are embedded without recompression. Phone photos are rotated upright
              automatically.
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
                onClick={create}
                disabled={!files.length || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_picture_as_pdf} size={20} />
                Create PDF ({pluralize(files.length, 'page')})
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
