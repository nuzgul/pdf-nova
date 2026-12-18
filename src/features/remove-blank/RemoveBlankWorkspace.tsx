'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useMemo, useState } from 'react';
import {
  ic_bar_chart,
  ic_delete_sweep,
  ic_description,
  ic_download,
  ic_filter_alt,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { PageGrid } from '@/features/workspace/PageGrid';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/remove-blank';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { formatIndices } from '@/lib/pdf/ranges';
import { openPdf } from '@/lib/pdf/render';
import { baseName, formatBytes } from '@/lib/utils/format';
import { inkCoverage } from './ink';

/** Threshold slider steps (fraction of page area covered by ink). */
const THRESHOLDS = [0.0002, 0.0005, 0.001, 0.0015, 0.0025, 0.004, 0.006, 0.008];
/** "0.020%" / "0.15%" (fr: "0,020 %"). */
const percent = (locale: string, v: number) => {
  const digits = v < 0.001 ? 3 : 2;
  return formatNumber(locale, v, {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
};

/** Remove Blank Pages — Stitch "Remove Blank Pages Quality Triage Studio" (33f43855eed14007adaed7017db0e0d5). */
export default function RemoveBlankWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('remove-blank', en);
  const pl = (message: Parameters<typeof plural>[1], n: number) => plural(locale, message, n);
  const pct = (v: number) => percent(locale, v);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [ink, setInk] = useState<(number | null)[]>([]);
  const [analysed, setAnalysed] = useState<{ file: File; edges: boolean } | null>(null);
  const [step, setStep] = useState(3);
  const [ignoreEdges, setIgnoreEdges] = useState(true);
  const [overrides, setOverrides] = useState<Map<number, boolean>>(new Map());
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const problem = fileProblem(file, m.workspace.sourceFile);
  const threshold = THRESHOLDS[step];

  // Measure ink coverage of every page (low-resolution render, sequential to stay responsive).
  useEffect(() => {
    if (!file || file.status !== 'ready' || !count) return;
    let cancelled = false;
    (async () => {
      const r = await openPdf(file.file);
      if (!r.ok) return;
      const values: (number | null)[] = Array(count).fill(null);
      for (let i = 0; i < count && !cancelled; i++) {
        try {
          const pageObj = await r.doc.getPage(i + 1);
          const base = pageObj.getViewport({ scale: 1 });
          const vp = pageObj.getViewport({ scale: 160 / base.width });
          const canvas = document.createElement('canvas');
          canvas.width = Math.ceil(vp.width);
          canvas.height = Math.ceil(vp.height);
          await pageObj.render({ canvas, viewport: vp }).promise;
          const img = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
          values[i] = inkCoverage(img.data, img.width, img.height, { ignoreEdges: ignoreEdges ? 0.04 : 0 });
          canvas.width = canvas.height = 0;
        } catch {
          values[i] = null;
        }
        if (i % 4 === 3 || i === count - 1) {
          if (!cancelled) setInk([...values]);
          await new Promise((res) => setTimeout(res, 0));
        }
      }
      if (!cancelled) setAnalysed({ file: file.file, edges: ignoreEdges });
    })();
    return () => {
      cancelled = true;
    };
  }, [file, count, ignoreEdges]);

  const analysing = !!file && !(analysed?.file === file.file && analysed.edges === ignoreEdges);
  const blank = useMemo(() => {
    const set = new Set<number>();
    ink.forEach((v, i) => {
      const auto = v !== null && v <= threshold;
      const override = overrides.get(i);
      if (override ?? auto) set.add(i);
    });
    return set;
  }, [ink, threshold, overrides]);
  const keep = Array.from({ length: count }, (_, i) => i).filter((i) => !blank.has(i));

  async function apply() {
    if (!file) return;
    await task.run(async (s, signal) => {
      if (!blank.size) throw new UserFacingError(t.steps.noneMarked);
      if (!keep.length) throw new UserFacingError(t.steps.allBlank);
      s(t.steps.reading);
      const bytes = await fileBytes(file.file);
      s(pl(t.steps.removing, blank.size));
      const out = await runPdfTask(
        'organize',
        bytes,
        keep.map((index) => ({ index })),
      );
      const checksum = await sha256Hex(out);
      const f = {
        name: outputName(`${baseName(file.file.name)}_${t.steps.suffixCleaned}`, 'pdf'),
        blob: pdfBlob(out),
        detail: pl(t.summary.pages, keep.length),
      };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum };
    });
  }

  function downloadLog() {
    const lines = [
      fmt(t.log.title, { name: file?.file.name ?? '' }),
      fmt(ignoreEdges ? t.log.thresholdEdges : t.log.threshold, { threshold: pct(threshold) }),
      '',
      [t.log.columnPage, t.log.columnInk, t.log.columnAction].join('\t'),
      ...Array.from(
        { length: count },
        (_, i) =>
          `${i + 1}\t${ink[i] === null || ink[i] === undefined ? t.log.notAvailable : pct(ink[i]!)}\t${blank.has(i) ? t.log.removed : t.log.kept}`,
      ),
    ];
    downloadBlob(
      new Blob([lines.join('\n')], { type: 'text/plain' }),
      outputName(`${file ? baseName(file.file.name) : t.steps.defaultName}_${t.steps.suffixLog}`, 'txt'),
    );
  }

  function reset() {
    task.reset();
    clear();
    setInk([]);
    setOverrides(new Map());
    setAnalysed(null);
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-3xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.detection.title} icon={ic_filter_alt}>
            <p className="text-body-sm text-on-surface-variant">{t.detection.intro}</p>
            <label className="flex flex-col gap-1">
              <span className="flex items-center justify-between text-label-md text-on-surface">
                {t.detection.threshold}
                <span className="rounded-lg bg-primary-fixed px-2 py-0.5 font-semibold text-primary">
                  {pct(threshold)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={THRESHOLDS.length - 1}
                value={step}
                onChange={(e) => setStep(Number(e.target.value))}
                className="accent-primary"
                aria-valuetext={pct(threshold)}
              />
              <span className="flex justify-between text-[0.6875rem] text-on-surface-variant">
                <span>{t.detection.strict}</span>
                <span>{t.detection.permissive}</span>
              </span>
            </label>
            <CheckboxSetting
              checked={ignoreEdges}
              onChange={setIgnoreEdges}
              title={t.detection.ignoreEdges}
              description={t.detection.ignoreEdgesHint}
            />
          </StudioPanel>
          <StudioPanel
            title={t.detection.resultTitle}
            icon={ic_bar_chart}
            badge={
              <span className="rounded bg-error-container px-2 py-0.5 text-label-sm font-semibold text-on-error-container">
                {pl(t.detection.blank, blank.size)}
              </span>
            }
          >
            <p className="text-body-sm text-on-surface-variant">
              {analysing
                ? fmt(t.detection.analysing, { done: ink.filter((v) => v !== null).length, total: count })
                : pl(t.detection.analysed, count)}
            </p>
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
                label={t.triage.choose}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : count > 0 ? (
            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-title-md text-on-surface">{t.triage.title}</h2>
                <span className="text-label-sm text-on-surface-variant">{t.triage.hint}</span>
              </div>
              <div className="max-h-[900px] overflow-y-auto pe-1">
                <PageGrid
                  file={file.file}
                  pageCount={count}
                  thumbWidth={130}
                  columns="grid-cols-2 sm:grid-cols-3 xl:grid-cols-4"
                  onToggle={(i) => setOverrides((m) => new Map(m).set(i, !blank.has(i)))}
                  tile={(i) => ({
                    selected: !blank.has(i),
                    caption: blank.has(i)
                      ? ink[i] != null
                        ? fmt(t.triage.removeCoverage, { coverage: pct(ink[i]!) })
                        : t.triage.remove
                      : undefined,
                    accent:
                      ink[i] != null
                        ? {
                            ring: 'ring-surface-container-high',
                            badge: 'bg-surface-container-low text-on-surface-variant',
                            label: fmt(t.triage.ink, { coverage: pct(ink[i]!) }),
                          }
                        : undefined,
                  })}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.summary.title} icon={ic_description}>
            <div className="flex items-center justify-between rounded-xl bg-surface-container-low p-3">
              <div>
                <SectionLabel>{t.summary.original}</SectionLabel>
                <p className="text-title-sm text-on-surface">{pl(t.summary.pages, count)}</p>
                <p className="text-label-sm text-on-surface-variant">
                  {file ? formatBytes(file.file.size, locale) : '—'}
                </p>
              </div>
              <span aria-hidden="true">→</span>
              <div className="text-end">
                <SectionLabel className="text-tertiary">{t.summary.cleaned}</SectionLabel>
                <p className="text-title-sm text-tertiary">{pl(t.summary.pages, keep.length)}</p>
              </div>
            </div>
            {blank.size > 0 && (
              <div className="flex flex-col gap-1.5">
                <SectionLabel>{t.summary.toRemove}</SectionLabel>
                <p className="rounded-lg bg-error-container/40 px-2 py-1.5 text-label-md text-on-error-container">
                  {formatIndices([...blank])}
                </p>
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
                onClick={apply}
                disabled={!blank.size || analysing || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_delete_sweep} size={20} />
                {pl(t.summary.run, blank.size)}
              </button>
            )}
            <button
              type="button"
              onClick={downloadLog}
              disabled={!count || analysing}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2.5 text-label-md font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-50"
            >
              <SvgIcon d={ic_download} size={18} /> {t.summary.downloadLog}
            </button>
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
