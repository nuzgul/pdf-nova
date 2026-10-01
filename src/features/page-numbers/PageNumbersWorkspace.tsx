'use client';

import { HeaderFooterControls } from './HeaderFooterControls';
import { ObjectShape } from '@/features/editor/ObjectShape';
import { emptyZones, headerFooterObjects, type HeaderFooterSettings } from '@/lib/pdf/header-footer';
import { commitActiveDocument, useDocumentChanges } from '@/lib/files/document-session';
import { openPdf } from '@/lib/pdf/render';
import { useEffect, useRef, useState } from 'react';
import {
  ic_format_list_numbered,
  ic_grid_view,
  ic_south,
  ic_south_east,
  ic_south_west,
  ic_north,
  ic_north_east,
  ic_north_west,
  ic_text_fields,
  ic_title,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { STAMP_FONT, StampPreview } from '@/features/workspace/StampPreview';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask, runPdfTaskWithProgress } from '@/lib/pdf/client';
import { MM_TO_PT } from '@/lib/pdf/geometry';
import type { Position } from '@/lib/pdf/ops';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

const ANCHORS: { id: Position; label: string; d: string }[] = [
  { id: 'top-left', label: 'Top left', d: ic_north_west },
  { id: 'top-center', label: 'Top centre', d: ic_north },
  { id: 'top-right', label: 'Top right', d: ic_north_east },
  { id: 'bottom-left', label: 'Bottom left', d: ic_south_west },
  { id: 'bottom-center', label: 'Bottom centre', d: ic_south },
  { id: 'bottom-right', label: 'Bottom right', d: ic_south_east },
];

const PATTERNS = ['Page {n} of {total}', '{n} / {total}', '— {n} —', 'Page {n}', '{n}'];

const COLORS: { label: string; rgb: [number, number, number]; css: string }[] = [
  { label: 'Graphite', rgb: [0.2, 0.2, 0.25], css: 'rgb(51,51,64)' },
  { label: 'Black', rgb: [0, 0, 0], css: '#000' },
  { label: 'Indigo', rgb: [0.31, 0.27, 0.9], css: '#4f46e5' },
  { label: 'Grey', rgb: [0.47, 0.46, 0.53], css: '#777587' },
];

function fill(template: string, n: number, total: number) {
  return template
    .replaceAll('{n}', String(n))
    .replaceAll('{total}', String(total))
    .replaceAll('{date}', new Date().toISOString().slice(0, 10));
}

