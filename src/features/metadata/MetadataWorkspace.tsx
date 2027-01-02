'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useEffect, useState } from 'react';
import { ic_cleaning_services, ic_info, ic_visibility } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting, TextSetting } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import { intlLocale } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/metadata';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import type { PdfMetadata } from '@/lib/pdf/ops';
import { baseName } from '@/lib/utils/format';

const EDITABLE = ['title', 'author', 'subject', 'keywords'] as const;
type Editable = (typeof EDITABLE)[number];

/** Remove PDF Metadata — view, edit or strip document properties locally. */
export default function MetadataWorkspace({ slug, accept }: WorkspaceProps) {
  const { locale, m } = useI18n();
  const t = useWorkspaceMessages('metadata', en);
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const [meta, setMeta] = useState<PdfMetadata | null>(null);
  const [edits, setEdits] = useState<Partial<Record<Editable, string>>>({});
  const [removeAll, setRemoveAll] = useState(true);
  const task = useTask<{ files: ResultFile[]; checksum: string; after: PdfMetadata }>();
  const problem = fileProblem(file, m.workspace.sourceFile);

  useEffect(() => {
    if (!file || file.status !== 'ready') return;
    let cancelled = false;
    fileBytes(file.file)
      .then((b) => runPdfTask('readMetadata', b))
      .then((m) => !cancelled && setMeta(m))
      .catch(() => !cancelled && setMeta(null));
    return () => {
      cancelled = true;
    };
  }, [file]);

  const value = (k: Editable) => edits[k] ?? meta?.[k] ?? '';

  const markSessionSaved = useOperationSession(JSON.stringify({ edits, removeAll }), Boolean(file), () =>
    save(),
  );

  async function save() {
    if (!file) return;
    await task.run(async (step, signal) => {
      step(t.steps.reading);
      const bytes = await fileBytes(file.file);
      step(removeAll ? t.steps.removing : t.steps.updating);
      const out = await runPdfTask(
        'updateMetadata',
        bytes,
        removeAll ? { removeAll: true } : { set: Object.fromEntries(EDITABLE.map((k) => [k, value(k)])) },
      );
      const after = await runPdfTask('readMetadata', out.slice());
      const checksum = await sha256Hex(out);
      const f = {
        name: outputName(`${baseName(file.file.name)}_${removeAll ? 'clean' : 'edited'}`, 'pdf'),
        blob: pdfBlob(out),
      };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum, after };
    });
  }

  function reset() {
    task.reset();
    clear();
    setMeta(null);
    setEdits({});
  }

  const date = (value: string | undefined) =>
    value ? new Date(value).toLocaleString(intlLocale(locale)) : undefined;
  const rows: [keyof typeof t.fields, string | undefined][] = meta
    ? [
        ['title', meta.title],
        ['author', meta.author],
        ['subject', meta.subject],
        ['keywords', meta.keywords],
        ['creator', meta.creator],
        ['producer', meta.producer],
        ['created', date(meta.creationDate)],
        ['modified', date(meta.modificationDate)],
        ['xmp', meta.hasXmp ? t.properties.present : undefined],
      ]
    : [];

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-3xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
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
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <StudioPanel title={t.properties.title} icon={ic_visibility}>
              {!meta ? (
                <ProcessingNotice step={t.properties.reading} />
              ) : (
                <dl className="divide-y divide-surface-container-low overflow-hidden rounded-xl bg-surface-container-low">
                  {rows.map(([field, v]) => (
                    <div key={field} className="grid grid-cols-3 gap-2 px-3 py-2">
                      <dt className="text-label-md text-on-surface-variant">{t.fields[field]}</dt>
                      <dd
                        className={
                          v
                            ? 'col-span-2 text-label-md break-words text-on-surface'
                            : 'col-span-2 text-label-md text-outline'
                        }
                      >
                        {v ?? t.properties.notSet}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                <SvgIcon d={ic_info} size={18} className="text-primary" />
                {t.properties.note}
              </p>
            </StudioPanel>
          </div>
          <div className="lg:col-span-5">
            <StudioPanel title={t.clean.title} icon={ic_cleaning_services}>
              <CheckboxSetting
                checked={removeAll}
                onChange={setRemoveAll}
                title={t.clean.removeAll}
                description={t.clean.removeAllHint}
              />
              {!removeAll &&
                EDITABLE.map((k) => (
                  <TextSetting
                    key={k}
                    label={t.fields[k]}
                    value={value(k)}
                    onChange={(v) => setEdits((e) => ({ ...e, [k]: v }))}
                    placeholder={t.clean.placeholder}
                  />
                ))}
              {task.state.status === 'running' && (
                <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
              )}
              {task.state.status === 'error' && (
                <ErrorNotice message={task.state.message} onDismiss={task.reset} />
              )}
              {task.state.status === 'done' ? (
                <ResultCard
                  title={removeAll ? t.clean.removedTitle : t.clean.updatedTitle}
                  files={task.state.result.files}
                  checksum={task.state.result.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                />
              ) : (
                <button
                  type="button"
                  onClick={save}
                  disabled={!meta || task.running}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
                >
                  <SvgIcon d={ic_cleaning_services} size={20} />{' '}
                  {removeAll ? t.clean.removeButton : t.clean.saveButton}
                </button>
              )}
            </StudioPanel>
          </div>
        </div>
      )}
    </div>
  );
}
