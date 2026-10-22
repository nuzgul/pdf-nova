'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ic_auto_awesome,
  ic_close,
  ic_content_copy,
  ic_description,
  ic_download,
  ic_format_quote,
  ic_psychology,
  ic_send,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/ai';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName } from '@/lib/files/download';
import {
  restoreDocumentSession,
  getActiveDocument,
  getActiveDocumentFor,
  openActiveDocument,
  closeActiveDocument,
} from '@/lib/files/document-session';
import { recordSessionFiles } from '@/lib/files/session-files';
import { extractPageTexts } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';
import { baseName, isPdfFile } from '@/lib/utils/format';
import {
  AI_LIMITS,
  AI_TOOLS,
  type AiCitation,
  type AiDocument,
  type AiRequestBody,
  type AiResponseBody,
  type AiSegment,
} from '@/services/ai/types';
import { postJson } from './api-client';
import { AiAllowanceNote, UpgradeNotice, usePlanNotice, useUpgradeMessage } from './CloudShared';

interface Doc {
  id: string;
  file: File;
  status: 'reading' | 'ready' | 'failed';
  progress: number;
  pages: AiDocument['pages'];
}

interface Turn {
  question: string;
  answer: AiResponseBody;
}

type Texts = typeof en;

const plainText = (segments: AiSegment[]) => segments.map((s) => s.text).join('');

function toMarkdown(segments: AiSegment[], docs: Doc[], t: Texts['answer']): string {
  return segments
    .map((s) => {
      const refs = [...new Set(s.citations.map((c) => citationLabel(c, docs, t)))];
      return s.text + (refs.length ? ` [${refs.join('; ')}]` : '');
    })
    .join('');
}

function citationLabel(c: AiCitation, docs: Doc[], t: Texts['answer']): string {
  const pages =
    c.endPage > c.page ? fmt(t.pages, { start: c.page, end: c.endPage }) : fmt(t.page, { page: c.page });
  return docs.length > 1
    ? fmt(t.inDocument, { name: baseName(docs[c.document]?.file.name ?? t.document), pages })
    : pages;
}

function Answer({
  body,
  docs,
  onCite,
}: {
  body: AiResponseBody;
  docs: Doc[];
  onCite: (c: AiCitation) => void;
}) {
  const t = useWorkspaceMessages('ai', en).answer;
  return (
    <div className="text-body-md whitespace-pre-wrap text-on-surface">
      {body.segments.map((s, i) => {
        const unique = s.citations.filter(
          (c, j) => s.citations.findIndex((x) => x.document === c.document && x.page === c.page) === j,
        );
        return (
          <span key={i}>
            {s.text}
            {unique.map((c) => (
              <button
                key={`${c.document}-${c.page}`}
                type="button"
                onClick={() => onCite(c)}
                title={c.quote}
                className="mx-0.5 inline-flex items-center rounded-md bg-primary-fixed px-1.5 py-px align-baseline text-label-sm font-semibold text-primary hover:bg-primary-container hover:text-on-primary"
              >
                {citationLabel(c, docs, t)}
              </button>
            ))}
          </span>
        );
      })}
      {body.truncated && <p className="mt-2 text-body-sm text-on-surface-variant">{t.truncated}</p>}
    </div>
  );
}

/**
 * AI tools (Ask PDF, Ask multiple PDFs, Summarize, Study guide). Text is
 * extracted locally with pdf.js; only that text is sent to /api/ai, which calls
 * the AI provider and returns answers with page citations.
 */
