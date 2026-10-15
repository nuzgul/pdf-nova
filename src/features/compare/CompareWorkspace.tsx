'use client';
import { useState } from 'react';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/compare';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { FileRow } from '@/features/workspace/FileRow';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { ProcessingNotice, ErrorNotice } from '@/features/workspace/Feedback';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import { useTask, UserFacingError } from '@/features/workspace/useTask';
import { extractPageTexts } from '@/lib/pdf/render';
import { runPdfTask } from '@/lib/pdf/client';
import { downloadBlob } from '@/lib/files/download';
import type { compareText } from '@/lib/pdf/compare';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
interface Difference {
  page: number;
  diff: ReturnType<typeof compareText>;
}
export default function CompareWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('compare', en);
  const { files, add, remove, rejected } = useWorkFiles({ slug, kind: 'pdf', multiple: true });
  const [ignore, setIgnore] = useState(false),
    [current, setCurrent] = useState(0);
  const task = useTask<Difference[]>();
  const results = task.state.status === 'done' ? task.state.result : [];
  const page = results[current];
  async function compare() {
    if (files.length !== 2) return;
    await task.run(async (step, signal) => {
      const documents = [];
      for (let i = 0; i < 2; i++)
        documents.push(
          await extractPageTexts(
            files[i].file,
            (n, total) => step(fmt(t.steps.reading, { doc: i + 1, done: n, total })),
            signal,
          ),
        );
      if (documents.some((pages) => !pages.some((p) => p.lines.some((l) => l.text.trim()))))
        throw new UserFacingError(t.steps.noText);
      if (
        documents.some(
          (pages) =>
            pages.reduce((n, p) => n + p.lines.reduce((sum, l) => sum + l.text.length, 0), 0) > 3_000_000,
        )
      )
        throw new UserFacingError(t.steps.tooLong);
      const output: Difference[] = [];
      for (let i = 0; i < Math.max(...documents.map((d) => d.length)); i++) {
        signal.throwIfAborted();
        step(fmt(t.steps.comparing, { page: i + 1 }));
        output.push({
          page: i + 1,
          diff: await runPdfTask(
            'compareText',
            documents[0][i]?.lines.map((l) => l.text).join('\n') ?? '',
            documents[1][i]?.lines.map((l) => l.text).join('\n') ?? '',
            ignore,
          ),
        });
      }
      setCurrent(
        Math.max(
          0,
          output.findIndex((p) => p.diff.changed),
        ),
      );
      return output;
    });
  }
  const reset = () => task.reset();
  return (
    <div className="mx-auto max-w-[1720px] space-y-4 px-4 py-4">
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <StudioPanel title={t.files.title}>
          <AddFilesZone
            accept={accept}
            multiple
            onFiles={(incoming) => {
              reset();
              add(Array.from(incoming ?? []).slice(0, Math.max(0, 2 - files.length)));
            }}
            label={t.files.add}
          />
          <ul>
            {files.map((file, i) => (
              <FileRow
                key={file.id}
                file={file}
                index={i}
                onRemove={() => {
                  reset();
                  remove(file.id);
                }}
                meta={i === 0 ? t.files.original : t.files.revised}
              />
            ))}
          </ul>
          {rejected && <ErrorNotice message={rejected} />}
        </StudioPanel>
        <StudioPanel title={t.settings.title}>
          <CheckboxSetting
            title={t.settings.ignoreWhitespace}
            checked={ignore}
            onChange={(v) => {
              setIgnore(v);
              reset();
            }}
          />
          <p className="text-body-sm text-on-surface-variant">{t.settings.note}</p>
          {task.running ? (
            <ProcessingNotice
              step={task.state.status === 'running' ? task.state.step : ''}
              onCancel={task.cancel}
            />
          ) : (
            <button
              className="rounded-xl bg-primary p-3 text-on-primary disabled:opacity-40"
              disabled={files.length !== 2 || files.some((f) => f.status !== 'ready')}
              onClick={() => void compare()}
            >
              {t.settings.run}
            </button>
          )}
          {task.state.status === 'error' && <ErrorNotice message={task.state.message} />}
        </StudioPanel>
      </div>
      {page && (
        <StudioPanel title={plural(locale, t.results.title, results.filter((p) => p.diff.changed).length)}>
          <div className="flex flex-wrap items-center gap-3">
            <label>
              {t.results.pageLabel}{' '}
              <select
                aria-label={t.results.pageLabel}
                value={current}
                onChange={(e) => setCurrent(Number(e.target.value))}
              >
                {results.map((p, i) => (
                  <option key={p.page} value={i}>
                    {fmt(p.diff.changed ? t.results.changed : t.results.unchanged, { page: p.page })}
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={() =>
                downloadBlob(
                  new Blob(
                    [JSON.stringify({ version: 1, ignoreWhitespace: ignore, pages: results }, null, 2)],
                    { type: 'application/json' },
                  ),
                  `${t.results.reportName}.json`,
                )
              }
            >
              {t.results.download}
            </button>
          </div>
          {page.diff.coarse && <p role="status">{t.results.coarse}</p>}
          <div className="grid gap-4 md:grid-cols-2">
            {[t.files.original, t.files.revised].map((label, i) => (
              <section
                key={label}
                aria-label={i === 0 ? t.results.originalText : t.results.revisedText}
                className="min-w-0 rounded-xl bg-surface-container-low p-4"
              >
                <h3 className="mb-3 text-title-md">{label}</h3>
                <div className="text-body-md break-words whitespace-pre-wrap">
                  {page.diff.parts
                    .filter((p) => p.kind !== (i === 0 ? 'added' : 'removed'))
                    .map((p, n) => (
                      <span
                        key={n}
                        className={
                          p.kind === 'removed'
                            ? 'bg-red-100 text-red-900'
                            : p.kind === 'added'
                              ? 'bg-green-100 text-green-900'
                              : ''
                        }
                      >
                        {p.text}
                      </span>
                    ))}
                </div>
              </section>
            ))}
          </div>
        </StudioPanel>
      )}
    </div>
  );
}
