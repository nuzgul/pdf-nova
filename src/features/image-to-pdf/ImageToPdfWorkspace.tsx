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
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/image-to-pdf';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { prepareImage } from '@/lib/files/images';
import { runPdfTask } from '@/lib/pdf/client';
import { PAGE_SIZES, type PageSizeId } from '@/lib/pdf/geometry';
import { cn } from '@/lib/utils/cn';
import { formatBytes } from '@/lib/utils/format';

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
  const { locale } = useI18n();
  const t = useWorkspaceMessages('image-to-pdf', en);
  const count = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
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
  const [name, setName] = useState(t.defaultName);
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
      if (files.length === 0) throw new UserFacingError(t.steps.noImages);
      const prepared = [];
      for (const [i, f] of files.entries()) {
        step(fmt(t.steps.preparing, { n: i + 1, total: files.length }));
        try {
          prepared.push({ ...(await prepareImage(f.file)), rotation: rotations[f.id] ?? 0 });
        } catch {
          throw new UserFacingError(fmt(t.steps.unreadable, { name: f.file.name }));
        }
      }
      step(t.steps.creating);
      const bytes = await runPdfTask('imagesToPdf', prepared, {
        pageSize,
        orientation,
        marginMm: MARGINS[margin],
        fit,
      });
      const checksum = await sha256Hex(bytes);
      const file = {
        name: outputName(name, 'pdf', t.defaultName),
        blob: pdfBlob(bytes),
        detail: count(t.pages, files.length),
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
            title={t.images.title}
            icon={ic_collections}
            badge={<CountChip>{count(t.images.items, files.length)}</CountChip>}
          >
            <AddFilesZone
              accept={accept}
              multiple
              onFiles={add}
              label={t.images.add}
              hint={t.images.formats}
            />
            {rejected && <ErrorNotice message={rejected} onDismiss={dismissRejected} />}
            {files.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-1.5 pt-1.5">
                  <SectionLabel>{t.images.order}</SectionLabel>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={t.images.sortByName}
                      title={t.images.sortByName}
                      onClick={() =>
                        sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true }))
                      }
                      className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_sort_by_alpha} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={t.images.reverse}
                      title={t.images.reverse}
                      onClick={reverse}
                      className="rounded p-1 text-on-surface-variant hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_swap_vert} size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={t.images.removeAll}
                      title={t.images.removeAllTitle}
                      onClick={reset}
                      className="rounded p-1 text-error hover:bg-surface-container-high"
                    >
                      <SvgIcon d={ic_delete_sweep} size={16} />
                    </button>
                  </div>
                </div>
                <ul className="flex flex-col gap-1.5" aria-label={t.images.listLabel}>
                  {files.map((f, i) => (
                    <FileRow
                      key={f.id}
                      file={f}
                      index={i}
                      itemRef={sortable.itemRef(i)}
                      handleProps={sortable.handleProps(i)}
                      dragging={sortable.activeIndex === i}
                      onRemove={() => remove(f.id)}
                      meta={fmt(t.images.rowMeta, { page: i + 1, size: formatBytes(f.file.size, locale) })}
                    />
                  ))}
                </ul>
                <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-2">
                  <span className="text-label-sm text-on-surface-variant">{t.images.totalSize}</span>
                  <span className="text-label-sm font-semibold text-on-surface">
                    {fmt(t.images.inThisTab, { size: formatBytes(total, locale) })}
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
                label={t.empty.choose}
                hint={t.empty.hint}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <div>
                <h2 className="text-title-md text-on-surface">{t.preview.title}</h2>
                <p className="text-body-sm text-on-surface-variant">{t.preview.intro}</p>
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
                          alt={fmt(t.preview.alt, { page: i + 1, name: f.file.name })}
                          rotation={rotations[f.id] ?? 0}
                          fit={pageSize === 'fit' ? 'contain' : fit}
                          aspect={previewAspect ?? 4 / 3}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => rotate(f.id)}
                        aria-label={fmt(t.preview.rotate, { page: i + 1 })}
                        title={t.preview.rotateTitle}
                        className="absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-surface-container-lowest/90 text-primary shadow-sm hover:bg-surface-container-high"
                      >
                        <SvgIcon d={ic_rotate_right} size={16} />
                      </button>
                    </div>
                    <span className="text-center text-[11px] font-semibold text-on-surface">
                      {fmt(t.preview.page, { page: i + 1 })}
                      {(rotations[f.id] ?? 0) > 0 && (
                        <span className="font-normal text-on-surface-variant">
                          {' '}
                          • {fmt(t.preview.rotation, { degrees: rotations[f.id] ?? 0 })}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel title={t.settings.title} icon={ic_settings_suggest}>
            <SelectSetting<PageSize>
              label={t.settings.pageSize}
              value={pageSize}
              onChange={setPageSize}
              options={[
                { value: 'fit', label: t.settings.fit },
                { value: 'a4', label: t.settings.a4 },
                { value: 'letter', label: t.settings.letter },
                { value: 'legal', label: t.settings.legal },
                { value: 'a3', label: t.settings.a3 },
                { value: 'a5', label: t.settings.a5 },
              ]}
            />
            <div className={cn('flex flex-col gap-1.5', pageSize === 'fit' && 'opacity-50')}>
              <span className="text-label-md font-medium text-on-surface">{t.settings.orientation}</span>
              <Segmented<Orientation>
                label={t.settings.orientation}
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'auto', label: t.settings.auto, disabled: pageSize === 'fit' },
                  { value: 'portrait', label: t.settings.portrait, disabled: pageSize === 'fit' },
                  { value: 'landscape', label: t.settings.landscape, disabled: pageSize === 'fit' },
                ]}
              />
            </div>
            <div className={cn('flex flex-col gap-1.5', pageSize === 'fit' && 'opacity-50')}>
              <span className="text-label-md font-medium text-on-surface">{t.settings.placement}</span>
              <Segmented<Fit>
                label={t.settings.placement}
                value={fit}
                onChange={setFit}
                options={[
                  { value: 'contain', label: t.settings.contain, disabled: pageSize === 'fit' },
                  { value: 'cover', label: t.settings.cover, disabled: pageSize === 'fit' },
                ]}
              />
              {fit === 'cover' && pageSize !== 'fit' && (
                <span className="text-body-sm text-on-surface-variant">{t.settings.coverNote}</span>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md font-medium text-on-surface">{t.settings.margin}</span>
              <Segmented<keyof typeof MARGINS>
                label={t.settings.margin}
                value={margin}
                onChange={setMargin}
                options={[
                  { value: 'none', label: t.settings.marginNone },
                  { value: 'small', label: t.settings.marginSmall },
                  { value: 'large', label: t.settings.marginLarge },
                ]}
              />
            </div>
            <TextSetting label={t.settings.fileName} value={name} onChange={setName} suffix=".pdf" />
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              {t.settings.note}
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
                {fmt(t.settings.run, { pages: count(t.pages, files.length) })}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
