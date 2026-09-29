'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ic_collections,
  ic_delete_sweep,
  ic_picture_as_pdf,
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
const MARGINS = { none: 0, small: 10, large: 20 } as const;

/** Object-URL backed image preview (revoked on unmount). */
function ImagePreview({ file, alt, className }: { file: File; alt: string; className?: string }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  // eslint-disable-next-line @next/next/no-img-element -- local blob preview, not an optimisable asset
  return <img src={url} alt={alt} className={className} decoding="async" />;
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
    await task.run(async (step) => {
      if (files.length === 0) throw new UserFacingError('Add at least one image.');
      const prepared = [];
      for (const [i, f] of files.entries()) {
        step(`Preparing image ${i + 1} of ${files.length}…`);
        try {
          prepared.push(await prepareImage(f.file));
        } catch {
          throw new UserFacingError(`“${f.file.name}” could not be read. Try re-saving it as JPG or PNG.`);
        }
      }
      step('Creating PDF…');
      const bytes = await runPdfTask('imagesToPdf', prepared, {
        pageSize,
        orientation,
        marginMm: MARGINS[margin],
      });
      const checksum = await sha256Hex(bytes);
      const file = {
        name: outputName(name, 'pdf', 'images'),
        blob: pdfBlob(bytes),
        detail: pluralize(files.length, 'page'),
      };
      downloadBlob(file.blob, file.name);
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
                      className="text-on-surface-variant hover:bg-surface-container-high rounded p-1"
                    >
                      <SvgIcon d={ic_sort_by_alpha} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Reverse order"
                      title="Reverse order"
                      onClick={reverse}
                      className="text-on-surface-variant hover:bg-surface-container-high rounded p-1"
                    >
                      <SvgIcon d={ic_swap_vert} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label="Remove all images"
                      title="Remove all"
                      onClick={reset}
                      className="text-error hover:bg-surface-container-high rounded p-1"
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
                <div className="bg-surface-container-low flex items-center justify-between rounded-lg p-2">
                  <span className="text-label-sm text-on-surface-variant">Total size</span>
                  <span className="text-label-sm text-on-surface font-semibold">
                    {formatBytes(total)} in this tab
                  </span>
                </div>
              </>
            )}
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-3 lg:col-span-6">
          {files.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl p-3 shadow-sm">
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
            <div className="bg-surface-container-lowest flex flex-col gap-3 rounded-xl p-3 shadow-sm">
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
                      className="ring-surface-container-high flex items-center justify-center overflow-hidden rounded-md bg-white shadow-md ring-1"
                      style={{
                        aspectRatio: previewAspect ? `1 / ${previewAspect}` : '3 / 4',
                        padding: `${MARGINS[margin] / 2}%`,
                      }}
                    >
                      <ImagePreview
                        file={f.file}
                        alt={`Page ${i + 1}: ${f.file.name}`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <span className="text-on-surface text-center text-[11px] font-semibold">
                      Page {i + 1}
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
              <span className="text-label-md text-on-surface font-medium">Orientation</span>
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
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md text-on-surface font-medium">Margin</span>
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
            <p className="bg-surface-container-low text-body-sm text-on-surface-variant rounded-lg p-2">
              JPG and PNG images are embedded without recompression. Phone photos are rotated upright
              automatically.
            </p>
            {task.state.status === 'running' && <ProcessingNotice step={task.state.step} />}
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
                className="bg-primary text-title-sm text-on-primary hover:bg-on-primary-fixed-variant flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-3 font-semibold shadow-md disabled:opacity-50"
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
