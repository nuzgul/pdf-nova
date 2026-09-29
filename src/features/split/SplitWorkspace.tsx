'use client';

import { useMemo, useState } from 'react';
import {
  ic_account_tree,
  ic_book_2,
  ic_content_cut,
  ic_folder_zip,
  ic_menu_book,
  ic_restart_alt,
  ic_task_alt,
  ic_tune,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { PageGrid, PART_ACCENTS } from '@/features/workspace/PageGrid';
import { TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex, zipFiles } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName, pluralize } from '@/lib/utils/format';
import { partName, planSplit, type SplitMode } from './split-plan';

const MODES: { id: Exclude<SplitMode, 'extract'>; label: string; icon: string }[] = [
  { id: 'ranges', label: 'Ranges', icon: ic_book_2 },
  { id: 'every', label: 'Every N', icon: ic_menu_book },
  { id: 'single', label: 'Burst', icon: ic_content_cut },
  { id: 'odd-even', label: 'Odd / Even', icon: ic_tune },
];

/**
 * Split PDF and Extract PDF Pages — Stitch "Split & Range Extraction Studio"
 * (fda0cad6e5ad4ca4903cee63d5d65ef0).
 */
export default function SplitWorkspace({ slug, accept }: WorkspaceProps) {
  const extract = slug === 'extract-pdf-pages';
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [mode, setMode] = useState<SplitMode>(extract ? 'extract' : 'ranges');
  const [ranges, setRanges] = useState('');
  const [every, setEvery] = useState('2');
  const [pattern, setPattern] = useState(extract ? '{name}_pages_{pages}' : '{name}_part_{n}');
  const task = useTask<{ files: ResultFile[]; checksum?: string }>();

  const effectiveRanges = ranges.trim() || (count ? `1-${count}` : '');
  const plan = useMemo(
    () =>
      count
        ? planSplit(mode, count, { ranges: effectiveRanges, every: Number(every) })
        : { parts: [], error: null },
    [mode, count, effectiveRanges, every],
  );
  const partOf = useMemo(() => {
    const map = new Map<number, number>();
    plan.parts.forEach((p, i) => p.pages.forEach((page) => map.has(page) || map.set(page, i)));
    return map;
  }, [plan]);
  const selectedCount = partOf.size;
  const base = file ? baseName(file.file.name) : 'document';
  const problem = fileProblem(file);
  const editableSelection = mode === 'ranges' || mode === 'extract';

  function togglePage(i: number) {
    if (!editableSelection || !count) return;
    let selected: number[];
    try {
      selected = parsePageSelection(effectiveRanges, count);
    } catch {
      selected = [];
    }
    const next = selected.includes(i) ? selected.filter((p) => p !== i) : [...selected, i];
    setRanges(next.length ? formatIndices(next) : '');
  }

  async function split() {
    if (!file) return;
    await task.run(async (step) => {
      if (plan.error) throw new UserFacingError(plan.error);
      if (plan.parts.length === 0) throw new UserFacingError('Select at least one page.');
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step(plan.parts.length === 1 ? 'Extracting pages…' : `Creating ${plan.parts.length} documents…`);
      const outputs = await runPdfTask(
        'split',
        bytes,
        plan.parts.map((p) => p.pages),
      );
      const named = outputs.map((out, i) => ({
        name: outputName(
          partName(pattern, base, i, plan.parts[i].pages, plan.parts.length),
          'pdf',
          `${base}_${i + 1}`,
        ),
        bytes: out,
        detail: pluralize(plan.parts[i].pages.length, 'page'),
      }));
      if (named.length === 1) {
        const checksum = await sha256Hex(named[0].bytes);
        const f = { name: named[0].name, blob: pdfBlob(named[0].bytes), detail: named[0].detail };
        downloadBlob(f.blob, f.name);
        return { files: [f], checksum };
      }
      step('Packing ZIP…');
      const results = named.map((n) => ({ name: n.name, blob: pdfBlob(n.bytes), detail: n.detail }));
      const zip = await zipFiles(named.map((n) => ({ name: n.name, bytes: n.bytes })));
      const zipName = outputName(`${base}_split`, 'zip');
      downloadBlob(zip, zipName);
      return { files: [{ name: zipName, blob: zip, detail: `${named.length} PDFs` }, ...results] };
    });
  }

  function reset() {
    task.reset();
    clear();
    setRanges('');
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      <div className="mb-4 flex flex-col justify-between gap-3 xl:flex-row xl:items-center">
        <div className="max-w-xl min-w-0 flex-1">
          {file && <SourceFileCard file={file} onRemove={reset} />}
        </div>
        <div className="flex items-center gap-2 self-start xl:self-center">
          <div className="flex items-center gap-3 rounded-xl bg-surface-container-lowest px-3 py-1.5 shadow-sm">
            <div className="flex flex-col">
              <SectionLabel>Selected pages</SectionLabel>
              <span className="text-title-sm font-semibold text-primary">
                {selectedCount} of {count}
              </span>
            </div>
            <div className="h-7 w-px bg-surface-container" aria-hidden="true" />
            <div className="flex flex-col">
              <SectionLabel>Output files</SectionLabel>
              <span className="text-title-sm font-semibold text-on-surface">{plan.parts.length}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRanges('')}
            title="Reset selection"
            aria-label="Reset selection"
            className="rounded-xl bg-surface-container p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            <SvgIcon d={ic_restart_alt} size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Strategy */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={extract ? 'Pages to Extract' : 'Split Strategy'} icon={ic_account_tree}>
            {!extract && (
              <div
                role="radiogroup"
                aria-label="Split mode"
                className="grid grid-cols-2 gap-1 rounded-xl bg-surface-container-low p-1"
              >
                {MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-label-md transition-colors',
                      mode === m.id
                        ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface',
                    )}
                  >
                    <SvgIcon d={m.icon} size={16} />
                    {m.label}
                  </button>
                ))}
              </div>
            )}

            {(mode === 'ranges' || mode === 'extract') && (
              <>
                <TextSetting
                  label={mode === 'extract' ? 'Pages' : 'Ranges (one file per range)'}
                  value={ranges}
                  onChange={setRanges}
                  placeholder={count ? `e.g. 1-3, 5, 8-${count}` : 'e.g. 1-3, 5, 8-10'}
                  error={plan.error}
                  hint={
                    mode === 'extract'
                      ? 'Selected pages are saved into one new PDF.'
                      : 'Separate ranges with commas.'
                  }
                />
                {count > 0 && !plan.error && (
                  <div className="flex items-start gap-1.5 rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                    <SvgIcon d={ic_task_alt} size={18} className="text-tertiary" />
                    <span>
                      {pluralize(plan.parts.length, 'output document')} • {pluralize(selectedCount, 'page')}{' '}
                      selected
                      {count - selectedCount > 0 ? ` (${count - selectedCount} left out)` : ''}.
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <SectionLabel>Quick presets</SectionLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'All pages', value: '' },
                      {
                        label: 'Odd pages',
                        value: count
                          ? formatIndices(Array.from({ length: Math.ceil(count / 2) }, (_, i) => i * 2))
                          : '',
                      },
                      {
                        label: 'Even pages',
                        value:
                          count > 1
                            ? formatIndices(
                                Array.from({ length: Math.floor(count / 2) }, (_, i) => i * 2 + 1),
                              )
                            : '',
                      },
                      { label: 'First page', value: '1' },
                      { label: 'Last page', value: count ? String(count) : '' },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        disabled={!count}
                        onClick={() => setRanges(p.value)}
                        className="rounded-lg bg-surface-container-low px-2.5 py-1 text-label-sm text-on-surface transition-colors hover:bg-surface-container-high disabled:opacity-50"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {mode === 'every' && (
              <TextSetting
                type="number"
                min={1}
                label="Pages per file"
                value={every}
                onChange={setEvery}
                error={plan.error}
                hint={count ? `Creates ${plan.parts.length || '—'} files.` : undefined}
              />
            )}
            {mode === 'single' && (
              <p className="rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                Every page becomes its own PDF{count ? ` — ${pluralize(count, 'file')}` : ''}.
              </p>
            )}
            {mode === 'odd-even' && (
              <p className="rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex
                scans.
              </p>
            )}

            <div className="flex flex-col gap-1.5 pt-1">
              <TextSetting
                label="File naming"
                value={pattern}
                onChange={setPattern}
                hint={
                  <>
                    Tokens: {'{name}'} {'{n}'} {'{pages}'} — e.g.{' '}
                    <span className="font-mono">
                      {plan.parts[0]
                        ? partName(pattern, base, 0, plan.parts[0].pages, plan.parts.length)
                        : `${base}_part_01`}
                      .pdf
                    </span>
                  </>
                }
              />
            </div>
            <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-2">
              <span className="text-label-md font-semibold text-on-surface">Lossless extraction</span>
              <p className="text-body-sm text-on-surface-variant">
                Pages are copied as-is — fonts, images and colour profiles are preserved.
              </p>
            </div>
          </StudioPanel>
        </div>

        {/* Page inspector */}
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
          ) : (
            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-title-md text-on-surface">Page Layout Inspector</h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {editableSelection
                      ? 'Click pages to include or exclude them.'
                      : 'Preview of the files that will be created.'}
                  </p>
                </div>
                {editableSelection && count > 0 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setRanges('')}
                      className="rounded-lg px-2 py-1 text-label-sm text-on-surface hover:bg-surface-container-high"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const selected = new Set(partOf.keys());
                        const inverted = Array.from({ length: count }, (_, i) => i).filter(
                          (i) => !selected.has(i),
                        );
                        setRanges(inverted.length ? formatIndices(inverted) : '');
                      }}
                      className="rounded-lg px-2 py-1 text-label-sm text-on-surface hover:bg-surface-container-high"
                    >
                      Invert
                    </button>
                  </div>
                )}
              </div>
              {problem && <ErrorNotice message={problem} />}
              {plan.parts.length > 1 && (
                <ul className="flex flex-wrap gap-x-3 gap-y-1 rounded-xl bg-surface-container-low px-3 py-2 text-label-sm text-on-surface">
                  {plan.parts.slice(0, 8).map((p, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <span
                        className={cn('h-2.5 w-2.5 rounded-full', PART_ACCENTS[i % PART_ACCENTS.length].dot)}
                        aria-hidden="true"
                      />
                      Part {String(i + 1).padStart(2, '0')} ({formatIndices(p.pages)})
                    </li>
                  ))}
                  {plan.parts.length > 8 && (
                    <li className="text-on-surface-variant">+{plan.parts.length - 8} more</li>
                  )}
                </ul>
              )}
              {count > 0 && (
                <div className="max-h-[900px] overflow-y-auto pr-1">
                  <PageGrid
                    file={file.file}
                    pageCount={count}
                    onToggle={editableSelection ? togglePage : undefined}
                    tile={(i) => {
                      const part = partOf.get(i);
                      return {
                        selected: part !== undefined,
                        accent:
                          part !== undefined && plan.parts.length > 1
                            ? {
                                ...PART_ACCENTS[part % PART_ACCENTS.length],
                                label: `Part ${String(part + 1).padStart(2, '0')}`,
                              }
                            : undefined,
                      };
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Manifest */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={extract ? 'Output' : 'Extraction Manifest'}
            icon={ic_folder_zip}
            badge={
              plan.parts.length > 0 && !plan.error ? (
                <span className="flex items-center gap-1 text-label-sm text-tertiary">
                  <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" /> Ready
                </span>
              ) : undefined
            }
          >
            {plan.parts.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">
                {file
                  ? 'Choose pages to see the files that will be created.'
                  : 'Open a PDF to plan your split.'}
              </p>
            ) : (
              <ol className="flex max-h-[420px] flex-col gap-2 overflow-y-auto">
                {plan.parts.slice(0, 50).map((p, i) => (
                  <li key={i} className="flex flex-col gap-0.5 rounded-xl bg-surface-container-low p-2.5">
                    <span
                      className={cn(
                        'w-fit rounded px-1.5 py-0.5 text-label-sm font-semibold',
                        PART_ACCENTS[i % PART_ACCENTS.length].badge,
                      )}
                    >
                      Part {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate text-label-md font-semibold text-on-surface">
                      {partName(pattern, base, i, p.pages, plan.parts.length)}.pdf
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      {pluralize(p.pages.length, 'page')} ({formatIndices(p.pages)})
                    </span>
                  </li>
                ))}
                {plan.parts.length > 50 && (
                  <li className="text-body-sm text-on-surface-variant">
                    …and {plan.parts.length - 50} more files
                  </li>
                )}
              </ol>
            )}
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                title={
                  task.state.result.files.length > 1 ? 'Split complete — ZIP downloaded' : 'Your PDF is ready'
                }
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={split}
                disabled={!file || !count || !!plan.error || plan.parts.length === 0 || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md transition-all hover:bg-on-primary-fixed-variant disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SvgIcon d={ic_folder_zip} size={20} />
                {plan.parts.length > 1
                  ? `Split & Download ZIP (${plan.parts.length} PDFs)`
                  : extract
                    ? 'Extract & Download PDF'
                    : 'Split & Download PDF'}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
