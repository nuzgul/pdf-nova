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
import {
  AiAllowanceNote,
  UpgradeNotice,
  usePlanNotice,
  useUpgradeMessage,
} from '@/features/cloud/CloudShared';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { Segmented, SelectSetting, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { useI18n } from '@/i18n/client';
import { errorText } from '@/i18n/errors';
import { fmt } from '@/i18n/format';
import { formatNumber, intlLocale, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/translate';
import { fmtNodes } from '@/i18n/nodes';
import { useScopedMessages, useWorkspaceMessages } from '@/i18n/workspace';
import { documentBlocks } from '@/lib/convert/pdf-blocks';
import { downloadBlob, outputName } from '@/lib/files/download';
import { formatIndices, parsePageSelection } from '@/lib/pdf/ranges';
import { translationDocx, translationText } from '@/lib/translate/export';
import { joinPieces, parseMarkup, toBatches, toMarkup, toPieces, type Piece } from '@/lib/translate/markup';
import { baseName } from '@/lib/utils/format';
import {
  languageByCode,
  LANGUAGES,
  TRANSLATE_LIMITS,
  type Language,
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

const languageNames = new Map<string, Intl.DisplayNames>();

/**
 * A language's name in the page language ("allemand" on French pages), from the browser's language data so
 * the 45 names need no translation files. English pages keep the English names the list is written in.
 */
function languageName(locale: string, language: Language): string {
  if (locale === 'en') return language.name;
  let names = languageNames.get(locale);
  if (!names) {
    names = new Intl.DisplayNames(intlLocale(locale), { type: 'language' });
    languageNames.set(locale, names);
  }
  try {
    // "tl" (Tagalog) is the code the picker has always used for Filipino.
    return names.of(language.code === 'tl' ? 'fil' : language.code) ?? language.name;
  } catch {
    return language.name;
  }
}

const capitalize = (locale: string, text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);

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
export default function TranslateWorkspace({ slug, accept, feature }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('translate', en);
  const errors = useScopedMessages('errors');
  const upgradeMessage = useUpgradeMessage();
  const planNotice = usePlanNotice(feature);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const problem = fileProblem(file, m.workspace.sourceFile);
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
  const targetName = languageName(locale, language);
  // Picker entries in the page language; sorted by that name outside English.
  const languageOptions = useMemo(() => {
    const list = LANGUAGES.map((l) => ({ language: l, name: capitalize(locale, languageName(locale, l)) }));
    return locale === 'en' ? list : list.sort((a, b) => a.name.localeCompare(b.name, intlLocale(locale)));
  }, [locale]);
  // The server names the detected source language in English.
  const sourceName = (english: string) => {
    const known = LANGUAGES.find((l) => l.name.toLowerCase() === english.toLowerCase());
    return known && locale !== 'en' ? languageName(locale, known) : english;
  };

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
      return { pages: [], error: errorText(err as Error, errors, locale) };
    }
  }, [scope, range, count, errors, locale]);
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
  // The plan notice above already says why: a click would only get the same refusal back, silently.
  const canRun = Boolean(text?.pages && withText.length && !selection.error && !task.running && !planNotice);

  async function translate(restart = false) {
    const pieces = !restart && current ? current.pieces : toPieces(withText, TRANSLATE_LIMITS.batchChars);
    const done = new Map(!restart && current ? current.done : []);
    let detected = !restart ? current?.sourceLanguage : undefined;
    setJob({ key, pieces, done: new Map(done), sourceLanguage: detected });
    setUpgrade(null);
    setProgress(undefined);
    const pagesTotal = new Set(pieces.map((p) => p.page)).size;
    const status = () =>
      plural(locale, t.run.progress, pagesTotal, {
        done: formatNumber(locale, joinPieces(pieces, done).size),
      });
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
            const message = upgradeMessage(error);
            if (message) setUpgrade(message);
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
      {planNotice && (
        <div className="mb-4">
          <UpgradeNotice message={planNotice.message} signIn={!planNotice.signedIn} />
        </div>
      )}
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-3xl min-w-0 flex-1">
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
                ? t.run.again
                : partial
                  ? t.run.continue
                  : plural(locale, t.run.translate, withText.length, { language: targetName })}
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
          <StudioPanel title={t.settings.title} icon={ic_tune}>
            <SelectSetting
              label={t.settings.into}
              value={target}
              onChange={setTarget}
              options={languageOptions.map(({ language: l, name }) => ({
                value: l.code,
                label: l.native.toLowerCase() === name.toLowerCase() ? name : `${name} — ${l.native}`,
              }))}
            />
            <SelectSetting
              label={t.settings.from}
              value={source}
              onChange={setSource}
              options={[
                { value: 'auto', label: t.settings.auto },
                ...languageOptions.map(({ language: l, name }) => ({ value: l.code, label: name })),
              ]}
            />
            <div className="flex flex-col gap-2">
              <SectionLabel>{t.settings.pages}</SectionLabel>
              <Segmented<Scope>
                label={t.settings.pagesToTranslate}
                value={scope}
                onChange={setScope}
                options={[
                  {
                    value: 'all',
                    label: count
                      ? fmt(t.settings.allPages, { count: formatNumber(locale, count) })
                      : t.settings.allPagesNoCount,
                  },
                  { value: 'range', label: t.settings.range },
                ]}
              />
              {scope === 'range' && (
                <TextSetting
                  label={t.settings.rangeLabel}
                  value={range}
                  onChange={setRange}
                  placeholder={
                    count > 1
                      ? fmt(t.settings.rangeExample, { end: Math.min(3, count) })
                      : t.settings.rangeExampleOne
                  }
                  error={selection.error ?? undefined}
                  hint={
                    selection.pages?.length && !selection.error
                      ? fmt(t.settings.rangeHint, {
                          pages: formatIndices(selection.pages.map((p) => p - 1)),
                        })
                      : undefined
                  }
                />
              )}
            </div>
            {text?.pages && (
              <p className="text-body-sm text-on-surface-variant">
                {fmt(t.settings.withText, {
                  pages: plural(locale, t.settings.pagesWithText, withText.length),
                  characters: plural(locale, t.settings.characters, chars),
                })}
              </p>
            )}
          </StudioPanel>
          <div className="flex items-start gap-2 rounded-xl bg-surface-container-low p-3 text-body-sm text-on-surface-variant">
            <SvgIcon d={ic_info} size={18} className="mt-0.5 shrink-0 text-primary" />
            <p>{t.settings.privacy}</p>
          </div>
          <AiAllowanceNote />
        </div>

        <div className="flex flex-col gap-4 lg:col-span-8 xl:col-span-9">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone variant="hero" accept={accept} multiple={false} onFiles={add} label={t.choose} />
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
              {upgrade && !planNotice && <UpgradeNotice message={upgrade} />}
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
                    partial ? fmt(t.notices.partial, { message: task.state.message }) : task.state.message
                  }
                />
              )}
              {text?.failed && <ErrorNotice message={t.notices.unreadable} />}
              {text?.pages && !withText.length && (
                <p className="flex items-start gap-1.5 rounded-xl bg-surface-container-low p-3 text-body-sm text-amber-800">
                  <SvgIcon d={ic_warning} size={18} className="mt-0.5 shrink-0" />
                  <span>
                    {fmtNodes(t.notices.scanned, {
                      ocr: (
                        <Link href="/ocr-pdf" className="font-semibold underline">
                          {t.notices.scannedLink}
                        </Link>
                      ),
                    })}
                  </span>
                </p>
              )}
              {complete && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-surface-container-lowest p-3 shadow-sm">
                  <p className="me-auto text-label-md font-semibold text-on-surface">
                    {current?.sourceLanguage
                      ? fmt(t.done.fromInto, {
                          source: sourceName(current.sourceLanguage),
                          language: targetName,
                        })
                      : fmt(t.done.into, { language: targetName })}
                  </p>
                  <button
                    type="button"
                    onClick={async () =>
                      downloadBlob(
                        await translationDocx(exportPages(), {
                          title: fmt(t.done.docxTitle, { language: targetName }),
                          language,
                        }),
                        exportName('docx'),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary-container px-3 py-1.5 text-label-md font-semibold text-on-primary hover:bg-primary"
                  >
                    <SvgIcon d={ic_description} size={18} /> {t.done.downloadWord}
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
                    <SvgIcon d={ic_notes} size={18} /> {t.done.downloadText}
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
                    <SvgIcon d={ic_content_copy} size={18} /> {copied ? t.done.copied : t.done.copy}
                  </button>
                </div>
              )}
              <StudioPanel title={t.review.title} icon={ic_view_column}>
                {!text?.pages ? (
                  <p className="text-body-sm text-on-surface-variant">
                    {text?.failed
                      ? t.review.nothing
                      : fmt(t.review.reading, {
                          percent: formatNumber(locale, Math.round((text?.progress ?? 0) * 100)),
                        })}
                  </p>
                ) : (
                  <div className="flex max-h-[760px] flex-col gap-3 overflow-y-auto">
                    {selected.map((p) => {
                      const done = translated.get(p.page);
                      return (
                        <section
                          key={p.page}
                          aria-label={fmt(t.review.page, { page: p.page })}
                          className="rounded-lg border border-hairline p-3"
                        >
                          <p className="mb-2 text-label-sm font-semibold text-on-surface-variant">
                            {fmt(t.review.page, { page: p.page })}
                          </p>
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="min-w-0">
                              <p className="mb-1 text-label-sm text-on-surface-variant">
                                {t.review.original}
                              </p>
                              {p.markup.trim() ? (
                                <Blocks markup={p.markup} />
                              ) : (
                                <p className="text-body-sm text-on-surface-variant">{t.review.noText}</p>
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
                                      ? t.review.translating
                                      : t.review.waiting}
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
