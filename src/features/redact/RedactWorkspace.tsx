'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  ic_check_circle,
  ic_chevron_left,
  ic_chevron_right,
  ic_delete_sweep,
  ic_info,
  ic_manage_search,
  ic_policy,
  ic_search,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting, Segmented } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { UserFacingError, useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/redact';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { runPdfTask } from '@/lib/pdf/client';
import { openPdf } from '@/lib/pdf/render';
import {
  buildPageText,
  findPhrase,
  matchBoxes,
  PRESETS,
  snippet,
  type PositionedText,
  type Preset,
  type Rect,
  type TextMatch,
} from '@/lib/redact/find';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';
import { flattenPage, measureText, positionedText, remainingText } from './page-data';
import { RedactStage, type Mark } from './RedactStage';

interface Hit {
  id: string;
  page: number;
  value: string;
  context: string;
  boxes: Rect[];
  checked: boolean;
}

interface Outcome {
  files: ResultFile[];
  checksum: string;
  pages: number[];
  /** Search terms still present on pages that were not redacted. */
  leftovers: { value: string; pages: number[] }[];
}

let seq = 0;
const uid = () => `m${Date.now().toString(36)}${(seq++).toString(36)}`;

/**
 * Redact PDF — permanent removal. Pages with marks are re-rendered with the
 * marked areas painted black and replace the originals, so hidden text,
 * images and vectors under the marks are deleted, not covered. The output is
 * checked for leftover text before it is offered. Adapted from Stitch
 * "Redact & Sanitize Privacy Studio" (compliance badges and telemetry omitted).
 */
export default function RedactWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale, m: client } = useI18n();
  const t = useWorkspaceMessages('redact', en);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file, client.workspace.sourceFile);
  const [doc, setDoc] = useState<{ file: File; doc: PDFDocumentProxy } | null>(null);
  const [active, setActive] = useState(0);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [hits, setHits] = useState<Hit[] | null>(null);
  const [searching, setSearching] = useState<string | null>(null);
  const [dpi, setDpi] = useState<'150' | '200' | '300'>('200');
  const [removeMetadata, setRemoveMetadata] = useState(true);
  const searchGeneration = useRef(0);
  useEffect(
    () => () => {
      searchGeneration.current++;
    },
    [],
  );
  const textCache = useRef(new Map<number, PositionedText[]>());
  const task = useTask<Outcome>();
  const pdf = doc && doc.file === file?.file ? doc.doc : null;
  const count = pdf?.numPages ?? 0;

  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    textCache.current = new Map();
    openPdf(file.file).then((r) => {
      if (!cancelled && r.ok) setDoc({ file: file.file, doc: r.doc });
    });
    return () => {
      cancelled = true;
    };
  }, [file]);

  // Delete / Backspace removes the selected mark (outside text fields).
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, textarea')) return;
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        setMarks((list) => list.filter((m) => m.id !== selected));
        setSelected(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const markedPages = useMemo(() => [...new Set(marks.map((m) => m.page))].sort((a, b) => a - b), [marks]);

  async function search(label: string, find: (text: string) => TextMatch[]) {
    if (!pdf) return;
    const generation = ++searchGeneration.current;
    const found: Hit[] = [];
    for (let i = 0; i < pdf.numPages; i++) {
      if (generation !== searchGeneration.current) return;
      setSearching(fmt(t.find.searching, { label, page: i + 1, total: pdf.numPages }));
      let items = textCache.current.get(i);
      if (!items) {
        items = await positionedText(pdf, i);
        textCache.current.set(i, items);
        if (textCache.current.size > 24) textCache.current.delete(textCache.current.keys().next().value!);
      }
      const page = buildPageText(items);
      for (const match of find(page.text)) {
        found.push({
          id: uid(),
          page: i,
          value: match.value,
          context: snippet(page.text, match),
          boxes: matchBoxes(match, items, page, measureText),
          checked: true,
        });
      }
    }
    if (generation !== searchGeneration.current) return;
    setSearching(null);
    setHits(found);
  }

  function markChecked() {
    if (!hits) return;
    const added: Mark[] = hits
      .filter((h) => h.checked)
      .flatMap((h) => h.boxes.map((rect) => ({ id: uid(), page: h.page, rect, label: h.value })));
    if (!added.length) return;
    setMarks((list) => [...list, ...added]);
    setHits(null);
    setActive(added[0].page);
  }

  const markSessionSaved = useOperationSession(
    JSON.stringify({ marks, dpi, removeMetadata }),
    Boolean(file),
    () => apply(),
  );

  async function apply() {
    if (!file || !pdf) return;
    await task.run(async (step, signal) => {
      if (!marks.length) throw new UserFacingError(t.steps.noMarks);
      const pages = [];
      for (const [k, index] of markedPages.entries()) {
        if (signal.aborted) throw new DOMException('Cancelled', 'AbortError');
        step(fmt(t.steps.flattening, { page: index + 1, index: k + 1, total: markedPages.length }));
        const rects = marks.filter((m) => m.page === index).map((m) => m.rect);
        pages.push(await flattenPage(pdf, index, rects, Number(dpi)));
      }
      step(t.steps.rebuilding);
      const bytes = new Uint8Array(await file.file.arrayBuffer());
      const out = await runPdfTask('redact', bytes, pages, { removeMetadata });

      step(t.steps.checking);
      const check = await openPdf(new Blob([out as BlobPart], { type: 'application/pdf' }));
      if (!check.ok) throw new UserFacingError(t.steps.verifyFailed);
      const leftovers: Outcome['leftovers'] = [];
      try {
        const left = await remainingText(check.doc, markedPages);
        if ([...left.values()].some((n) => n > 0)) throw new UserFacingError(t.steps.textLeft);
        // Marked search terms that still appear on pages you did not redact.
        const values = [...new Set(marks.map((m) => m.label).filter((v): v is string => Boolean(v)))];
        if (values.length) {
          const texts: string[] = [];
          for (let i = 0; i < check.doc.numPages; i++)
            texts.push(buildPageText(await positionedText(check.doc, i)).text);
          for (const value of values) {
            const pagesWith = texts.flatMap((t, i) => (findPhrase(t, value).length ? [i] : []));
            if (pagesWith.length) leftovers.push({ value, pages: pagesWith });
          }
        }
      } finally {
        await check.doc.loadingTask.destroy();
      }

      const name = outputName(`${baseName(file.file.name)}_redacted`, 'pdf');
      const blob = pdfBlob(out);
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([blob], name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(blob, name);
      return {
        files: [{ name, blob, detail: plural(locale, t.steps.redactedDetail, markedPages.length) }],
        checksum: await sha256Hex(out),
        pages: markedPages,
        leftovers,
      };
    });
  }

  function reset() {
    task.reset();
    clear();
    setMarks([]);
    setHits(null);
    setSelected(null);
    setActive(0);
    setDoc(null);
  }

  const done = task.state.status === 'done' ? task.state.result : null;
  const checkedCount = hits?.filter((h) => h.checked).length ?? 0;

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setMarks([]);
                setSelected(null);
              }}
              disabled={!marks.length || task.running}
              className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-2 text-label-md font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-50"
            >
              <SvgIcon d={ic_delete_sweep} size={18} /> {t.toolbar.clearAll}
            </button>
            <button
              type="button"
              onClick={apply}
              disabled={!marks.length || task.running || !pdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-error px-4 py-2 text-label-md font-semibold text-on-error shadow-sm hover:opacity-90 disabled:opacity-50"
            >
              <SvgIcon d={ic_policy} size={18} />{' '}
              {marks.length ? plural(locale, t.toolbar.applyPages, markedPages.length) : t.toolbar.apply}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title={t.find.title} icon={ic_manage_search}>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim())
                  void search(fmt(t.find.quoted, { text: query.trim() }), (text) => findPhrase(text, query));
              }}
            >
              <label htmlFor="redact-query" className="sr-only">
                {t.find.label}
              </label>
              <input
                id="redact-query"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.find.placeholder}
                className="h-10 min-w-0 flex-1 rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface focus:bg-surface-container-lowest"
              />
              <button
                type="submit"
                disabled={!pdf || !query.trim() || Boolean(searching)}
                className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 text-label-md font-semibold text-on-primary disabled:opacity-50"
              >
                <SvgIcon d={ic_search} size={18} /> {t.find.button}
              </button>
            </form>
            <SectionLabel>{t.find.detect}</SectionLabel>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(PRESETS) as Preset[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  disabled={!pdf || Boolean(searching)}
                  onClick={() => void search(t.find.presets[key], PRESETS[key].find)}
                  className="rounded-full bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface hover:bg-surface-container-high disabled:opacity-50"
                >
                  {t.find.presets[key]}
                </button>
              ))}
            </div>
            {searching && (
              <ProcessingNotice
                step={searching}
                onCancel={() => {
                  searchGeneration.current++;
                  setSearching(null);
                }}
              />
            )}
            {hits && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <SectionLabel>{plural(locale, t.find.matches, hits.length)}</SectionLabel>
                  {hits.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHits((h) => h && h.map((x) => ({ ...x, checked: !h.every((y) => y.checked) })))
                      }
                      className="text-label-sm font-semibold text-primary"
                    >
                      {hits.every((h) => h.checked) ? t.find.selectNone : t.find.selectAll}
                    </button>
                  )}
                </div>
                {hits.length === 0 ? (
                  <p className="text-body-sm text-on-surface-variant">{t.find.nothingFound}</p>
                ) : (
                  <ul
                    aria-label={t.find.listLabel}
                    className="flex max-h-72 flex-col gap-1.5 overflow-y-auto pe-1"
                  >
                    {hits.map((h) => (
                      <li key={h.id}>
                        <label className="flex cursor-pointer items-start gap-2 rounded-lg bg-surface-container-low p-2 text-body-sm">
                          <input
                            type="checkbox"
                            checked={h.checked}
                            onChange={(e) =>
                              setHits(
                                (list) =>
                                  list &&
                                  list.map((x) => (x.id === h.id ? { ...x, checked: e.target.checked } : x)),
                              )
                            }
                            className="mt-0.5 accent-primary"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-on-surface">
                              {fmt(t.find.matchPage, { page: h.page + 1 })}
                            </span>
                            <span className="block break-words text-on-surface-variant">{h.context}</span>
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={markChecked}
                    disabled={!checkedCount}
                    className="flex-1 rounded-lg bg-primary px-3 py-2 text-label-md font-semibold text-on-primary disabled:opacity-50"
                  >
                    {checkedCount ? plural(locale, t.find.markMatches, checkedCount) : t.find.markSelected}
                  </button>
                  <button
                    type="button"
                    onClick={() => setHits(null)}
                    className="rounded-lg bg-surface-container-low px-3 py-2 text-label-md font-semibold text-on-surface"
                  >
                    {t.find.dismiss}
                  </button>
                </div>
              </div>
            )}
            <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
              <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
              {t.find.hint}
            </p>
          </StudioPanel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5 xl:col-span-6">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={t.page.choose}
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
            <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={client.workspace.stampPreview.previousPage}
                    disabled={active === 0}
                    onClick={() => setActive((a) => a - 1)}
                    className="rounded-lg p-1.5 hover:bg-surface-container-high disabled:opacity-40"
                  >
                    <SvgIcon d={ic_chevron_left} size={20} />
                  </button>
                  <span className="text-label-md text-on-surface" aria-live="polite">
                    {fmt(client.workspace.stampPreview.pageOf, { page: active + 1, total: count || '…' })}
                  </span>
                  <button
                    type="button"
                    aria-label={client.workspace.stampPreview.nextPage}
                    disabled={active >= count - 1}
                    onClick={() => setActive((a) => a + 1)}
                    className="rounded-lg p-1.5 hover:bg-surface-container-high disabled:opacity-40"
                  >
                    <SvgIcon d={ic_chevron_right} size={20} />
                  </button>
                </div>
                <span className="text-label-sm text-on-surface-variant">{t.page.dragHint}</span>
              </div>
              <div className="max-h-[78vh] overflow-auto rounded-lg bg-surface-container-low p-3">
                {pdf ? (
                  <RedactStage
                    doc={pdf}
                    pageIndex={Math.min(active, count - 1)}
                    marks={marks.filter((m) => m.page === active)}
                    selectedId={selected}
                    onSelect={setSelected}
                    onAdd={(rect) => setMarks((list) => [...list, { id: uid(), page: active, rect }])}
                    onRemove={(id) => {
                      setMarks((list) => list.filter((m) => m.id !== id));
                      setSelected(null);
                    }}
                  />
                ) : (
                  <ProcessingNotice step={t.page.opening} />
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.apply.title} icon={ic_policy}>
            <p className="text-body-sm text-on-surface-variant">{t.apply.explain}</p>
            <div className="flex flex-col gap-2">
              <SectionLabel>{t.apply.quality}</SectionLabel>
              <Segmented
                label={t.apply.resolution}
                value={dpi}
                onChange={setDpi}
                options={(['150', '200', '300'] as const).map((value) => ({
                  value,
                  label: fmt(t.apply.dpi, { value }),
                }))}
              />
            </div>
            <CheckboxSetting
              checked={removeMetadata}
              onChange={setRemoveMetadata}
              title={t.apply.removeMetadata}
              description={t.apply.removeMetadataHint}
            />
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {done && (
              <ResultCard
                title={t.result.title}
                files={done.files}
                checksum={done.checksum}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
                extra={
                  <div className="flex flex-col gap-1.5 text-body-sm">
                    <p className="flex items-start gap-1.5 text-on-surface-variant">
                      <SvgIcon d={ic_check_circle} size={16} className="mt-0.5 shrink-0 text-tertiary" />
                      {plural(locale, t.result.verified, done.pages.length)}
                    </p>
                    {done.leftovers.map((l) => (
                      <p key={l.value} className="flex items-start gap-1.5 text-amber-800">
                        <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0" />
                        {plural(locale, t.result.leftover, l.pages.length, {
                          value: l.value,
                          pages: l.pages.map((p) => p + 1).join(', '),
                        })}
                      </p>
                    ))}
                  </div>
                }
              />
            )}
          </StudioPanel>
          <StudioPanel title={fmt(t.marks.title, { count: marks.length })} icon={ic_policy}>
            {marks.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">{t.marks.empty}</p>
            ) : (
              <ul
                aria-label={t.marks.listLabel}
                className="flex max-h-72 flex-col gap-1.5 overflow-y-auto pe-1"
              >
                {marks.map((m, i) => (
                  <li
                    key={m.id}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-2 py-1.5 text-body-sm',
                      m.id === selected ? 'bg-primary-fixed/50' : 'bg-surface-container-low',
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActive(m.page);
                        setSelected(m.id);
                      }}
                      className="min-w-0 flex-1 truncate text-start text-on-surface"
                    >
                      {fmt(t.marks.row, {
                        page: m.page + 1,
                        label: m.label ?? fmt(t.marks.area, { number: i + 1 }),
                      })}
                    </button>
                    <button
                      type="button"
                      aria-label={fmt(m.label ? t.marks.removeOnPageNamed : t.marks.removeOnPage, {
                        page: m.page + 1,
                        label: m.label ?? '',
                      })}
                      onClick={() => setMarks((list) => list.filter((x) => x.id !== m.id))}
                      className="rounded px-1.5 text-label-sm font-semibold text-error hover:bg-error-container/40"
                    >
                      {t.marks.remove}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