/** Add Page Numbers — Stitch "Page Numbers & Header/Footer Studio" (b5581365d7fe4d1696c307b6ede0e247). */
export default function PageNumbersWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [position, setPosition] = useState<Position>('bottom-center');
  const [pattern, setPattern] = useState(PATTERNS[0]);
  const [startAt, setStartAt] = useState('1');
  const [firstPage, setFirstPage] = useState('1');
  const [fontSize, setFontSize] = useState('11');
  const [marginMm, setMarginMm] = useState('10');
  const [color, setColor] = useState(0);
  const [headerLeft, setHeaderLeft] = useState('');
  const [headerRight, setHeaderRight] = useState('');
  const [page, setPage] = useState(0);
  const [advanced, setAdvanced] = useState(false);
  const previewArea = useRef<HTMLDivElement>(null);
  const [settings, setSettings] = useState<HeaderFooterSettings>(() => ({
    zones: emptyZones(),
    firstZones: emptyZones(),
    differentFirst: false,
    margin: 28,
    range: '',
    parity: 'all',
    divider: false,
    filename: '',
    title: '',
    date: new Date().toISOString().slice(0, 10),
    time: new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(new Date()),
  }));
  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let active = true;
    void openPdf(file.file)
      .then(async (result) => {
        if (!result.ok) return;
        const metadata = await result.doc.getMetadata();
        const title = (metadata.info as { Title?: string }).Title;
        if (active && title) setSettings((s) => ({ ...s, title: s.title || title }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [file]);
  const [changed, setChanged] = useState(false);
  const [savedState, setSavedState] = useState<string | null>(null);
  const currentState = JSON.stringify(
    {
      advanced,
      settings,
      position,
      pattern,
      startAt,
      firstPage,
      fontSize,
      marginMm,
      color,
      headerLeft,
      headerRight,
    },
    (_key, value) => (value instanceof Uint8Array ? value.byteLength : value),
  );
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const problem = fileProblem(file);

  const first = Math.min(Math.max(1, Number(firstPage) || 1), Math.max(1, count)) - 1;
  const start = Number.isFinite(Number(startAt)) ? Math.trunc(Number(startAt)) : 1;
  const size = Math.min(72, Math.max(6, Number(fontSize) || 11));
  const margin = Math.min(100, Math.max(0, Number(marginMm) || 0)) * MM_TO_PT;
  const total = count - first + start - 1;

  async function apply(continueOnly = false) {
    if (!file) return;
    const result = await task.run(async (step, signal) => {
      if (!advanced && !pattern.includes('{n}'))
        throw new UserFacingError('The numbering pattern must include {n}.');
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step('Adding page numbers…');
      const out = advanced
        ? await runPdfTaskWithProgress(
            'headerFooter',
            [bytes, structuredClone({ ...settings, filename: file.file.name })],
            (done, total) => step(`Exporting PDF: ${done} / ${total} pages`),
          )
        : await runPdfTask('pageNumbers', bytes, {
            position,
            format: pattern,
            startAt: start,
            firstPage: first,
            fontSize: size,
            margin,
            color: COLORS[color].rgb,
            extraTexts: [
              { text: headerLeft, position: 'top-left' },
              { text: headerRight, position: 'top-right' },
            ],
          });
      const checksum = await sha256Hex(out);
      const f = { name: outputName(`${baseName(file.file.name)}_numbered`, 'pdf'), blob: pdfBlob(out) };
      if (!signal.aborted) {
        await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
        if (!continueOnly) downloadBlob(f.blob, f.name);
      }
      return { files: [f], checksum };
    });
    if (result) setSavedState(currentState);
    return Boolean(result);
  }
  useDocumentChanges({
    dirty: Boolean(file) && changed && currentState !== savedState,
    save: async () => Boolean(await apply(true)),
  });

  function reset() {
    task.reset();
    clear();
    setPage(0);
    setChanged(false);
  }

  const stamp = (text: string, pos: Position, scale: number) => {
    const [v, h] = pos.split('-');
    return (
      <span
        key={pos + text}
        className="absolute whitespace-nowrap"
        style={{
          fontFamily: STAMP_FONT,
          fontSize: size * scale,
          lineHeight: 1,
          color: COLORS[color].css,
          [v === 'top' ? 'top' : 'bottom']: margin * scale,
          ...(h === 'left'
            ? { left: margin * scale }
            : h === 'right'
              ? { right: margin * scale }
              : { left: '50%', transform: 'translateX(-50%)' }),
        }}
      >
        {text}
      </span>
    );
  };

  return (
    <div
      className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6"
      onChangeCapture={() => {
        if (file) setChanged(true);
      }}
    >
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          aria-pressed={!advanced}
          className="rounded-lg bg-surface-container-lowest px-3 py-2"
          onClick={() => setAdvanced(false)}
        >
          Page Numbers
        </button>
        <button
          type="button"
          aria-pressed={advanced}
          className="rounded-lg bg-surface-container-lowest px-3 py-2"
          onClick={() => setAdvanced(true)}
        >
          Header &amp; Footer
        </button>
      </div>
      {file && (
        <div className="mb-4 max-w-xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          {advanced ? (
            <StudioPanel title="Header & Footer">
              <HeaderFooterControls
                settings={settings}
                onChange={(next) => {
                  setSettings(next);
                  setChanged(true);
                }}
                onFocus={(side) => {
                  const el = previewArea.current;
                  if (el) el.scrollTo({ top: side === 'top' ? 0 : el.scrollHeight, behavior: 'smooth' });
                }}
              />
            </StudioPanel>
          ) : (
            <>
              <StudioPanel
                title="Placement"
                icon={ic_grid_view}
                badge={
                  <span className="rounded bg-primary-fixed px-2 py-0.5 text-label-sm text-primary">
                    {ANCHORS.find((a) => a.id === position)?.label}
                  </span>
                }
              >
                <div
                  role="radiogroup"
                  aria-label="Position"
                  className="grid grid-cols-3 gap-2 rounded-xl bg-surface-container-low p-2"
                >
                  {ANCHORS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      role="radio"
                      aria-checked={position === a.id}
                      aria-label={a.label}
                      onClick={() => setPosition(a.id)}
                      className={cn(
                        'flex flex-col items-center gap-0.5 rounded-lg py-2 text-[11px] transition-colors',
                        position === a.id
                          ? 'bg-primary-container text-on-primary'
                          : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container',
                      )}
                    >
                      <SvgIcon d={a.d} size={18} />
                      {a.label.replace('Top ', 'T ').replace('Bottom ', 'B ')}
                    </button>
                  ))}
                </div>
              </StudioPanel>
              <StudioPanel title="Numbering" icon={ic_format_list_numbered}>
                <div role="radiogroup" aria-label="Numbering pattern" className="flex flex-col gap-1.5">
                  <SectionLabel>Pattern</SectionLabel>
                  {PATTERNS.map((p) => (
                    <label
                      key={p}
                      className={cn(
                        'flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                        pattern === p
                          ? 'bg-primary-fixed/50 font-semibold text-primary'
                          : 'bg-surface-container-low text-on-surface',
                      )}
                    >
                      <span className="flex items-center gap-2 text-label-md">
                        <input
                          type="radio"
                          name="pattern"
                          checked={pattern === p}
                          onChange={() => setPattern(p)}
                          className="accent-primary"
                        />
                        {p.replace('{total}', '{p}')}
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-variant">{fill(p, 4, 48)}</span>
                    </label>
                  ))}
                </div>
                <TextSetting
                  label="Custom pattern"
                  value={pattern}
                  onChange={setPattern}
                  hint="Tokens: {n}, {total}, {date}"
                />
                <div className="grid grid-cols-2 gap-2">
                  <TextSetting type="number" label="Start counter at" value={startAt} onChange={setStartAt} />
                  <TextSetting
                    type="number"
                    label="Start on page"
                    value={firstPage}
                    onChange={setFirstPage}
                    min={1}
                    max={count || undefined}
                  />
                </div>
                {first > 0 && (
                  <p className="text-body-sm text-tertiary">Pages 1–{first} are left without numbers.</p>
                )}
              </StudioPanel>
              <StudioPanel title="Typography" icon={ic_title}>
                <div className="grid grid-cols-2 gap-2">
                  <TextSetting
                    type="number"
                    label="Font size"
                    value={fontSize}
                    onChange={setFontSize}
                    suffix="pt"
                    min={6}
                    max={72}
                  />
                  <TextSetting
                    type="number"
                    label="Margin"
                    value={marginMm}
                    onChange={setMarginMm}
                    suffix="mm"
                    min={0}
                    max={100}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <span className="text-label-md font-medium text-on-surface">Colour</span>
                  <div role="radiogroup" aria-label="Colour" className="flex gap-2">
                    {COLORS.map((c, i) => (
                      <button
                        key={c.label}
                        type="button"
                        role="radio"
                        aria-checked={color === i}
                        aria-label={c.label}
                        onClick={() => setColor(i)}
                        className={cn(
                          'h-8 w-8 rounded-full ring-offset-2',
                          color === i && 'ring-2 ring-primary-container',
                        )}
                        style={{ background: c.css }}
                      />
                    ))}
                  </div>
                </div>
              </StudioPanel>
            </>
          )}
        </div>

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
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : count > 0 ? (
            <div
              ref={previewArea}
              className="max-h-[75vh] overflow-auto rounded-xl bg-surface-container-lowest p-3 shadow-sm"
            >
              <StampPreview file={file.file} pageCount={count} page={page} onPageChange={setPage}>
                {({ scale, widthPt, heightPt }) =>
                  advanced ? (
                    (() => {
                      try {
                        return (
                          <svg
                            viewBox={`0 0 ${widthPt} ${heightPt}`}
                            className="absolute inset-0 h-full w-full"
                          >
                            {headerFooterObjects(
                              { ...settings, filename: file.file.name },
                              page,
                              count,
                              widthPt,
                              heightPt,
                            ).map((o) => (
                              <ObjectShape key={o.id} o={o} />
                            ))}
                          </svg>
                        );
                      } catch {
                        return null;
                      }
                    })()
                  ) : page >= first ? (
                    <>
                      {stamp(fill(pattern, page - first + start, total), position, scale)}
                      {headerLeft && stamp(fill(headerLeft, page - first + start, total), 'top-left', scale)}
                      {headerRight &&
                        stamp(fill(headerRight, page - first + start, total), 'top-right', scale)}
                    </>
                  ) : null
                }
              </StampPreview>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          {!advanced && (
            <StudioPanel title="Header text" icon={ic_text_fields}>
              <TextSetting
                label="Top left"
                value={headerLeft}
                onChange={setHeaderLeft}
                placeholder="e.g. Q4 Financial Report"
              />
              <TextSetting
                label="Top right"
                value={headerRight}
                onChange={setHeaderRight}
                placeholder="e.g. Confidential — {date}"
                hint="Also supports {n}, {total} and {date}."
              />
            </StudioPanel>
          )}
          <StudioPanel title="Export">
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              Numbers are added as real text on top of your pages. The original content is not changed.
            </p>
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' && savedState === currentState ? (
              <ResultCard
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={() => void apply()}
                disabled={!count || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_format_list_numbered} size={20} />
                {advanced ? 'Apply Header & Footer & Download' : 'Add Page Numbers & Download'}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
