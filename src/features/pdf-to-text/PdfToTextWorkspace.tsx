'use client';

import Link from '@/i18n/Link';
import { useEffect, useMemo, useState } from 'react';
import {
  ic_content_copy,
  ic_download,
  ic_find_in_page,
  ic_markdown,
  ic_notes,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice } from '@/features/workspace/Feedback';
import { CheckboxSetting, Segmented } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { reportToolRun } from '@/features/analytics/beacon';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { formatNumber, plural } from '@/i18n/intl';
import enConvert from '@/i18n/messages/en/workspaces/pdf-convert';
import en from '@/i18n/messages/en/workspaces/pdf-to-text';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName } from '@/lib/files/download';
import { extractPageTexts } from '@/lib/pdf/render';
import { toMarkdown, toPlainText, type PageText } from '@/lib/pdf/text';
import { baseName } from '@/lib/utils/format';

type Format = 'text' | 'markdown';

/** PDF to Text / Markdown — local text extraction with pdf.js. */
export default function PdfToTextWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('pdf-to-text', en);
  const c = useWorkspaceMessages('pdf-convert', enConvert);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const [pages, setPages] = useState<PageText[] | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [failed, setFailed] = useState(false);
  const [format, setFormat] = useState<Format>('text');
  const [separators, setSeparators] = useState(true);
  const [copied, setCopied] = useState(false);
  const problem = fileProblem(file);

  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    extractPageTexts(file.file, (done, total) => !cancelled && setProgress({ done, total }))
      .then((p) => {
        if (cancelled) return;
        setPages(p);
        reportToolRun(slug, 'ok');
      })
      .catch(() => {
        if (cancelled) return;
        setFailed(true);
        reportToolRun(slug, 'error');
      });
    return () => {
      cancelled = true;
    };
  }, [file, slug]);

  const output = useMemo(
    () =>
      pages ? (format === 'markdown' ? toMarkdown(pages, separators) : toPlainText(pages, separators)) : '',
    [pages, format, separators],
  );
  const words = output ? output.split(/\s+/).filter(Boolean).length : 0;
  const empty = pages !== null && pages.every((p) => p.lines.length === 0);
  const ext = format === 'markdown' ? 'md' : 'txt';

  function reset() {
    clear();
    setPages(null);
    setProgress(null);
    setFailed(false);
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
          <StudioPanel title={t.format.title} icon={ic_notes}>
            <Segmented<Format>
              label={t.format.label}
              value={format}
              onChange={setFormat}
              options={[
                { value: 'text', label: t.format.plain },
                { value: 'markdown', label: t.format.markdown },
              ]}
            />
            <CheckboxSetting
              checked={separators}
              onChange={setSeparators}
              title={t.format.pageBreaks}
              description={t.format.pageBreaksHint}
            />
            {format === 'markdown' && (
              <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                <SvgIcon d={ic_markdown} size={18} className="text-primary" />
                {t.format.markdownHint}
              </p>
            )}
          </StudioPanel>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-9">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={c.choosePdf}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : problem ? (
            <ErrorNotice message={problem} />
          ) : failed ? (
            <ErrorNotice message={t.failed} />
          ) : !pages ? (
            <ProcessingNotice
              step={
                progress
                  ? fmt(c.steps.readingPage, {
                      done: formatNumber(locale, progress.done),
                      total: formatNumber(locale, progress.total),
                    })
                  : c.steps.opening
              }
            />
          ) : empty ? (
            <div className="flex flex-col items-start gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-title-sm text-on-surface">{c.noTextTitle}</p>
              <p className="text-body-md text-on-surface-variant">{t.noText}</p>
              <Link
                href="/ocr-pdf"
                className="rounded-lg bg-surface-container-low px-3 py-1.5 text-label-md font-semibold text-primary"
              >
                {c.goToOcr}
              </Link>
            </div>
          ) : (
            <StudioPanel
              title={t.result.title}
              icon={ic_find_in_page}
              badge={
                <span className="text-label-sm text-on-surface-variant">
                  {fmt(t.result.summary, {
                    pages: plural(locale, c.pageCount, pages.length),
                    words: plural(locale, t.result.words, words),
                  })}
                </span>
              }
            >
              <label htmlFor="extracted-text" className="sr-only">
                {t.result.title}
              </label>
              <textarea
                id="extracted-text"
                readOnly
                value={output}
                className="h-[560px] w-full resize-y rounded-lg bg-surface-container-low p-3 font-mono text-body-sm text-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    navigator.clipboard?.writeText(output).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2 text-label-md font-semibold text-primary hover:bg-surface-container-high"
                >
                  <SvgIcon d={ic_content_copy} size={18} /> {copied ? t.result.copied : t.result.copy}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(
                      new Blob([output], { type: format === 'markdown' ? 'text/markdown' : 'text/plain' }),
                      outputName(baseName(file.file.name), ext),
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-label-md font-semibold text-on-primary hover:bg-on-primary-fixed-variant"
                >
                  <SvgIcon d={ic_download} size={18} /> {fmt(t.result.download, { ext })}
                </button>
              </div>
            </StudioPanel>
          )}
        </div>
      </div>
    </div>
  );
}
