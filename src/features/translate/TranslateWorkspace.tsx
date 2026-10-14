'use client';

import Link from '@/i18n/Link';
import { useEffect, useMemo, useState } from 'react';
import {
  ic_content_copy,
  ic_description,
  ic_info,
  ic_notes,
  ic_translate,
  ic_tune,
  ic_view_column,
  ic_warning,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { CloudApiError, postJson } from '@/features/cloud/api-client';
import { UpgradeNotice } from '@/features/cloud/CloudShared';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { Segmented, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { documentBlocks } from '@/lib/convert/pdf-blocks';
import { downloadBlob, outputName } from '@/lib/files/download';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { translationDocx, translationText } from '@/lib/translate/export';
import { joinPieces, parseMarkup, toBatches, toMarkup, toPieces, type Piece } from '@/lib/translate/markup';
import { baseName, pluralize } from '@/lib/utils/format';
import {
  languageByCode,
  LANGUAGES,
  TRANSLATE_LIMITS,
  type TranslateRequestBody,
  type TranslateResponseBody,
} from '@/services/ai/translate-types';

type Scope = 'all' | 'range';

interface PageText {
  page: number;
  markup: string;
}

interface Reading {
  id: string;
  progress: number;
  pages?: PageText[];
  failed?: boolean;
}

interface Job {
  key: string;
  pieces: Piece[];
  done: ReadonlyMap<number, string>;
  sourceLanguage?: string;
}

/** Requests in flight at once: quicker on long documents without tripping rate limits. */
const CONCURRENCY = 2;

function Blocks({ markup }: { markup: string }) {
  return (
    <div className="flex flex-col gap-2 text-body-md text-on-surface">
      {parseMarkup(markup).map((b, i) =>
        b.kind === 'heading1' ? (
          <p key={i} className="text-title-md font-semibold">
            {b.text}
          </p>
        ) : b.kind === 'heading2' ? (
          <p key={i} className="text-title-sm font-semibold">
            {b.text}
          </p>
        ) : b.kind === 'bullet' ? (
          <p key={i} className="ps-4 -indent-3">
            • {b.text}
          </p>
        ) : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}

/**
 * Translate PDF. The text structure (headings, paragraphs, list items) is read
 * on this device; only that text is sent, in batches, to /api/ai/translate.
 * Original and translation are reviewed side by side and exported as Word or text.
 */
export default function TranslateWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file);
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [reading, setReading] = useState<Reading | null>(null);
  const [scope, setScope] = useState<Scope>('all');
  const [range, setRange] = useState('');
  const [target, setTarget] = useState('en');
  const [source, setSource] = useState('auto');
  const [job, setJob] = useState<Job | null>(null);
  const [progress, setProgress] = useState<number | undefined>(undefined);
  const [upgrade, setUpgrade] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const task = useTask<true>();
  const language = languageByCode(target) ?? LANGUAGES[0];

  // Read the page text once per file.
  const fileId = file?.id;
  const fileBlob = file?.file;
  const fileReady = file?.status === 'ready';
  useEffect(() => {
    if (!fileId || !fileBlob || !fileReady) return;
    const controller = new AbortController();
    documentBlocks(fileBlob, {
      signal: controller.signal,
      onProgress: (done, total) => setReading({ id: fileId, progress: done / total }),
    })
      .then((pages) =>
        setReading({
          id: fileId,
          progress: 1,
          pages: pages.map((p) => ({
            page: p.page,
            markup: toMarkup(
              p.blocks.map((b) => ({ kind: b.kind, text: b.runs.map((r) => r.text).join('') })),
            ),
          })),
        }),
      )
      .catch(() => {
        if (!controller.signal.aborted) setReading({ id: fileId, progress: 1, failed: true });
      });
    return () => controller.abort();
  }, [fileId, fileBlob, fileReady]);
  const text = reading && reading.id === fileId ? reading : null;

  const selection = useMemo(() => {
    if (scope === 'all' || !count) return { pages: null as number[] | null, error: null as string | null };
    if (!range.trim()) return { pages: [], error: null };
    try {
      return { pages: parsePageSelection(range, count).map((i) => i + 1), error: null };
    } catch (err) {
      return { pages: [], error: (err as Error).message };
    }
  }, [scope, range, count]);
  const selected = useMemo(
    () => (text?.pages ?? []).filter((p) => !selection.pages || selection.pages.includes(p.page)),
    [text, selection.pages],
  );
  const withText = selected.filter((p) => p.markup.trim());
  const chars = withText.reduce((n, p) => n + p.markup.length, 0);
  const key = `${fileId}|${target}|${source}|${selected.map((p) => p.page).join(',')}`;
  const current = job?.key === key ? job : null;
  const translated = useMemo(
    () => (current ? joinPieces(current.pieces, current.done) : new Map()),
    [current],
  );
  const complete = Boolean(current && current.pieces.every((p) => current.done.has(p.id)));
  const partial = Boolean(current && current.done.size > 0 && !complete);
  const canRun = Boolean(text?.pages && withText.length && !selection.error && !task.running);

  async function translate(restart = false) {
    const pieces = !restart && current ? current.pieces : toPieces(withText, TRANSLATE_LIMITS.batchChars);
    const done = new Map(!restart && current ? current.done : []);
    let detected = !restart ? current?.sourceLanguage : undefined;
    setJob({ key, pieces, done: new Map(done), sourceLanguage: detected });
    setUpgrade(null);
    setProgress(undefined);
    const pagesTotal = new Set(pieces.map((p) => p.page)).size;
    const status = () => `Translated ${joinPieces(pieces, done).size} of ${pluralize(pagesTotal, 'page')}…`;
    const queue = toBatches(
      pieces.filter((p) => !done.has(p.id)),
      TRANSLATE_LIMITS.batchChars,
      TRANSLATE_LIMITS.items,
    );
    await task.run(async (step, signal) => {
      step(status());
      // Stop the other requests as soon as one fails.
      const stop = new AbortController();
      const abort = () => stop.abort();
      signal.addEventListener('abort', abort, { once: true });
      const worker = async () => {
        while (queue.length) {
          stop.signal.throwIfAborted();
          const batch = queue.shift()!;
          const body: TranslateRequestBody = {
            tool: 'translate-pdf',
            target,
            source,
            items: batch.map(({ id, text }) => ({ id, text })),
          };
          let reply: TranslateResponseBody;
          try {
            reply = await postJson<TranslateResponseBody>('/api/ai/translate', body, stop.signal);
          } catch (error) {
            if (error instanceof CloudApiError && error.code === 'PAYLOAD_TOO_LARGE' && batch.length > 1) {
              const half = Math.ceil(batch.length / 2);
              queue.unshift(batch.slice(0, half), batch.slice(half));
              continue;
            }
            if (error instanceof CloudApiError && error.code === 'UPGRADE_REQUIRED')
              setUpgrade(error.message);
            stop.abort();
            throw error;
          }
          for (const item of reply.items) done.set(item.id, item.text);
          detected ||= reply.sourceLanguage;
          setJob({ key, pieces, done: new Map(done), sourceLanguage: detected });
          setProgress(done.size / pieces.length);
          step(status());
        }
      };
      try {
        await Promise.all(Array.from({ length: Math.max(1, Math.min(CONCURRENCY, queue.length)) }, worker));
      } finally {
        signal.removeEventListener('abort', abort);
      }
      return true as const;
    });
    setProgress(undefined);
  }

  function reset() {
    task.reset();
    clear();
    setJob(null);
    setRange('');
    setScope('all');
  }

  const exportPages = () =>
    withText.flatMap((p) =>
      translated.has(p.page) ? [{ page: p.page, markup: translated.get(p.page)! }] : [],
    );
  const exportName = (ext: string) => outputName(`${baseName(file?.file.name ?? 'document')}_${target}`, ext);

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          {text?.pages && (
            <button
              type="button"
              onClick={() => void translate(complete)}
              disabled={!canRun}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-primary disabled:opacity-50"
            >
              <SvgIcon d={ic_translate} size={18} />
              {complete
                ? 'Translate again'
                : partial
                  ? 'Continue translating'
                  : `Translate ${pluralize(withText.length, 'page')} into ${language.name}`}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title="Translation settings" icon={ic_tune}>
            <SelectSetting
              label="Translate into"
              value={target}
              onChange={setTarget}
              options={LANGUAGES.map((l) => ({
                value: l.code,
                label: l.native === l.name ? l.name : `${l.name} — ${l.native}`,
              }))}
            />
            <SelectSetting
              label="Translate from"
              value={source}
              onChange={setSource}
              options={[
                { value: 'auto', label: 'Detect automatically' },
                ...LANGUAGES.map((l) => ({ value: l.code, label: l.name })),
              ]}
            />
            <div className="flex flex-col gap-2">
              <SectionLabel>Pages</SectionLabel>
              <Segmented<Scope>
                label="Pages to translate"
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
                      ? `Pages ${formatIndices(selection.pages.map((p) => p - 1))}`
                      : undefined
                  }
                />
              )}
            </div>
            {text?.pages && (
              <p className="text-body-sm text-on-surface-variant">
                {pluralize(withText.length, 'page')} with text • {chars.toLocaleString('en')} characters
              </p>
            )}
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>
              The text is read in your browser. Only that text — not the file — is sent to our AI provider
              (Anthropic) to translate it. Headings, paragraphs and lists are kept; the page layout, pictures
              and tables are not recreated. Machine translation can be wrong: have important documents checked
              by a qualified translator.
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
              {upgrade && <UpgradeNotice message={upgrade} />}
              {task.state.status === 'running' && (
                <ProcessingNotice
                  step={task.state.step}
                  onDevice={false}
                  progress={progress}
                  onCancel={task.cancel}
                />
              )}
              {task.state.status === 'error' && !upgrade && (
                <ErrorNotice
                  message={
                    partial
                      ? `${task.state.message} The pages already translated are kept — select “Continue translating” to finish.`
                      : task.state.message
                  }
                />
              )}
              {text?.failed && <ErrorNotice message="The text of this PDF could not be read." />}
              {text?.pages && !withText.length && (
                <p className="flex items-start gap-1.5 rounded-xl bg-surface-container-low p-3 text-body-sm text-amber-800">
                  <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                  <span>
                    No selectable text was found — these pages look like scans. Run{' '}
                    <Link href="/ocr-pdf" className="font-semibold underline">
                      OCR PDF
                    </Link>{' '}
                    first, then translate the result.
                  </span>
                </p>
              )}
              {complete && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                  <p className="me-auto text-label-md font-semibold text-on-surface">
                    Translated {current?.sourceLanguage ? `from ${current.sourceLanguage} ` : ''}into{' '}
                    {language.name}
                  </p>
                  <button
                    type="button"
                    onClick={async () =>
                      downloadBlob(
                        await translationDocx(exportPages(), {
                          title: `Translation (${language.name})`,
                          language,
                        }),
                        exportName('docx'),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-label-md font-semibold text-on-primary hover:bg-primary"
                  >
                    <SvgIcon d={ic_description} size={18} /> Download Word
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadBlob(
                        new Blob([translationText(exportPages())], { type: 'text/plain;charset=utf-8' }),
                        exportName('txt'),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                  >
                    <SvgIcon d={ic_notes} size={18} /> Download text
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      navigator.clipboard?.writeText(translationText(exportPages())).then(() => {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 1500);
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                  >
                    <SvgIcon d={ic_content_copy} size={18} /> {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
              <StudioPanel title="Side-by-side review" icon={ic_view_column}>
                {!text?.pages ? (
                  <p className="text-body-sm text-on-surface-variant">
                    {text?.failed
                      ? 'Nothing to show.'
                      : `Reading the text on this device… ${Math.round((text?.progress ?? 0) * 100)}%`}
                  </p>
                ) : (
                  <div className="flex max-h-[760px] flex-col gap-3 overflow-y-auto">
                    {selected.map((p) => {
                      const done = translated.get(p.page);
                      return (
                        <section
                          key={p.page}
                          aria-label={`Page ${p.page}`}
                          className="rounded-lg border border-hairline p-3"
                        >
                          <p className="mb-2 text-label-sm font-semibold text-on-surface-variant">
                            Page {p.page}
                          </p>
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="min-w-0">
                              <p className="mb-1 text-label-sm text-on-surface-variant">Original</p>
                              {p.markup.trim() ? (
                                <Blocks markup={p.markup} />
                              ) : (
                                <p className="text-body-sm text-on-surface-variant">No text on this page.</p>
                              )}
                            </div>
                            <div
                              className="min-w-0 md:border-s md:border-hairline md:ps-4"
                              lang={target}
                              dir={language.rtl ? 'rtl' : 'ltr'}
                            >
                              <p className="mb-1 text-label-sm text-on-surface-variant">{language.native}</p>
                              {done !== undefined ? (
                                <Blocks markup={done} />
                              ) : (
                                <p className="text-body-sm text-on-surface-variant">
                                  {!p.markup.trim()
                                    ? '—'
                                    : task.running && current
                                      ? 'Translating…'
                                      : 'The translation appears here.'}
                                </p>
                              )}
                            </div>
                          </div>
                        </section>
                      );
                    })}
                  </div>
                )}
              </StudioPanel>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
