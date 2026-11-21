'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useId, useMemo, useState } from 'react';
import {
  ic_add,
  ic_content_copy,
  ic_delete,
  ic_download,
  ic_drag_indicator,
  ic_first_page,
  ic_last_page,
  ic_pan_tool,
  ic_rotate_left,
  ic_rotate_right,
  ic_swap_vert,
  ic_tune,
  ic_upload_file,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { CheckboxSetting, Segmented, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { fileProblem } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useSortable } from '@/features/workspace/useSortable';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/organize';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices, type PageRangeError, parsePageSelection } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName, formatBytes } from '@/lib/utils/format';

interface PageEntry {
  id: string;
  fileId: string;
  /** 0-based page index in the source file. */
  index: number;
  rotation: number;
}

type Density = 'large' | 'medium' | 'small';
const DENSITY: Record<Density, string> = {
  large: 'grid-cols-2 sm:grid-cols-3',
  medium: 'grid-cols-3 sm:grid-cols-4 xl:grid-cols-6',
  small: 'grid-cols-4 sm:grid-cols-6 xl:grid-cols-8',
};

let dup = 0;

/**
 * Organize, Rotate and Delete PDF pages — Stitch "Organize & Page Manager
 * Studio" (5f52b5f7270a42b39f4e1a3e4406836d).
 */
export default function OrganizeWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('organize', en);
  const errors = useScopedMessages('errors');
  const count = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
  const { files, add, clear, remove } = useWorkFiles({ slug, kind: 'pdf', multiple: true });
  const insertId = useId();
  const [edits, setEdits] = useState<{ pages: PageEntry[]; seen: string[] }>({ pages: [], seen: [] });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [anchor, setAnchor] = useState<string | null>(null);
  const [density, setDensity] = useState<Density>('medium');
  const [pageSize, setPageSize] = useState<'original' | 'a4' | 'letter'>('original');
  const [stripMetadata, setStripMetadata] = useState(false);
  const [deleteInput, setDeleteInput] = useState('');
  const [deleteError, setDeleteError] = useState<PageRangeError | null>(null);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();

  const ready = files.filter((f) => f.status === 'ready');
  const fileById = useMemo(() => new Map(files.map((f) => [f.id, f])), [files]);
  const main = files[0];
  const problem = fileProblem(
    files.find((f) => f.status === 'encrypted' || f.status === 'invalid'),
    m.workspace.sourceFile,
  );

  // Pages = explicit edits + pages of newly added files (appended in order).
  const pages = useMemo(() => {
    const kept = edits.pages.filter((p) => fileById.get(p.fileId)?.status === 'ready');
    const fresh = ready
      .filter((f) => !edits.seen.includes(f.id))
      .flatMap((f) =>
        Array.from({ length: f.pageCount ?? 0 }, (_, i) => ({
          id: `${f.id}:${i}`,
          fileId: f.id,
          index: i,
          rotation: 0,
        })),
      );
    return [...kept, ...fresh];
  }, [edits, ready, fileById]);

  function update(fn: (current: PageEntry[]) => PageEntry[]) {
    setEdits({ pages: fn(pages), seen: ready.map((f) => f.id) });
  }

  const sortable = useSortable(pages.length, (from, to) =>
    update((list) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    }),
  );

  const selectedPages = pages.filter((p) => selected.has(p.id));
  const targets = selectedPages.length ? selectedPages : pages;
  const targetIds = new Set(targets.map((p) => p.id));
  const sourceSize = ready.reduce((n, f) => n + f.file.size, 0);

  function toggle(id: string, shift: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (shift && anchor) {
        const a = pages.findIndex((p) => p.id === anchor);
        const b = pages.findIndex((p) => p.id === id);
        const [lo, hi] = a < b ? [a, b] : [b, a];
        pages.slice(lo, hi + 1).forEach((p) => next.add(p.id));
      } else if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setAnchor(id);
  }

  const rotate = (delta: number) =>
    update((list) =>
      list.map((p) => (targetIds.has(p.id) ? { ...p, rotation: (p.rotation + delta + 360) % 360 } : p)),
    );

  const removeSelected = () => {
    update((list) => list.filter((p) => !selected.has(p.id)));
    setSelected(new Set());
  };

  const duplicateSelected = () =>
    update((list) =>
      list.flatMap((p) => (selected.has(p.id) ? [p, { ...p, id: `${p.id}:d${dup++}` }] : [p])),
    );

  const moveSelected = (where: 'first' | 'last') =>
    update((list) => {
      const picked = list.filter((p) => selected.has(p.id));
      const rest = list.filter((p) => !selected.has(p.id));
      return where === 'first' ? [...picked, ...rest] : [...rest, ...picked];
    });

  const reverse = () =>
    update((list) => {
      if (!selected.size) return [...list].reverse();
      const positions = list.map((p, i) => (selected.has(p.id) ? i : -1)).filter((i) => i >= 0);
      const reversed = positions.map((i) => list[i]).reverse();
      const next = [...list];
      positions.forEach((pos, k) => (next[pos] = reversed[k]));
      return next;
    });

  function deleteByRange() {
    if (!main?.pageCount) return;
    try {
      const doomed = new Set(parsePageSelection(deleteInput, main.pageCount));
      update((list) => list.filter((p) => !(p.fileId === main.id && doomed.has(p.index))));
      setDeleteError(null);
      setDeleteInput('');
    } catch (err) {
      setDeleteError(err as PageRangeError);
    }
  }

  const markSessionSaved = useOperationSession(
    JSON.stringify({ edits, pageSize, stripMetadata }),
    Boolean(main),
    () => exportPdf(false),
  );

  async function exportPdf(onlySelected: boolean) {
    const plan = onlySelected ? selectedPages : pages;
    await task.run(async (step, signal) => {
      if (plan.length === 0) throw new UserFacingError(t.steps.noPages);
      step(t.steps.reading);
      const used = [...new Set(plan.map((p) => p.fileId))];
      const sources = await Promise.all(used.map((id) => fileBytes(fileById.get(id)!.file)));
      step(count(t.steps.assembling, plan.length));
      let bytes = await runPdfTask(
        'assemble',
        sources,
        plan.map((p) => ({ source: used.indexOf(p.fileId), index: p.index, rotate: p.rotation })),
      );
      if (pageSize !== 'original') {
        step(t.steps.resizing);
        bytes = await runPdfTask('resize', bytes, { size: pageSize });
      }
      if (stripMetadata) {
        step(t.steps.removingMetadata);
        bytes = await runPdfTask('updateMetadata', bytes, { removeAll: true });
      }
      const checksum = await sha256Hex(bytes);
      const suffix = onlySelected
        ? t.steps.suffixExtract
        : slug === 'rotate-pdf'
          ? t.steps.suffixRotated
          : slug === 'delete-pdf-pages'
            ? t.steps.suffixEdited
            : t.steps.suffixOrganized;
      const name = outputName(`${main ? baseName(main.file.name) : t.steps.defaultName}_${suffix}`, 'pdf');
      const file = { name, blob: pdfBlob(bytes), detail: count(t.steps.pages, plan.length) };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([file.blob], name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(file.blob, name);
      return { files: [file], checksum };
    });
  }

  function reset() {
    task.reset();
    clear();
    setEdits({ pages: [], seen: [] });
    setSelected(new Set());
  }

  const toolbarButton =
    'inline-flex h-8 items-center gap-1 rounded-lg px-2 text-label-md text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-40';

  if (!main) {
    return (
      <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
        <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
          <AddFilesZone variant="hero" accept={accept} multiple={false} onFiles={add} label={t.choose} />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {/* Document header */}
      <div className="mb-3 flex flex-col justify-between gap-3 rounded-2xl bg-surface-container-lowest p-3 shadow-sm md:flex-row md:items-center">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
            <SvgIcon d={ic_upload_file} size={22} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-headline-sm text-on-surface" title={main.file.name}>
              {main.file.name}
            </p>
            <p className="text-body-sm text-on-surface-variant">
              {fmt(t.header.summary, {
                pages: count(t.header.pages, pages.length),
                files: count(t.header.files, ready.length),
                size: formatBytes(sourceSize, locale),
              })}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-primary hover:bg-surface-container-high"
          >
            {t.header.startOver}
          </button>
          <button
            type="button"
            onClick={() => exportPdf(false)}
            disabled={!pages.length || task.running}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
          >
            <SvgIcon d={ic_download} size={18} />
            {t.header.save}
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div
        role="toolbar"
        aria-label={t.toolbar.label}
        className="mb-3 flex flex-wrap items-center gap-2 rounded-2xl bg-surface-container-lowest p-2 shadow-sm"
      >
        <div className="flex items-center rounded-lg bg-surface-container-low p-0.5">
          <button
            type="button"
            className={toolbarButton}
            onClick={() => setSelected(new Set(pages.map((p) => p.id)))}
          >
            {fmt(t.toolbar.selectAll, { count: pages.length })}
          </button>
          <button
            type="button"
            className={toolbarButton}
            onClick={() => setSelected(new Set())}
            disabled={!selected.size}
          >
            {t.toolbar.clear}
          </button>
          <button
            type="button"
            className={toolbarButton}
            onClick={() => setSelected(new Set(pages.filter((p) => !selected.has(p.id)).map((p) => p.id)))}
          >
            {t.toolbar.invert}
          </button>
        </div>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => rotate(-90)}
          aria-label={selected.size ? t.toolbar.rotateLeftSelected : t.toolbar.rotateLeftAll}
          title={t.toolbar.rotateLeftTitle}
        >
          <SvgIcon d={ic_rotate_left} size={18} />
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => rotate(90)}
          aria-label={selected.size ? t.toolbar.rotateRightSelected : t.toolbar.rotateRightAll}
          title={t.toolbar.rotateRightTitle}
        >
          <SvgIcon d={ic_rotate_right} size={18} />
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={duplicateSelected}
          disabled={!selected.size}
          aria-label={t.toolbar.duplicate}
          title={t.toolbar.duplicateTitle}
        >
          <SvgIcon d={ic_content_copy} size={18} />
        </button>
        <button
          type="button"
          onClick={removeSelected}
          disabled={!selected.size}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-error-container/60 px-2 text-label-md font-semibold text-on-error-container transition-colors hover:bg-error-container disabled:opacity-40"
        >
          <SvgIcon d={ic_delete} size={18} /> {fmt(t.toolbar.delete, { count: selected.size })}
        </button>
        <button
          type="button"
          className={toolbarButton}
          onClick={() => exportPdf(true)}
          disabled={!selected.size || task.running}
        >
          <SvgIcon d={ic_download} size={18} /> {t.toolbar.extractSelected}
        </button>
        <label
          htmlFor={insertId}
          className={cn(
            toolbarButton,
            'cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-container',
          )}
        >
          <SvgIcon d={ic_add} size={18} /> {t.toolbar.insert}
          <input
            id={insertId}
            type="file"
            accept={accept}
            multiple
            className="sr-only"
            onChange={(e) => {
              add(e.currentTarget.files);
              e.currentTarget.value = '';
            }}
          />
        </label>
        <div className="ms-auto flex items-center gap-2">
          <span className="text-label-sm text-on-surface-variant">{t.toolbar.density}</span>
          <Segmented<Density>
            label={t.toolbar.thumbnailSize}
            value={density}
            onChange={setDensity}
            options={[
              { value: 'large', label: t.toolbar.large },
              { value: 'medium', label: t.toolbar.medium },
              { value: 'small', label: t.toolbar.small },
            ]}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-9">
          <p className="flex items-center gap-2 rounded-xl bg-surface-container-high px-3 py-2 text-body-sm text-on-surface">
            <SvgIcon d={ic_pan_tool} size={18} className="text-primary" />
            {t.grid.hint}
          </p>
          {problem && <ErrorNotice message={problem} />}
          <ul className={cn('grid gap-3', DENSITY[density])} aria-label={t.grid.listLabel}>
            {pages.map((p, i) => {
              const file = fileById.get(p.fileId)!;
              const isSelected = selected.has(p.id);
              return (
                <li
                  key={p.id}
                  ref={sortable.itemRef(i)}
                  className={cn(
                    'group relative flex flex-col gap-1.5 rounded-xl bg-surface-container-lowest p-2 shadow-sm transition',
                    isSelected && 'ring-2 ring-primary-container',
                    sortable.activeIndex === i && 'scale-[1.02] shadow-xl',
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <label className="flex cursor-pointer items-center gap-1.5 text-label-sm font-semibold text-on-surface">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        onClick={(e) => toggle(p.id, e.shiftKey)}
                        className="h-4 w-4 accent-primary"
                        aria-label={fmt(t.grid.select, { n: i + 1 })}
                      />
                      {fmt(t.grid.position, { n: String(i + 1).padStart(2, '0') })}
                    </label>
                    <button
                      type="button"
                      aria-label={fmt(t.grid.move, { n: i + 1 })}
                      className="cursor-grab rounded p-0.5 text-outline-variant hover:text-on-surface-variant active:cursor-grabbing"
                      {...sortable.handleProps(i)}
                    >
                      <SvgIcon d={ic_drag_indicator} size={18} />
                    </button>
                  </div>
                  <PageThumbnail
                    file={file.file}
                    pageNumber={p.index + 1}
                    rotation={p.rotation}
                    width={density === 'large' ? 260 : density === 'medium' ? 170 : 120}
                    label={fmt(t.grid.thumbnail, { n: i + 1, source: p.index + 1 })}
                    overlay={
                      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-1 bg-gradient-to-t from-on-surface/40 to-transparent p-1.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                        <button
                          type="button"
                          aria-label={fmt(t.grid.rotateLeft, { n: i + 1 })}
                          onClick={() =>
                            update((list) =>
                              list.map((x) =>
                                x.id === p.id ? { ...x, rotation: (x.rotation + 270) % 360 } : x,
                              ),
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded bg-surface-container-lowest text-on-surface"
                        >
                          <SvgIcon d={ic_rotate_left} size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={fmt(t.grid.rotateRight, { n: i + 1 })}
                          onClick={() =>
                            update((list) =>
                              list.map((x) =>
                                x.id === p.id ? { ...x, rotation: (x.rotation + 90) % 360 } : x,
                              ),
                            )
                          }
                          className="flex h-7 w-7 items-center justify-center rounded bg-surface-container-lowest text-on-surface"
                        >
                          <SvgIcon d={ic_rotate_right} size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={fmt(t.grid.delete, { n: i + 1 })}
                          onClick={() => update((list) => list.filter((x) => x.id !== p.id))}
                          className="flex h-7 w-7 items-center justify-center rounded bg-error text-on-error"
                        >
                          <SvgIcon d={ic_delete} size={16} />
                        </button>
                      </div>
                    }
                  />
                  <span className="truncate text-center text-[0.6875rem] text-on-surface-variant">
                    {[
                      ready.length > 1 ? baseName(file.file.name) : null,
                      fmt(t.grid.sourcePage, { page: p.index + 1 }),
                      p.rotation ? fmt(t.grid.rotation, { degrees: p.rotation }) : null,
                    ]
                      .filter(Boolean)
                      .join(' • ')}
                  </span>
                </li>
              );
            })}
            <li className="flex">
              <div className="flex w-full">
                <AddFilesZone
                  accept={accept}
                  multiple
                  onFiles={add}
                  label={t.grid.appendLabel}
                  hint={t.grid.appendHint}
                />
              </div>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          {slug === 'rotate-pdf' && (
            <StudioPanel title={t.rotate.title} icon={ic_rotate_right}>
              <p className="text-body-sm text-on-surface-variant">
                {selected.size ? count(t.rotate.appliesSelected, selected.size) : t.rotate.appliesAll}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: t.rotate.left, delta: -90, d: ic_rotate_left },
                  { label: t.rotate.half, delta: 180, d: ic_swap_vert },
                  { label: t.rotate.right, delta: 90, d: ic_rotate_right },
                ].map((r) => (
                  <button
                    key={r.label}
                    type="button"
                    onClick={() => rotate(r.delta)}
                    className="flex flex-col items-center gap-1 rounded-lg bg-surface-container-low py-2 text-label-sm text-on-surface hover:bg-surface-container-high"
                  >
                    <SvgIcon d={r.d} size={20} className="text-primary" />
                    {r.label}
                  </button>
                ))}
              </div>
            </StudioPanel>
          )}
          {slug === 'delete-pdf-pages' && main.pageCount !== undefined && (
            <StudioPanel title={t.deletePages.title} icon={ic_delete}>
              <TextSetting
                label={t.deletePages.label}
                value={deleteInput}
                onChange={setDeleteInput}
                placeholder={t.deletePages.placeholder}
                error={deleteError ? errorText(deleteError, errors, locale) : null}
                hint={t.deletePages.hint}
              />
              <button
                type="button"
                onClick={deleteByRange}
                disabled={!deleteInput.trim()}
                className="rounded-xl bg-error-container/70 py-2 text-label-md font-semibold text-on-error-container hover:bg-error-container disabled:opacity-50"
              >
                {t.deletePages.run}
              </button>
            </StudioPanel>
          )}
          <StudioPanel
            title={t.settings.title}
            icon={ic_tune}
            badge={
              <span className="rounded bg-primary-fixed px-2 py-0.5 text-label-sm font-semibold text-primary">
                {count(t.settings.selected, selected.size)}
              </span>
            }
          >
            {selected.size > 0 && (
              <p className="text-label-md text-on-surface">
                {fmt(t.settings.pages, {
                  list: formatIndices(
                    pages.map((p, i) => (selected.has(p.id) ? i : -1)).filter((i) => i >= 0),
                  ),
                })}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!selected.size}
                onClick={() => moveSelected('first')}
                className="flex items-center justify-center gap-1 rounded-lg bg-surface-container-low py-2 text-label-sm text-on-surface hover:bg-surface-container-high disabled:opacity-40"
              >
                <SvgIcon d={ic_first_page} size={16} /> {t.settings.toFirst}
              </button>
              <button
                type="button"
                disabled={!selected.size}
                onClick={() => moveSelected('last')}
                className="flex items-center justify-center gap-1 rounded-lg bg-surface-container-low py-2 text-label-sm text-on-surface hover:bg-surface-container-high disabled:opacity-40"
              >
                <SvgIcon d={ic_last_page} size={16} /> {t.settings.toLast}
              </button>
              <button
                type="button"
                onClick={reverse}
                className="col-span-2 flex items-center justify-center gap-1 rounded-lg bg-surface-container-low py-2 text-label-sm text-on-surface hover:bg-surface-container-high"
              >
                <SvgIcon d={ic_swap_vert} size={16} />{' '}
                {selected.size ? t.settings.reverseSelected : t.settings.reverseAll}
              </button>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <SectionLabel>{t.settings.pageSize}</SectionLabel>
              <SelectSetting
                label={t.settings.pageStandard}
                value={pageSize}
                onChange={setPageSize}
                options={[
                  { value: 'original', label: t.settings.sizeOriginal },
                  { value: 'a4', label: t.settings.sizeA4 },
                  { value: 'letter', label: t.settings.sizeLetter },
                ]}
              />
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <SectionLabel>{t.settings.export}</SectionLabel>
              <CheckboxSetting
                checked={stripMetadata}
                onChange={setStripMetadata}
                title={t.settings.removeMetadata}
                description={t.settings.removeMetadataHint}
              />
            </div>
            {ready.length > 1 && (
              <div className="flex flex-col gap-1.5">
                <SectionLabel>{t.settings.sourceFiles}</SectionLabel>
                <ul className="flex flex-col gap-1">
                  {ready.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-low px-2 py-1 text-label-sm"
                    >
                      <span className="truncate">{f.file.name}</span>
                      {f.id !== main.id && (
                        <button
                          type="button"
                          onClick={() => remove(f.id)}
                          className="text-error hover:underline"
                        >
                          {t.settings.removeSource}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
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
                onClick={() => exportPdf(false)}
                disabled={!pages.length || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_download} size={20} />
                {count(t.settings.save, pages.length)}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
