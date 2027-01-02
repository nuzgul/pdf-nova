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
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/split';
import { fmtNodes } from '@/i18n/nodes';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex, zipFiles } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';
import { partName, planSplit, type SplitMode } from './split-plan';

const MODES = [
  { id: 'ranges', icon: ic_book_2 },
  { id: 'every', icon: ic_menu_book },
  { id: 'single', icon: ic_content_cut },
  { id: 'odd-even', icon: ic_tune },
] as const satisfies readonly { id: Exclude<SplitMode, 'extract'>; icon: string }[];

/**
 * Split PDF and Extract PDF Pages — Stitch "Split & Range Extraction Studio"
 * (fda0cad6e5ad4ca4903cee63d5d65ef0).
 */
export default function SplitWorkspace({ slug, accept }: WorkspaceProps) {
  const extract = slug === 'extract-pdf-pages';
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('split', en);
  const errors = useScopedMessages('errors');
  const pl = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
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
  const defaultPattern = extract ? t.strategy.patternExtract : t.strategy.patternSplit;
  const [pattern, setPattern] = useState(defaultPattern);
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
  const base = file ? baseName(file.file.name) : t.strategy.defaultName;
  const problem = fileProblem(file, m.workspace.sourceFile);
  const planError = plan.error ? errorText(plan.error, errors, locale) : null;
  const editableSelection = mode === 'ranges' || mode === 'extract';
  const modeLabels = {
    ranges: t.strategy.modeRanges,
    every: t.strategy.modeEvery,
    single: t.strategy.modeBurst,
    'odd-even': t.strategy.modeOddEven,
  } as const;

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
    await task.run(async (step, signal) => {
      if (plan.error) throw plan.error;
      if (plan.parts.length === 0) throw new UserFacingError(t.steps.noPages);
      step(t.steps.reading);
      const bytes = await fileBytes(file.file);
      step(plan.parts.length === 1 ? t.steps.extracting : pl(t.steps.creating, plan.parts.length));
      const outputs = await runPdfTask(
        'split',
        bytes,
        plan.parts.map((p) => p.pages),
      );
      if (signal.aborted) return undefined as never;
      const used = new Set<string>();
      const named = outputs.map((out, i) => {
        const first = outputName(
          partName(pattern, base, i, plan.parts[i].pages, plan.parts.length, defaultPattern),
          'pdf',
          `${base}_${i + 1}`,
        );
        // A pattern without {n}/{pages} repeats the name: add " (2)" like zipFiles does.
        let name = first;
        for (let n = 2; used.has(name); n++) name = first.replace(/(\.[^.]+)?$/, ` (${n})$1`);
        used.add(name);
        return { name, bytes: out, detail: pl(t.manifest.pages, plan.parts[i].pages.length) };
      });
      if (named.length === 1) {
        const checksum = await sha256Hex(named[0].bytes);
        const f = { name: named[0].name, blob: pdfBlob(named[0].bytes), detail: named[0].detail };
        if (signal.aborted) return undefined as never;
        downloadBlob(f.blob, f.name);
        return { files: [f], checksum };
      }
      step(t.steps.packing);
      const results = named.map((n) => ({ name: n.name, blob: pdfBlob(n.bytes), detail: n.detail }));
      const zip = await zipFiles(named.map((n) => ({ name: n.name, bytes: n.bytes })));
      const zipName = outputName(`${base}_${t.strategy.suffixZip}`, 'zip');
      if (signal.aborted) return undefined as never;
      downloadBlob(zip, zipName);
      return {
        files: [{ name: zipName, blob: zip, detail: pl(t.steps.zipDetail, named.length) }, ...results],
      };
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
        <div className="max-w-3xl min-w-0 flex-1">
          {file && <SourceFileCard file={file} onRemove={reset} />}
        </div>
        <div className="flex items-center gap-2 self-start xl:self-center">
          <div className="flex items-center gap-3 rounded-xl bg-surface-container-lowest px-3 py-1.5 shadow-sm">
            <div className="flex flex-col">
              <SectionLabel>{t.header.selectedPages}</SectionLabel>
              <span className="text-title-sm font-semibold text-primary">
                {fmt(t.header.selectedOfTotal, { selected: selectedCount, total: count })}
              </span>
            </div>
            <div className="h-7 w-px bg-surface-container" aria-hidden="true" />
            <div className="flex flex-col">
              <SectionLabel>{t.header.outputFiles}</SectionLabel>
              <span className="text-title-sm font-semibold text-on-surface">{plan.parts.length}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setRanges('')}
            title={t.header.resetSelection}
            aria-label={t.header.resetSelection}
            className="rounded-xl bg-surface-container p-1.5 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
          >
            <SvgIcon d={ic_restart_alt} size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Strategy */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={extract ? t.strategy.titleExtract : t.strategy.titleSplit}
            icon={ic_account_tree}
          >
            {!extract && (
              <div
                role="radiogroup"
                aria-label={t.strategy.modeLabel}
                className="grid grid-cols-2 gap-1 rounded-xl bg-surface-container-low p-1"
              >
                {MODES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === option.id}
                    onClick={() => setMode(option.id)}
                    className={cn(
                      'flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-label-md transition-colors',
                      mode === option.id
                        ? 'bg-surface-container-lowest font-semibold text-primary shadow-sm'
                        : 'text-on-surface-variant hover:text-on-surface',
                    )}
                  >
                    <SvgIcon d={option.icon} size={16} />
                    {modeLabels[option.id]}
                  </button>
                ))}
              </div>
            )}

            {(mode === 'ranges' || mode === 'extract') && (
              <>
                <TextSetting
                  label={mode === 'extract' ? t.strategy.pages : t.strategy.ranges}
                  value={ranges}
                  onChange={setRanges}
                  placeholder={
                    count ? fmt(t.strategy.placeholder, { last: count }) : t.strategy.placeholderEmpty
                  }
                  error={planError}
                  hint={mode === 'extract' ? t.strategy.hintExtract : t.strategy.hintSplit}
                />
                {count > 0 && !plan.error && (
                  <div className="flex items-start gap-1.5 rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                    <SvgIcon d={ic_task_alt} size={18} className="text-tertiary" />
                    <span>
                      {count - selectedCount > 0
                        ? fmt(t.strategy.summaryLeftOut, {
                            documents: pl(t.strategy.documents, plan.parts.length),
                            pages: pl(t.strategy.pagesSelected, selectedCount),
                            leftOut: pl(t.strategy.leftOut, count - selectedCount),
                          })
                        : fmt(t.strategy.summary, {
                            documents: pl(t.strategy.documents, plan.parts.length),
                            pages: pl(t.strategy.pagesSelected, selectedCount),
                          })}
                    </span>
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <SectionLabel>{t.strategy.presets}</SectionLabel>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: t.strategy.presetAll, value: '' },
                      {
                        label: t.strategy.presetOdd,
                        value: count
                          ? formatIndices(Array.from({ length: Math.ceil(count / 2) }, (_, i) => i * 2))
                          : '',
                      },
                      {
                        label: t.strategy.presetEven,
                        value:
                          count > 1
                            ? formatIndices(
                                Array.from({ length: Math.floor(count / 2) }, (_, i) => i * 2 + 1),
                              )
                            : '',
                      },
                      { label: t.strategy.presetFirst, value: '1' },
                      { label: t.strategy.presetLast, value: count ? String(count) : '' },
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
                label={t.strategy.pagesPerFile}
                value={every}
                onChange={setEvery}
                error={planError}
                hint={count && plan.parts.length ? pl(t.strategy.createsFiles, plan.parts.length) : undefined}
              />
            )}
            {mode === 'single' && (
              <p className="rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                {count
                  ? fmt(t.strategy.burstCount, { files: pl(t.strategy.burstFiles, count) })
                  : t.strategy.burst}
              </p>
            )}
            {mode === 'odd-even' && (
              <p className="rounded-xl bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
                {t.strategy.oddEven}
              </p>
            )}

            <div className="flex flex-col gap-1.5 pt-1">
              <TextSetting
                label={t.strategy.naming}
                value={pattern}
                onChange={setPattern}
                hint={fmtNodes(t.strategy.namingHint, {
                  tokens: '{name} {n} {pages}',
                  example: (
                    <span className="font-mono">
                      {plan.parts[0]
                        ? partName(pattern, base, 0, plan.parts[0].pages, plan.parts.length, defaultPattern)
                        : partName(defaultPattern, base, 0, [], 1)}
                      .pdf
                    </span>
                  ),
                })}
              />
            </div>
            <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-2">
              <span className="text-label-md font-semibold text-on-surface">{t.strategy.lossless}</span>
              <p className="text-body-sm text-on-surface-variant">{t.strategy.losslessHint}</p>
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
                label={t.inspector.choose}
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
                  <h2 className="text-title-md text-on-surface">{t.inspector.title}</h2>
                  <p className="text-body-sm text-on-surface-variant">
                    {editableSelection ? t.inspector.hintEditable : t.inspector.hintPreview}
                  </p>
                </div>
                {editableSelection && count > 0 && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setRanges('')}
                      className="rounded-lg px-2 py-1 text-label-sm text-on-surface hover:bg-surface-container-high"
                    >
                      {t.inspector.selectAll}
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
                      {t.inspector.invert}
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
                      {fmt(t.inspector.partRange, {
                        n: String(i + 1).padStart(2, '0'),
                        pages: formatIndices(p.pages),
                      })}
                    </li>
                  ))}
                  {plan.parts.length > 8 && (
                    <li className="text-on-surface-variant">
                      {pl(t.inspector.moreParts, plan.parts.length - 8)}
                    </li>
                  )}
                </ul>
              )}
              {count > 0 && (
                <div className="max-h-[900px] overflow-y-auto pe-1">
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
                                label: fmt(t.inspector.part, { n: String(part + 1).padStart(2, '0') }),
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
            title={extract ? t.manifest.titleExtract : t.manifest.titleSplit}
            icon={ic_folder_zip}
            badge={
              plan.parts.length > 0 && !plan.error ? (
                <span className="flex items-center gap-1 text-label-sm text-tertiary">
                  <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" /> {t.manifest.ready}
                </span>
              ) : undefined
            }
          >
            {plan.parts.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">
                {file ? t.manifest.emptyWithFile : t.manifest.emptyNoFile}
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
                      {fmt(t.inspector.part, { n: String(i + 1).padStart(2, '0') })}
                    </span>
                    <span className="truncate text-label-md font-semibold text-on-surface">
                      {partName(pattern, base, i, p.pages, plan.parts.length, defaultPattern)}.pdf
                    </span>
                    <span className="text-body-sm text-on-surface-variant">
                      {fmt(t.manifest.pagesList, {
                        pages: pl(t.manifest.pages, p.pages.length),
                        list: formatIndices(p.pages),
                      })}
                    </span>
                  </li>
                ))}
                {plan.parts.length > 50 && (
                  <li className="text-body-sm text-on-surface-variant">
                    {pl(t.manifest.moreFiles, plan.parts.length - 50)}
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
                title={task.state.result.files.length > 1 ? t.manifest.resultZip : t.manifest.resultPdf}
                files={task.state.result.files}
                // With several parts the first entry is the ZIP: offer only it to cloud drives.
                driveFiles={task.state.result.files.slice(0, 1)}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={split}
                disabled={!file || !count || !!plan.error || plan.parts.length === 0 || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md transition hover:bg-on-primary-fixed-variant disabled:cursor-not-allowed disabled:opacity-50"
              >
                <SvgIcon d={ic_folder_zip} size={20} />
                {plan.parts.length > 1
                  ? pl(t.manifest.runZip, plan.parts.length)
                  : extract
                    ? t.manifest.runExtract
                    : t.manifest.runSplit}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
