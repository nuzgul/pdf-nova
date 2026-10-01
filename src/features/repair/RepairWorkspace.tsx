'use client';

import { commitActiveDocument } from '@/lib/files/document-session';

import { ic_build, ic_check_circle, ic_healing, ic_info, ic_warning } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { PageGrid } from '@/features/workspace/PageGrid';
import { SourceFileCard } from '@/features/workspace/SourceFileCard';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { runPdfTask } from '@/lib/pdf/client';
import type { RepairReport } from '@/lib/pdf/repair';
import { baseName, pluralize } from '@/lib/utils/format';

/**
 * Repair PDF — rebuilds damaged files in the browser (lib/pdf/repair.ts) and
 * reports what was wrong. Accepts files that other tools reject as unreadable.
 */
export default function RepairWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const task = useTask<{ files: ResultFile[]; checksum: string; report: RepairReport; blob: Blob }>();
  const done = task.state.status === 'done' ? task.state.result : null;

  async function repair() {
    if (!file) return;
    await task.run(async (step, signal) => {
      step('Reading the file and rebuilding its structure…');
      const { bytes, report } = await runPdfTask('repair', new Uint8Array(await file.file.arrayBuffer()));
      const name = outputName(`${baseName(file.file.name)}_repaired`, 'pdf');
      const blob = pdfBlob(bytes);
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([blob], name, { type: 'application/pdf' }), slug);
      if (!signal.aborted) downloadBlob(blob, name);
      return {
        files: [{ name, blob, detail: pluralize(report.pages, 'page') }],
        checksum: await sha256Hex(bytes),
        report,
        blob,
      };
    });
  }

  function reset() {
    task.reset();
    clear();
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
          <div className="max-w-xl min-w-0 flex-1">
            <SourceFileCard file={file} onRemove={reset} />
          </div>
          <button
            type="button"
            onClick={repair}
            disabled={task.running || file.status === 'loading'}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-label-md font-semibold text-on-primary shadow-sm hover:bg-secondary-container disabled:opacity-50"
          >
            <SvgIcon d={ic_build} size={18} /> Repair PDF
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label="Choose a damaged PDF"
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : done ? (
            <StudioPanel title="Recovered pages" icon={ic_healing}>
              <PageGrid file={done.blob} pageCount={done.report.pages} tile={() => ({ selected: false })} />
            </StudioPanel>
          ) : (
            <div className="flex flex-col gap-2 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
              <p className="text-title-sm text-on-surface">
                {file.status === 'invalid'
                  ? 'This file can’t be opened as it is.'
                  : file.status === 'encrypted'
                    ? 'This PDF is password-protected.'
                    : file.status === 'ready'
                      ? 'This PDF opens, but it may still have structural problems.'
                      : 'Checking the file…'}
              </p>
              <p className="text-body-md text-on-surface-variant">
                {file.status === 'encrypted'
                  ? 'Unlock it first with its password, then repair the unlocked copy.'
                  : 'Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.'}
              </p>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-4">
          <StudioPanel title="Repair report" icon={ic_build}>
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} />
            )}
            {task.state.status === 'error' && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {done ? (
              <>
                <SectionLabel>Found</SectionLabel>
                {done.report.problems.length === 0 ? (
                  <p className="flex items-start gap-1.5 text-body-sm text-on-surface">
                    <SvgIcon d={ic_check_circle} size={16} className="mt-0.5 shrink-0 text-tertiary" />
                    No structural problems. The file was rewritten cleanly.
                  </p>
                ) : (
                  <ul aria-label="Problems found" className="flex flex-col gap-1.5">
                    {done.report.problems.map((p) => (
                      <li key={p} className="flex items-start gap-1.5 text-body-sm text-on-surface">
                        <SvgIcon d={ic_warning} size={16} className="mt-0.5 shrink-0 text-amber-700" />
                        {p}
                      </li>
                    ))}
                  </ul>
                )}
                <SectionLabel>Done</SectionLabel>
                <ul aria-label="Repairs made" className="flex flex-col gap-1.5">
                  {done.report.actions.map((a) => (
                    <li key={a} className="flex items-start gap-1.5 text-body-sm text-on-surface">
                      <SvgIcon d={ic_check_circle} size={16} className="mt-0.5 shrink-0 text-tertiary" />
                      {a}
                    </li>
                  ))}
                </ul>
                <ResultCard
                  title={`${pluralize(done.report.pages, 'page')} recovered`}
                  files={done.files}
                  checksum={done.checksum}
                  onDownload={(f) => downloadBlob(f.blob, f.name)}
                  onReset={reset}
                />
              </>
            ) : (
              task.state.status !== 'running' && (
                <p className="flex items-start gap-1.5 text-body-sm text-on-surface-variant">
                  <SvgIcon d={ic_info} size={16} className="mt-0.5 shrink-0 text-primary" />
                  Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and
                  lost page lists. Content that is missing from the file can’t be brought back.
                </p>
              )
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
