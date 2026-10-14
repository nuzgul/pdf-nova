'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ic_check_box,
  ic_check_box_outline_blank,
  ic_download,
  ic_folder_zip,
  ic_image,
  ic_info,
  ic_photo_library,
  ic_tune,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { Segmented, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, zipFiles } from '@/lib/files/download';
import {
  extractImages,
  MAX_PIXELS,
  type ExtractedImage,
  type ExtractionResult,
} from '@/lib/pdf/extract-images';
import { fileBytes, PdfTaskError, runPdfTask } from '@/lib/pdf/client';
import type { ImageScan } from '@/lib/pdf/images';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { openPdfForImages } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes, pluralize } from '@/lib/utils/format';

type Scope = 'all' | 'range';

interface Outcome extends ExtractionResult {
  /** The file is encrypted, so JPEGs could not be copied as they are and were saved as PNG. */
  reencoded: boolean;
}

/** Cards drawn at once; more are added on request so a PDF with thousands of pictures stays usable. */
const PAGE_SIZE = 60;

/** An object URL for the lifetime of a card. */
function useBlobUrl(bytes: Uint8Array, type: string): string {
  const url = useMemo(() => URL.createObjectURL(new Blob([bytes as BlobPart], { type })), [bytes, type]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return url;
}

function ImageCard({
  image,
  name,
  number,
  selected,
  onToggle,
  onDownload,
}: {
  image: ExtractedImage;
  name: string;
  number: number;
  selected: boolean;
  onToggle: () => void;
  onDownload: () => void;
}) {
  const url = useBlobUrl(image.bytes, image.mime);
  return (
    <li
      className={cn(
        'flex flex-col gap-2 rounded-xl p-2 shadow-sm',
        selected ? 'bg-primary-fixed/40' : 'bg-surface-container-lowest',
      )}
    >
      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-lg bg-surface-container-low">
        {/* eslint-disable-next-line @next/next/no-img-element -- a local blob: URL */}
        <img
          src={url}
          alt={`Image ${number}, ${image.width} by ${image.height} pixels`}
          loading="lazy"
          decoding="async"
          className="max-h-full max-w-full object-contain"
        />
        <label className="absolute top-1 left-1 flex h-7 w-7 cursor-pointer items-center justify-center rounded-md bg-surface-container-lowest/90 shadow-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container">
          <input
            type="checkbox"
            checked={selected}
            onChange={onToggle}
            aria-label={`Select image ${number}`}
            className="h-4 w-4 accent-primary"
          />
        </label>
      </div>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-label-md font-semibold text-on-surface" title={name}>
            Image {number}
          </p>
          <p className="text-label-sm text-on-surface-variant">
            {image.width.toLocaleString('en-US')} × {image.height.toLocaleString('en-US')} px •{' '}
            {formatBytes(image.bytes.length)}
          </p>
          <p className="text-label-sm text-on-surface-variant">
            {pluralize(image.pages.length, 'Page')} {formatIndices(image.pages.map((p) => p - 1))}
          </p>
          <p className="text-label-sm text-on-surface-variant">
            {image.original ? 'JPG, as stored in the PDF' : `PNG from ${image.source}`} • {image.colors}
          </p>
          {image.note && <p className="text-label-sm text-on-surface-variant">{image.note}</p>}
        </div>
        <button
          type="button"
          onClick={onDownload}
          aria-label={`Download ${name}`}
          className="shrink-0 rounded-lg p-1.5 text-primary hover:bg-surface-container-high"
        >
          <SvgIcon d={ic_download} size={18} />
        </button>
      </div>
    </li>
  );
}

/**
 * Extract images from a PDF: every picture stored in the file, listed once, saved as the original JPEG where
 * the PDF holds one, or as PNG (with transparency) for everything else. All on this device.
 */
export default function ExtractImagesWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const problem = fileProblem(file);
  const [scope, setScope] = useState<Scope>('all');
  const [range, setRange] = useState('');
  const [minSize, setMinSize] = useState('16');
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [unselected, setUnselected] = useState<Set<string>>(new Set());
  const [visible, setVisible] = useState(PAGE_SIZE);
  const task = useTask<Outcome>();

  const selection = useMemo(() => {
    if (scope === 'all' || !count)
      return { pages: undefined as number[] | undefined, error: null as string | null };
    if (!range.trim()) return { pages: [] as number[], error: null };
    try {
      return { pages: parsePageSelection(range, count), error: null };
    } catch (err) {
      return { pages: [] as number[], error: (err as Error).message };
    }
  }, [scope, range, count]);
  const canRun = Boolean(file && !problem && count > 0 && !selection.error && selection.pages?.length !== 0);

  async function run() {
    if (!file) return;
    setProgress(undefined);
    setUnselected(new Set());
    setVisible(PAGE_SIZE);
    await task.run(async (step, signal) => {
      step('Looking for pictures…');
      let scan: ImageScan | null = null;
      try {
        scan = await runPdfTask('scanImages', await fileBytes(file.file));
      } catch (err) {
        // pdf.js opened the file, but pdf-lib cannot read it (encrypted with usage restrictions only, or an
        // unusual structure): the pictures cannot be copied byte for byte, so pdf.js decodes them all to PNG.
        if (!(err instanceof PdfTaskError && (err.code === 'ENCRYPTED' || err.code === 'INVALID_PDF')))
          throw err;
      }
      signal.throwIfAborted();
      const opened = await openPdfForImages(file.file, MAX_PIXELS);
      if (!opened.ok) throw new UserFacingError(problem ?? 'This PDF could not be opened.');
      try {
        const result = await extractImages(opened.doc, scan, opened.pdfjs, {
          pages: selection.pages?.map((i) => i + 1),
          signal,
          onProgress: (done, total) => {
            setProgress(total ? done / total : undefined);
            step(
              total
                ? `Decoding pictures on page ${Math.min(done + 1, total)} of ${total}…`
                : 'Saving pictures…',
            );
          },
        });
        return { ...result, reencoded: scan === null };
      } finally {
        void opened.doc.loadingTask.destroy();
      }
    });
    setProgress(undefined);
  }

  const done = task.state.status === 'done' ? task.state.result : null;
  const min = Math.max(0, Number(minSize) || 0);
  const base = file ? baseName(file.file.name) : 'document';
  // Numbered once, in file order, so the numbers and file names do not change with the size filter.
  const numbered = useMemo(() => {
    const images = done?.images ?? [];
    const width = Math.max(2, String(images.length).length);
    return images.map((image, k) => ({
      image,
      number: k + 1,
      name: outputName(`${base}_image-${String(k + 1).padStart(width, '0')}`, image.format),
    }));
  }, [done, base]);
  const shown = numbered.filter((n) => Math.min(n.image.width, n.image.height) >= min);
  const hidden = numbered.length - shown.length;
  const chosen = shown.filter((n) => !unselected.has(n.image.id));
  const chosenBytes = chosen.reduce((total, n) => total + n.image.bytes.length, 0);

  const blobOf = (i: ExtractedImage) => new Blob([i.bytes as BlobPart], { type: i.mime });

  async function downloadChosen() {
    if (chosen.length === 1) {
      downloadBlob(blobOf(chosen[0].image), chosen[0].name);
      return;
    }
    downloadBlob(
      await zipFiles(chosen.map((n) => ({ name: n.name, bytes: n.image.bytes }))),
      outputName(`${base}_images`, 'zip'),
    );
  }

  function toggle(id: string) {
    setUnselected((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  function reset() {
    task.reset();
    clear();
    setRange('');
    setScope('all');
    setUnselected(new Set());
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {count > 0 && (
            <button
              type="button"
              onClick={() => void run()}
              disabled={!canRun || task.running}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
            >
              <SvgIcon d={ic_photo_library} size={18} /> Extract images
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title="Extraction settings" icon={ic_tune}>
            <div className="flex flex-col gap-2">
              <SectionLabel>Pages</SectionLabel>
              <Segmented<Scope>
                label="Pages to read"
                value={scope}
                onChange={setScope}
                options={[
                  { value: 'all', label: `All pages${count ? ` (${count})` : ''}` },
                  { value: 'range', label: 'Custom range' },
                ]}
              />
              {scope === 'range' && (
                <TextSetting
                  label="Page range"
                  value={range}
                  onChange={setRange}
                  placeholder={count > 1 ? `e.g. 1-${Math.min(3, count)}` : 'e.g. 1'}
                  error={selection.error ?? undefined}
                  hint={
                    selection.pages?.length && !selection.error
                      ? `Pages ${formatIndices(selection.pages)}`
                      : undefined
                  }
                />
              )}
            </div>
            <TextSetting
              label="Hide pictures smaller than"
              value={minSize}
              onChange={setMinSize}
              type="number"
              min={0}
              suffix="px"
              hint="Applies to the shorter side. Icons and bullets are often tiny pictures."
            />
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>
              JPEG pictures are saved exactly as they are stored in the PDF — no re-encoding, no quality loss.
              Everything else (scans, graphics, CMYK, indexed colours, masked pictures) is decoded and saved
              as PNG; transparency is kept. Pictures drawn inline in a page&apos;s content, and vector
              graphics, are not extracted.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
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
          ) : (
            <>
              {task.state.status === 'running' && (
                <ProcessingNotice step={task.state.step} progress={progress} onCancel={task.cancel} />
              )}
              {task.state.status === 'error' && (
                <ErrorNotice message={task.state.message} onDismiss={task.reset} />
              )}
              {!done && task.state.status !== 'running' && task.state.status !== 'error' && (
                <div className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <SvgIcon d={ic_image} size={28} className="shrink-0 text-primary" />
                  <p className="text-body-md text-on-surface-variant">
                    Choose the pages and select <strong className="text-on-surface">Extract images</strong>.
                    Every picture stored in the PDF is listed here to preview and download.
                  </p>
                </div>
              )}
              {done && (
                <StudioPanel
                  title="Images found"
                  icon={ic_photo_library}
                  badge={
                    <span className="text-label-sm text-on-surface-variant" aria-live="polite">
                      {pluralize(shown.length, 'image')}
                      {hidden > 0 ? ` (${hidden} smaller than ${min} px hidden)` : ''}
                    </span>
                  }
                >
                  {done.reencoded && (
                    <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                      <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                      <span>
                        The pictures of this PDF could not be copied as they are stored (the file is encrypted
                        without an open password, or its structure is unusual). They were decoded and saved as
                        PNG instead, so JPEGs are no longer byte for byte the originals.
                      </span>
                    </p>
                  )}
                  {done.truncated && (
                    <p className="flex items-start gap-1.5 text-body-sm text-amber-800">
                      <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                      <span>
                        Reading stopped early to stay within your browser&apos;s memory. Run it again for the
                        remaining pages with a custom page range.
                      </span>
                    </p>
                  )}
                  {done.skipped.length > 0 && (
                    <div className="flex items-start gap-1.5 text-body-sm text-amber-800">
                      <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                      <div>
                        <p>{pluralize(done.skipped.length, 'picture')} could not be extracted:</p>
                        <ul className="list-disc pl-5">
                          {done.skipped.slice(0, 5).map((s, k) => (
                            <li key={k}>
                              {s.width && s.height ? `${s.width} × ${s.height} px, ` : ''}
                              {pluralize(s.pages.length, 'page')} {formatIndices(s.pages.map((p) => p - 1))}:{' '}
                              {s.reason}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                  {shown.length === 0 ? (
                    <p className="text-body-md text-on-surface-variant">
                      {done.images.length === 0
                        ? 'No pictures were found on these pages. Pages made only of text and vector graphics contain none; a scanned page holds one picture of the whole page.'
                        : `Every picture found is smaller than ${min} px. Lower the size limit to see them.`}
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setUnselected(new Set())}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-on-surface hover:bg-surface-container-high"
                        >
                          <SvgIcon d={ic_check_box} size={18} /> Select all
                        </button>
                        <button
                          type="button"
                          onClick={() => setUnselected(new Set(shown.map((n) => n.image.id)))}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-on-surface hover:bg-surface-container-high"
                        >
                          <SvgIcon d={ic_check_box_outline_blank} size={18} /> Select none
                        </button>
                        <button
                          type="button"
                          onClick={() => void downloadChosen()}
                          disabled={!chosen.length}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-label-md font-semibold text-on-primary hover:bg-on-primary-fixed-variant disabled:opacity-50"
                        >
                          <SvgIcon d={chosen.length === 1 ? ic_download : ic_folder_zip} size={18} />
                          {chosen.length === 1 ? 'Download image' : `Download ${chosen.length} images (ZIP)`}
                          <span className="font-normal opacity-80">{formatBytes(chosenBytes)}</span>
                        </button>
                      </div>
                      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {shown.slice(0, visible).map(({ image, name, number }) => (
                          <ImageCard
                            key={image.id}
                            image={image}
                            name={name}
                            number={number}
                            selected={!unselected.has(image.id)}
                            onToggle={() => toggle(image.id)}
                            onDownload={() => downloadBlob(blobOf(image), name)}
                          />
                        ))}
                      </ul>
                      {shown.length > visible && (
                        <button
                          type="button"
                          onClick={() => setVisible((v) => v + PAGE_SIZE)}
                          className="self-center rounded-xl bg-surface-container-low px-4 py-2 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                        >
                          Show more ({shown.length - visible} left)
                        </button>
                      )}
                    </>
                  )}
                </StudioPanel>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
