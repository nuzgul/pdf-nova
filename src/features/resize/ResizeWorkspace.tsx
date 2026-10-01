'use client';

import { useOperationSession } from '@/features/workspace/useOperationSession';

import { commitActiveDocument } from '@/lib/files/document-session';

import { useState } from 'react';
import { ic_aspect_ratio, ic_fit_screen } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { Segmented } from '@/features/workspace/Settings';
import { fileProblem, SourceFileCard } from '@/features/workspace/SourceFileCard';
import { StampPreview } from '@/features/workspace/StampPreview';
import { SectionLabel, StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import { useWorkFiles } from '@/features/workspace/useWorkFiles';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, outputName, pdfBlob, sha256Hex } from '@/lib/files/download';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';
import { PAGE_SIZES, type PageSizeId } from '@/lib/pdf/geometry';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';

type Orientation = 'auto' | 'portrait' | 'landscape';

/** Resize PDF Pages — uses the Stitch crop studio frame (5e6e591ade674669a547de34f7e5bb51). */
export default function ResizeWorkspace({ slug, accept }: WorkspaceProps) {
  const { files, add, clear, rejected, dismissRejected } = useWorkFiles({
    slug,
    kind: 'pdf',
    multiple: false,
  });
  const file = files[0];
  const count = file?.status === 'ready' ? (file.pageCount ?? 0) : 0;
  const [size, setSize] = useState<PageSizeId>('a4');
  const [orientation, setOrientation] = useState<Orientation>('auto');
  const [page, setPage] = useState(0);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const problem = fileProblem(file);

  const markSessionSaved = useOperationSession(JSON.stringify({ size, orientation }), Boolean(file), () =>
    apply(),
  );

  async function apply() {
    if (!file) return;
    await task.run(async (step, signal) => {
      step('Reading file…');
      const bytes = await fileBytes(file.file);
      step('Resizing pages…');
      const out = await runPdfTask('resize', bytes, { size, orientation });
      const checksum = await sha256Hex(out);
      const f = { name: outputName(`${baseName(file.file.name)}_${size}`, 'pdf'), blob: pdfBlob(out) };
      if (signal.aborted) return undefined as never;
      await commitActiveDocument(new File([f.blob], f.name, { type: 'application/pdf' }), slug);
      markSessionSaved();
      if (!signal.aborted) downloadBlob(f.blob, f.name);
      return { files: [f], checksum };
    });
  }

  function reset() {
    task.reset();
    clear();
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      {file && (
        <div className="mb-4 max-w-xl">
          <SourceFileCard file={file} onRemove={reset} />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title="Target page size" icon={ic_aspect_ratio}>
            <div role="radiogroup" aria-label="Page size" className="flex flex-col gap-1.5">
              {(Object.keys(PAGE_SIZES) as PageSizeId[]).map((id) => (
                <label
                  key={id}
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-label-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-container',
                    size === id
                      ? 'bg-primary-fixed/60 font-semibold text-primary'
                      : 'bg-surface-container-low text-on-surface',
                  )}
                >
                  <input
                    type="radio"
                    name="size"
                    checked={size === id}
                    onChange={() => setSize(id)}
                    className="accent-primary"
                  />
                  {PAGE_SIZES[id].label}
                </label>
              ))}
            </div>
            <div className="flex flex-col gap-1.5">
              <SectionLabel>Orientation</SectionLabel>
              <Segmented<Orientation>
                label="Orientation"
                value={orientation}
                onChange={setOrientation}
                options={[
                  { value: 'auto', label: 'Match page' },
                  { value: 'portrait', label: 'Portrait' },
                  { value: 'landscape', label: 'Landscape' },
                ]}
              />
            </div>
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
            <div className="rounded-2xl bg-inverse-surface p-3 shadow-sm">
              <StampPreview
                file={file.file}
                pageCount={count}
                page={page}
                onPageChange={setPage}
                maxWidth={520}
                onDark
              >
                {({ widthPt, heightPt }) => (
                  <span className="absolute top-2 left-2 rounded bg-on-surface/70 px-2 py-0.5 font-mono text-[11px] text-white">
                    Now {Math.round(widthPt / 2.8346)} × {Math.round(heightPt / 2.8346)} mm
                  </span>
                )}
              </StampPreview>
            </div>
          ) : null}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-3">
          <StudioPanel title="Export" icon={ic_fit_screen}>
            <p className="rounded-lg bg-surface-container-low p-2 text-body-sm text-on-surface-variant">
              Each page is scaled proportionally and centred on the new size. Text stays sharp and selectable.
            </p>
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
                disabled={!count || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_aspect_ratio} size={20} /> Resize &amp; Download
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
