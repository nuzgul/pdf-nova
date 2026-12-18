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
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/merge';
import { fmtNodes } from '@/i18n/nodes';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices } from '@/lib/pdf/ranges';
import { baseName, formatBytes } from '@/lib/utils/format';
import { MergeCollation } from './MergeCollation';
import { buildPlan } from './plan';

type PageSize = 'original' | 'a4' | 'letter';

/** Merge PDF — Stitch "Merge & Collate Studio" (aec27eb65725490fad8d1e1feb8ec8c8). */
export default function MergeWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('merge', en);
  const count = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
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
  const [name, setName] = useState(t.settings.defaultName);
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

  /** Removing a source while merging would still download a PDF that includes it: cancel the run. */
  function removeFile(id: string) {
    if (task.running) task.cancel();
    remove(id);
  }

  function excludePage(id: string, pageIndex: number) {
    const plan = plans.find((p) => p.file.id === id);
    if (!plan) return;
    if (task.running) task.cancel();
    const remaining = plan.pages.filter((p) => p !== pageIndex);
    setRanges((r) => ({ ...r, [id]: remaining.length ? formatIndices(remaining) : '' }));
    if (remaining.length === 0) removeFile(id);
  }

  async function merge() {
    await task.run(async (step, signal) => {
      if (totalPages === 0) throw new UserFacingError(t.steps.noPages);
      step(t.steps.reading);
      const inputs = await Promise.all(
        plans.map(async (plan) => ({
          bytes: await fileBytes(plan.file.file),
          pages: plan.pages,
          rotations: plan.pages.map((p) => plan.rotations[p] ?? 0),
          title: baseName(plan.file.file.name),
        })),
      );
      step(fmt(t.steps.merging, { pages: count(t.settings.pages, totalPages) }));
      let bytes = await runPdfTask('merge', inputs, { bookmarks });
      if (pageSize !== 'original') {
        step(t.steps.resizing);
        bytes = await runPdfTask('resize', bytes, { size: pageSize });
      }
      if (pageNumbers) {
        step(t.steps.numbering);
        bytes = await runPdfTask('pageNumbers', bytes, {
          position: 'bottom-center',
          format: t.settings.stamp,
        });
      }
      step(t.steps.finishing);
      const checksum = await sha256Hex(bytes);
      const file = {
        name: outputName(name, 'pdf', t.settings.defaultName),
        blob: pdfBlob(bytes),
        detail: count(t.settings.pages, totalPages),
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
            <SectionLabel>{t.summary.outputFile}</SectionLabel>
            <span className="max-w-[280px] truncate text-title-sm text-on-surface">
              {outputName(name, 'pdf', t.settings.defaultName)}
            </span>
          </div>
          <div className="h-8 w-px bg-surface-container-high" aria-hidden="true" />
          <div className="text-end">
            <span className="text-label-md font-semibold text-primary">
              {count(t.summary.files, ready.length)} • {count(t.summary.pages, totalPages)}
            </span>
            <span className="block text-label-sm text-on-surface-variant">
              {fmt(t.summary.input, { size: formatBytes(totalBytes, locale) })}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Column 1 — Source files */}
        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel
            title={t.sources.title}
            icon={ic_folder_zip}
            badge={<CountChip>{count(t.sources.items, files.length)}</CountChip>}
          >
            <AddFilesZone accept={accept} multiple onFiles={add} />
            {rejected && <ErrorNotice message={rejected} onDismiss={dismissRejected} />}
            {files.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-1.5 pt-1.5">
                  <SectionLabel>{t.sources.sortHeading}</SectionLabel>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title={t.sources.sortByName}
                      aria-label={t.sources.sortByName}
                      onClick={() =>
                        sort((a, b) => a.file.name.localeCompare(b.file.name, undefined, { numeric: true }))
                      }
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_sort_by_alpha} size={16} />
                    </button>
                    <button
                      type="button"
                      title={t.sources.sortByDate}
                      aria-label={t.sources.sortByDate}
                      onClick={() => sort((a, b) => a.file.lastModified - b.file.lastModified)}
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_schedule} size={16} />
                    </button>
                    <button
                      type="button"
                      title={t.sources.reverse}
                      aria-label={t.sources.reverse}
                      onClick={reverse}
                      className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
                    >
                      <SvgIcon d={ic_swap_vert} size={16} />
                    </button>
                    <button
                      type="button"
                      title={t.sources.removeAll}
                      aria-label={t.sources.removeAll}
                      onClick={startOver}
                      className="rounded p-1 text-error transition-colors hover:bg-surface-container-high hover:text-on-error-container"
                    >
                      <SvgIcon d={ic_delete_sweep} size={16} />
                    </button>
                  </div>
                </div>
                <ul className="flex flex-col gap-1.5" aria-label={t.sources.listLabel}>
                  {files.map((f, i) => (
                    <FileRow
                      key={f.id}
                      file={f}
                      index={i}
                      itemRef={sortable.itemRef(i)}
                      handleProps={sortable.handleProps(i)}
                      dragging={sortable.activeIndex === i}
                      onRemove={() => removeFile(f.id)}
                    />
                  ))}
                </ul>
                {problems.length > 0 && (
                  <p className="text-body-sm text-amber-800">
                    {count(t.sources.skipped, problems.length)}
                    {problems.some((p) => p.status === 'encrypted') && (
                      <>
                        {' '}
                        <Link href="/unlock-pdf" className="font-semibold underline">
                          {t.sources.unlockLink}
                        </Link>
                      </>
                    )}
                  </p>
                )}
                <div className="flex items-center justify-between rounded-lg bg-surface-container-low p-2">
                  <span className="text-label-sm text-on-surface-variant">{t.sources.memory}</span>
                  <span className="text-label-sm font-semibold text-on-surface">
                    {fmt(t.sources.inThisTab, { size: formatBytes(totalBytes, locale) })}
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
                label={t.empty.choose}
                hint={loading ? t.empty.reading : t.empty.hint}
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
              {fmtNodes(t.tip, {
                removeBlank: (
                  <Link href="/remove-blank-pages" className="font-semibold text-primary hover:underline">
                    {t.tipRemoveBlank}
                  </Link>
                ),
                rotate: (
                  <Link href="/rotate-pdf" className="font-semibold text-primary hover:underline">
                    {t.tipRotate}
                  </Link>
                ),
              })}
            </p>
          </div>
        </div>

        {/* Column 3 — Assembly settings + export */}
        <div className="flex flex-col gap-3 lg:col-span-3">
          <StudioPanel
            title={t.settings.title}
            icon={ic_settings_suggest}
            badge={
              <span className="rounded bg-tertiary/10 px-2 py-0.5 text-label-sm font-semibold text-tertiary">
                {t.settings.local}
              </span>
            }
          >
            <div className="flex flex-col gap-2">
              <SectionLabel>{t.settings.navigation}</SectionLabel>
              <CheckboxSetting
                checked={bookmarks}
                onChange={setBookmarks}
                title={t.settings.bookmarks}
                description={t.settings.bookmarksHint}
              />
            </div>
            <div className="flex flex-col gap-2 pt-1.5">
              <SectionLabel>{t.settings.normalization}</SectionLabel>
              <CheckboxSetting
                checked={pageNumbers}
                onChange={setPageNumbers}
                title={t.settings.pageNumbers}
                description={fmt(t.settings.pageNumbersHint, { total: totalPages || 'N' })}
              />
              <SelectSetting<PageSize>
                label={t.settings.pageSize}
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: 'original', label: t.settings.sizeOriginal },
                  { value: 'a4', label: t.settings.sizeA4 },
                  { value: 'letter', label: t.settings.sizeLetter },
                ]}
              />
            </div>
            <div className="flex flex-col gap-2 pt-1.5">
              <SectionLabel>{t.settings.output}</SectionLabel>
              <TextSetting label={t.settings.fileName} value={name} onChange={setName} suffix=".pdf" />
              <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-2">
                <span className="text-label-md font-semibold text-on-surface">{t.settings.lossless}</span>
                <p className="text-body-sm text-on-surface-variant">{t.settings.losslessHint}</p>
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
                title={t.settings.resultTitle}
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
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md transition hover:bg-on-primary-fixed-variant hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <SvgIcon d={ic_layers} size={20} />
                  {t.settings.run}
                </button>
                <p className="text-center text-body-sm text-on-surface-variant">
                  {ready.length === 0
                    ? t.settings.addFiles
                    : ready.length === 1
                      ? t.settings.addAnother
                      : fmt(t.settings.willMerge, {
                          pages: count(t.settings.pages, totalPages),
                          files: count(t.settings.files, ready.length),
                        })}
                </p>
              </div>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