export default function AiWorkspace({ slug, name, accept, feature }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('ai', en);
  const upgradeMessage = useUpgradeMessage();
  const planNotice = usePlanNotice(feature);
  const { task: mode, maxDocuments } = AI_TOOLS[slug] ?? { task: 'ask' as const, maxDocuments: 1 };
  const [docs, setDocs] = useState<Doc[]>([]);
  const [question, setQuestion] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [result, setResult] = useState<AiResponseBody | null>(null);
  const [active, setActive] = useState<AiCitation | null>(null);
  const [upgrade, setUpgrade] = useState<string | null>(null);
  const [rejected, setRejected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const task = useTask<AiResponseBody>();
  const endRef = useRef<HTMLDivElement>(null);
  const ready = docs.length > 0 && docs.every((d) => d.status !== 'reading');
  const usable = docs.filter((d) => d.status === 'ready');
  const chars = usable.reduce((n, d) => n + d.pages.reduce((m, p) => m + p.text.length, 0), 0);
  const noText = ready && usable.length > 0 && chars === 0;
  const tooLong = chars > AI_LIMITS.totalChars;

  // Braces: newer browsers return a Promise from scrollIntoView, which React would call as the cleanup.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [turns.length]);

  useEffect(() => {
    let active = true;
    void restoreDocumentSession().then(async () => {
      const document = getActiveDocumentFor(slug);
      if (!document || !active) return;
      const file = document.committedDocument;
      const entry: Doc = { id: document.id, file, status: 'reading', progress: 0, pages: [] };
      setDocs((current) => (current.length ? current : [entry]));
      try {
        const pages = await extractPageTexts(file, (done, total) => {
          if (active)
            setDocs((ds) => ds.map((d) => (d.id === entry.id ? { ...d, progress: done / total } : d)));
        });
        if (active)
          setDocs((ds) =>
            ds.map((d) =>
              d.id === entry.id
                ? {
                    ...d,
                    status: 'ready',
                    pages: pages.map((p) => ({ page: p.page, text: p.lines.map((l) => l.text).join('\n') })),
                  }
                : d,
            ),
          );
      } catch {
        if (active) setDocs((ds) => ds.map((d) => (d.id === entry.id ? { ...d, status: 'failed' } : d)));
      }
    });
    return () => {
      active = false;
    };
  }, [slug]);

  function add(list: FileList | File[] | null) {
    const picked = Array.from(list ?? []).filter(isPdfFile);
    if (!picked.length) {
      setRejected(m.workspace.files.onlyPdf);
      return;
    }
    const room = maxDocuments - (maxDocuments === 1 ? 0 : docs.length);
    const incoming = picked.slice(0, Math.max(0, room));
    setRejected(picked.length > incoming.length ? plural(locale, t.documents.limit, maxDocuments) : null);
    if (!incoming.length) return;
    recordSessionFiles(incoming, 'opened', slug);
    if (maxDocuments === 1 || !getActiveDocument()) openActiveDocument(incoming[0], slug);
    const entries: Doc[] = incoming.map((file, i) => ({
      id: `${Date.now()}-${i}-${file.name}`,
      file,
      status: 'reading',
      progress: 0,
      pages: [],
    }));
    setDocs((current) => (maxDocuments === 1 ? entries : [...current, ...entries]));
    setTurns([]);
    setResult(null);
    setActive(null);
    for (const entry of entries) {
      extractPageTexts(entry.file, (done, total) =>
        setDocs((ds) => ds.map((d) => (d.id === entry.id ? { ...d, progress: done / total } : d))),
      )
        .then((pages) =>
          setDocs((ds) =>
            ds.map((d) =>
              d.id === entry.id
                ? {
                    ...d,
                    status: 'ready',
                    pages: pages.map((p) => ({ page: p.page, text: p.lines.map((l) => l.text).join('\n') })),
                  }
                : d,
            ),
          ),
        )
        .catch(() => setDocs((ds) => ds.map((d) => (d.id === entry.id ? { ...d, status: 'failed' } : d))));
    }
  }

  function removeDoc(id: string) {
    if (docs.find((d) => d.id === id)?.file === getActiveDocument()?.committedDocument)
      void closeActiveDocument();
    setDocs((ds) => ds.filter((d) => d.id !== id));
    setTurns([]);
    setResult(null);
    setActive(null);
  }

  async function submit() {
    const q = question.trim();
    // The plan notice already explains why; the refused request would show nothing more.
    if ((mode === 'ask' && !q) || planNotice) return;
    setUpgrade(null);
    const body: AiRequestBody = {
      tool: slug,
      documents: usable.map((d) => ({ title: d.file.name, pages: d.pages })),
      ...(mode === 'ask'
        ? {
            question: q,
            history: turns.map((t) => ({ question: t.question, answer: plainText(t.answer.segments) })),
          }
        : {}),
    };
    const answer = await task.run(async (step, signal) => {
      step(mode === 'ask' ? t.chat.reading : t.result.writing);
      try {
        return await postJson<AiResponseBody>('/api/ai', body, signal);
      } catch (error) {
        const message = upgradeMessage(error);
        if (message) setUpgrade(message);
        throw error;
      }
    });
    if (!answer) return;
    if (mode === 'ask') {
      setTurns((t) => [...t, { question: q, answer }]);
      setQuestion('');
    } else {
      setResult(answer);
    }
  }

  const activeDoc = active ? usable[active.document] : undefined;
  const sourcePages = active
    ? active.endPage > active.page
      ? fmt(t.source.pages, { start: active.page, end: active.endPage })
      : fmt(t.source.page, { page: active.page })
    : '';
  const exportMd = result ? toMarkdown(result.segments, usable, t.answer) : '';

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {planNotice && (
        <div className="mb-4">
          <UpgradeNotice message={planNotice.message} signIn={!planNotice.signedIn} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* Documents */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel
            title={maxDocuments > 1 ? t.documents.titleMany : t.documents.titleOne}
            icon={ic_description}
          >
            {docs.map((d) => (
              <div key={d.id} className="flex items-center gap-2 rounded-xl bg-surface-container-low p-2.5">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-md font-semibold text-on-surface" title={d.file.name}>
                    {d.file.name}
                  </span>
                  <span className="text-label-sm text-on-surface-variant">
                    {d.status === 'reading'
                      ? fmt(t.documents.reading, {
                          percent: formatNumber(locale, Math.round(d.progress * 100)),
                        })
                      : d.status === 'failed'
                        ? t.documents.failed
                        : plural(locale, t.documents.pages, d.pages.length)}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => removeDoc(d.id)}
                  aria-label={fmt(t.documents.remove, { name: d.file.name })}
                  className="rounded-lg p-1 text-on-surface-variant hover:bg-surface-container-high"
                >
                  <SvgIcon d={ic_close} size={16} />
                </button>
              </div>
            ))}
            {(docs.length === 0 || docs.length < maxDocuments) && (
              <AddFilesZone
                variant={docs.length ? 'compact' : 'hero'}
                accept={accept}
                multiple={maxDocuments > 1}
                onFiles={add}
                label={docs.length ? t.documents.addAnother : t.documents.choose}
              />
            )}
            {rejected && <ErrorNotice message={rejected} onDismiss={() => setRejected(null)} />}
            <p className="text-body-sm text-on-surface-variant">{t.documents.privacy}</p>
            <AiAllowanceNote />
          </StudioPanel>
        </div>

        {/* Conversation / result */}
        <div className="flex flex-col gap-4 lg:col-span-6">
          <StudioPanel title={name} icon={ic_psychology}>
            {noText && <ErrorNotice message={t.notices.noText} />}
            {tooLong && <ErrorNotice message={t.notices.tooLong} />}
            {upgrade && !planNotice && <UpgradeNotice message={upgrade} />}

            {mode === 'ask' ? (
              <>
                <div className="flex max-h-[620px] min-h-[280px] flex-col gap-4 overflow-y-auto rounded-xl bg-surface-container-low p-3">
                  {turns.length === 0 && (
                    <p className="m-auto max-w-sm text-center text-body-sm text-on-surface-variant">
                      {ready ? t.chat.emptyReady : t.chat.emptyWaiting}
                    </p>
                  )}
                  {turns.map((t, i) => (
                    <div key={i} className="flex flex-col gap-2">
                      <p className="self-end rounded-2xl rounded-br-sm bg-primary-container px-3 py-2 text-body-md text-on-primary">
                        {t.question}
                      </p>
                      <div className="rounded-2xl rounded-bl-sm bg-surface-container-lowest px-3 py-2 shadow-sm">
                        <Answer body={t.answer} docs={usable} onCite={setActive} />
                      </div>
                    </div>
                  ))}
                  {task.state.status === 'running' && (
                    <ProcessingNotice step={task.state.step} onCancel={task.cancel} onDevice={false} />
                  )}
                  <div ref={endRef} />
                </div>
                {task.state.status === 'error' && !upgrade && (
                  <ErrorNotice message={task.state.message} onDismiss={task.reset} />
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submit();
                  }}
                  className="flex items-end gap-2"
                >
                  <label htmlFor="ai-question" className="sr-only">
                    {t.chat.questionLabel}
                  </label>
                  <textarea
                    id="ai-question"
                    rows={2}
                    value={question}
                    maxLength={AI_LIMITS.questionChars}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void submit();
                      }
                    }}
                    placeholder={t.chat.placeholder}
                    className="min-h-11 flex-1 resize-y rounded-xl bg-surface-container-low px-3 py-2 text-body-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                  />
                  <button
                    type="submit"
                    disabled={
                      !ready ||
                      !usable.length ||
                      noText ||
                      tooLong ||
                      task.running ||
                      !question.trim() ||
                      !!planNotice
                    }
                    aria-label={t.chat.ask}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm hover:bg-on-primary-fixed-variant disabled:opacity-50"
                  >
                    <SvgIcon d={ic_send} size={20} />
                  </button>
                </form>
              </>
            ) : (
              <>
                {result ? (
                  <div className="rounded-xl bg-surface-container-low p-4">
                    <Answer body={result} docs={usable} onCite={setActive} />
                  </div>
                ) : (
                  task.state.status !== 'running' && (
                    <p className="rounded-xl bg-surface-container-low p-6 text-center text-body-sm text-on-surface-variant">
                      {mode === 'summarize' ? t.result.summarizeHint : t.result.studyHint}
                    </p>
                  )
                )}
                {task.state.status === 'running' && (
                  <ProcessingNotice step={task.state.step} onCancel={task.cancel} onDevice={false} />
                )}
                {task.state.status === 'error' && !upgrade && (
                  <ErrorNotice message={task.state.message} onDismiss={task.reset} />
                )}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void submit()}
                    disabled={!ready || !usable.length || noText || tooLong || task.running || !!planNotice}
                    className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
                  >
                    <SvgIcon d={ic_auto_awesome} size={20} />
                    {result
                      ? t.result.regenerate
                      : mode === 'summarize'
                        ? t.result.summarize
                        : t.result.studyGuide}
                  </button>
                  {result && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          navigator.clipboard?.writeText(exportMd).then(() => {
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1500);
                          })
                        }
                        className="flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                      >
                        <SvgIcon d={ic_content_copy} size={18} /> {copied ? t.result.copied : t.result.copy}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          downloadBlob(
                            new Blob([exportMd], { type: 'text/markdown' }),
                            outputName(
                              `${baseName(usable[0]?.file.name ?? t.result.nameDocument)}_${mode === 'summarize' ? t.result.nameSummary : t.result.nameStudyGuide}`,
                              'md',
                            ),
                          )
                        }
                        className="flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2.5 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                      >
                        <SvgIcon d={ic_download} size={18} /> {t.result.downloadMd}
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </StudioPanel>
        </div>

        {/* Source viewer */}
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title={t.source.title} icon={ic_format_quote}>
            {active && activeDoc ? (
              <div className="flex flex-col gap-3">
                <p className="text-label-md font-semibold text-on-surface">
                  {usable.length > 1
                    ? fmt(t.source.inDocument, { name: activeDoc.file.name, pages: sourcePages })
                    : sourcePages}
                </p>
                <blockquote className="rounded-lg border-l-4 border-primary-container bg-surface-container-low p-2.5 text-body-sm text-on-surface">
                  {active.quote}
                </blockquote>
                <div className={cn('overflow-hidden rounded-lg bg-surface-container-low p-2')}>
                  <PageThumbnail
                    file={activeDoc.file}
                    pageNumber={active.page}
                    width={260}
                    label={fmt(t.source.page, { page: active.page })}
                  />
                </div>
              </div>
            ) : (
              <p className="text-body-sm text-on-surface-variant">{t.source.hint}</p>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
