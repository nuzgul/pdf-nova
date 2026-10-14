'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import Link from '@/i18n/Link';
import { useMemo, useState } from 'react';
import {
  ic_delete_sweep,
  ic_folder_zip,
  ic_layers,
  ic_schedule,
  ic_settings_suggest,
  ic_sort_by_alpha,
  ic_swap_vert,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { FileRow } from '@/features/workspace/FileRow';
import { CheckboxSetting, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { CountChip, SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useSortable } from '@/features/workspace/useSortable';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices } from '@/lib/pdf/ranges';
import { baseName, formatBytes, pluralize } from '@/lib/utils/format';
import { MergeCollation } from './MergeCollation';
import { buildPlan } from './plan';

type PageSize = 'original' | 'a4' | 'letter';

/** Merge PDF — Stitch "Merge & Collate Studio" (aec27eb65725490fad8d1e1feb8ec8c8). */
export default function MergeWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, remove, clear, move, sort, reverse, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: true,
  });
  const sortable = useSortable(files.length, move);
  const [ranges, setRanges] = useState<Record<string, string>>({});
  const [rotations, setRotations] = useState<Record<string, Record<number, number>>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [bookmarks, setBookmarks] = useState(true);
  const [pageNumbers, setPageNumbers] = useState(false);
  const [pageSize, setPageSize] = useState<PageSize>('original');
  const [name, setName] = useState('merged');
  const task = useTask<{ files: ResultFile[]; checksum: string }>();

  const ready = files.filter((f) => f.status === 'ready');
  const problems = files.filter((f) => f.status === 'encrypted' || f.status === 'invalid');
  const plans = useMemo(
    () => ready.map((f) => buildPlan(f, ranges[f.id] ?? '', rotations[f.id] ?? {})),
    [ready, ranges, rotations],
  );
  const totalPages = plans.reduce((n, p) => n + p.pages.length, 0);
  const totalBytes = files.reduce((n, f) => n + f.file.size, 0);
  const loading = files.some((f) => f.status === 'loading');
  const hasRangeErrors = plans.some((p) => p.rangeError);
  const canMerge = ready.length >= 1 && totalPages > 0 && !hasRangeErrors && !loading && !task.running;

  function excludePage(id: string, pageIndex: number) {
    const plan = plans.find((p) => p.file.id === id);
    if (!plan) return;
    const remaining = plan.pages.filter((p) => p !== pageIndex);
    setRanges((r) => ({ ...r, [id]: remaining.length ? formatIndices(remaining) : '' }));
    if (remaining.length === 0) remove(id);
  }

  async function merge() {
    await task.run(async (step, signal) => {
      if (totalPages === 0) throw new UserFacingError('Add at least one PDF with pages to merge.');
      step('Reading files…');
      const inputs = await Promise.all(
        plans.map(async (plan) => ({
          bytes: await fileBytes(plan.file.file),
          pages: plan.pages,
          rotations: plan.pages.map((p) => plan.rotations[p] ?? 0),
          title: baseName(plan.file.file.name),
        })),
      );
      step(`Merging ${pluralize(totalPages, 'page')}…`);
      let bytes = await runPdfTask('merge', inputs, { bookmarks });
      if (pageSize !== 'original') {
        step('Standardising page size…');
        bytes = await runPdfTask('resize', bytes, { size: pageSize });
      }
      if (pageNumbers) {
        step('Adding page numbers…');
        bytes = await runPdfTask('pageNumbers', bytes, {
          position: 'bottom-center',
          format: 'Page {n} of {total}',
        });
      }
      step('Finishing…');
      const checksum = await sha256Hex(bytes);
      const file = {
        name: outputName(name, 'pdf', 'merged'),
        blob: pdfBlob(bytes),
        detail: pluralize(totalPages, 'page'),
      };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([file.blob], file.name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(file.blob, file.name);
      return { files: [file], checksum };
    });
  }

  function startOver() {
    task.reset();
    clear();
    setRanges({});
    setRotations({});
    setExpanded(new Set());
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {/* Summary strip (Stitch header "Active Target Archive" card) */}
      <div className="mb-4 flex flex-wrap items-center justify-end gap-3">
        <div className="flex items-center gap-3 rounded-xl bg-surface-container-low px-3 py-1.5 shadow-sm">
          <div className="flex flex-col">
            <SectionLabel>Output file</SectionLabel>
            <span className="max-w-[280px] truncate text-title-sm text-on-surface">
              {outputName(name, 'pdf', 'merged')}
            </span>
          </div>
          <div className="h-8 w-px bg-surface-container-high" aria-hidden="true" />
          <div className="text-right">
            <span className="text-label-md font-semibold text-primary">
              {pluralize(ready.length, 'File')} • {pluralize(totalPages, 'Page')}
            </span>
            <span className="block text-label-sm text-on-surface-variant">
              {formatBytes(totalBytes)} input
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Column 1 — Source files */}
        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel
            title="Source Files"
            icon={ic_folder_zip}
            badge={<CountChip>{pluralize(files.length, 'item')}</CountChip>}
          >
            <AddFilesZone accept={accept} multiple onFiles={add} />
            {rejected && <ErrorNotice message={rejected} onDismiss={dismissRejected} />}
            {files.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-1.5 pt-1.5">
                  <SectionLabel>Sort &amp; Organize</SectionLabel>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Sort alphabetically"
                      aria-label="Sort alphabetically"
                      onClick={() =>
                        sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true }))
                      }
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_sort_by_alpha} size={16} />
                    </button>
                    <button
                      type="button"
                      title="Sort by date modified"
                      aria-label="Sort by date modified"
                      onClick={() => sort((a, b) => a.file.lastModified - b.file.lastModified)}
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_schedule} size={16} />
                    </button>
                    <button
                      type="button"
                      title="Reverse order"
                      aria-label="Reverse order"
                      onClick={reverse}
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_swap_vert} size={16} />
                    </button>
                    <button
                      type="button"
                      title="Remove all files"
                      aria-label="Remove all files"
                      onClick={startOver}
                      className="rounded p-1 text-error transition-colors hover:bg-surface-container-high hover:text-on-error-container"
                    >
                      <SvgIcon d={ic_delete_sweep} size={16} />
                    </button>
                  </div>
                </div>
                <ul className="flex flex-col gap-1.5" aria-label="Files to merge, in order">
                  {files.map((f, i) => (
                    <FileRow
                      key={f.id}
                      file={f}
                      index={i}
                      itemRef={sortable.itemRef(i)}
                      handleProps={sortable.handleProps(i)}
                      dragging={sortable.activeIndex === i}
                      onRemove={() => remove(f.id)}
                    />
                  ))}
                </ul>
                {problems.length > 0 && (
                  <p className="text-body-sm text-amber-800">
                    {pluralize(problems.length, 'file')} can&apos;t be merged and will be skipped.
                    {problems.some((p) => p.status === 'encrypted') && (
                      <>
                        {' '}
                        <Link href="/unlock-pdf" className="font-semibold underline">
                          Unlock PDF
                        </Link>
                      </>
                    )}
                  </p>
                )}
                <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-2">
                  <span className="text-label-sm text-on-surface-variant">Memory footprint</span>
                  <span className="text-label-sm font-semibold text-on-surface">
                    {formatBytes(totalBytes)} in this tab
                  </span>
                </div>
              </>
            )}
          </StudioPanel>
        </div>

        {/* Column 2 — Collation */}
        <div className="flex flex-col gap-3 lg:col-span-6">
          {plans.length === 0 ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple
                onFiles={add}
                label="Choose PDF files"
                hint={loading ? 'Reading your files…' : 'or drop them here — they stay on your device'}
              />
            </div>
          ) : (
            <MergeCollation
              plans={plans}
              expanded={expanded}
              onToggleExpanded={(id) =>
                setExpanded((s) => {
                  const next = new Set(s);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                })
              }
              onRangeChange={(id, value) => setRanges((r) => ({ ...r, [id]: value }))}
              onRotate={(id, pageIndex) =>
                setRotations((r) => ({
                  ...r,
                  [id]: { ...r[id], [pageIndex]: ((r[id]?.[pageIndex] ?? 0) + 90) % 360 },
                }))
              }
              onExclude={excludePage}
              onResetDoc={(id) => {
                setRanges((r) => ({ ...r, [id]: '' }));
                setRotations((r) => ({ ...r, [id]: {} }));
              }}
            />
          )}
          <div className="flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-low text-primary">
              <SvgIcon d={ic_layers} size={22} />
            </span>
            <p className="flex-1 text-body-sm text-on-surface-variant">
              Merging scans? Clean them up first with{' '}
              <Link href="/remove-blank-pages" className="font-semibold text-primary hover:underline">
                Remove Blank Pages
              </Link>{' '}
              or fix sideways pages with{' '}
              <Link href="/rotate-pdf" className="font-semibold text-primary hover:underline">
                Rotate PDF
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Column 3 — Assembly settings + export */}
        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel
            title="Assembly Settings"
            icon={ic_settings_suggest}
            badge={
              <span className="rounded bg-tertiary/10 px-2 py-0.5 text-label-sm font-semibold text-tertiary">
                Local
              </span>
            }
          >
            <div className="flex flex-col gap-2">
              <SectionLabel>Navigation</SectionLabel>
              <CheckboxSetting
                checked={bookmarks}
                onChange={setBookmarks}
                title="Add bookmarks for each file"
                description="Creates a clickable bookmark at the start of every merged document, named after the file."
              />
            </div>
            <div className="flex flex-col gap-2 pt-1.5">
              <SectionLabel>Page normalization</SectionLabel>
              <CheckboxSetting
                checked={pageNumbers}
                onChange={setPageNumbers}
                title="Continuous page numbers"
                description={`Stamps “Page X of ${totalPages || 'N'}” at the bottom centre of every page.`}
              />
              <SelectSetting<PageSize>
                label="Page size"
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: 'original', label: 'Keep original page sizes' },
                  { value: 'a4', label: 'Standardize to A4 (210 × 297 mm)' },
                  { value: 'letter', label: 'Standardize to US Letter (8.5 × 11 in)' },
                ]}
              />
            </div>
            <div className="flex flex-col gap-2 pt-1.5">
              <SectionLabel>Output</SectionLabel>
              <TextSetting label="File name" value={name} onChange={setName} suffix=".pdf" />
              <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-2">
                <span className="text-label-md font-semibold text-on-surface">Lossless page copy</span>
                <p className="text-body-sm text-on-surface-variant">
                  Pages are copied exactly — text stays selectable and images keep their quality.
                </p>
              </div>
            </div>

            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                title="Merged PDF downloaded"
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={startOver}
              />
            ) : (
              <div className="flex flex-col gap-1.5 pt-3">
                <button
                  type="button"
                  onClick={merge}
                  disabled={!canMerge}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md transition-all hover:bg-on-primary-fixed-variant hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <SvgIcon d={ic_layers} size={20} />
                  Merge &amp; Download PDF
                </button>
                <p className="text-center text-body-sm text-on-surface-variant">
                  {ready.length === 0
                    ? 'Add PDF files to get started.'
                    : ready.length === 1
                      ? 'Add another PDF to combine, or export this one with your settings.'
                      : `${pluralize(totalPages, 'page')} from ${pluralize(ready.length, 'file')} will be merged.`}
                </p>
              </div>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
