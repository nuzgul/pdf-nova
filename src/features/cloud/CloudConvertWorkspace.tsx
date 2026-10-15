'use client';

import { commitActiveDocument } from '@/lib/files/document-session';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';

import { useState } from 'react';
import { ic_close, ic_description, ic_transform } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { useI18n } from '@/i18n/client';
import enShared from '@/i18n/messages/en/workspaces/cloud-shared';
import en from '@/i18n/messages/en/workspaces/cloud-convert';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { downloadBlob, sha256Hex } from '@/lib/files/download';
import { baseName } from '@/lib/utils/format';
import { postForFile } from './api-client';
import { FileSummary, UploadNotice, UpgradeNotice, useCloudFile, useUpgradeMessage } from './CloudShared';

/**
 * Office ↔ PDF conversions via /api/convert (Gotenberg or CloudConvert on the
 * server). Rendered only when the provider for this tool is configured.
 */
export default function CloudConvertWorkspace({ slug, name, accept }: WorkspaceProps) {
  const { m } = useI18n();
  const t = useWorkspaceMessages('cloud-convert', en);
  const shared = useWorkspaceMessages('cloud-shared', enShared);
  const upgradeMessage = useUpgradeMessage();
  const { file, add, clear, rejected, dismissRejected } = useCloudFile(accept, slug);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const [upgrade, setUpgrade] = useState<string | null>(null);

  async function convert() {
    if (!file) return;
    setUpgrade(null);
    await task.run(async (step, signal) => {
      step(t.uploading);
      const form = new FormData();
      form.append('file', file);
      try {
        const { blob, name: outName } = await postForFile(
          `/api/convert?tool=${encodeURIComponent(slug)}`,
          form,
          `${baseName(file.name)}.pdf`,
          signal,
        );
        const checksum = await sha256Hex(new Uint8Array(await blob.arrayBuffer()));
        if (blob.type === 'application/pdf' || /\.pdf$/i.test(outName)) {
          await runPdfTask('readMetadata', await fileBytes(blob));
          if (signal.aborted) return undefined as never;
          await commitActiveDocument(new File([blob], outName, { type: 'application/pdf' }), slug);
        }
        if (!signal.aborted) downloadBlob(blob, outName);
        return { files: [{ name: outName, blob }], checksum };
      } catch (error) {
        const message = upgradeMessage(error);
        if (message) setUpgrade(message);
        throw error;
      }
    });
  }

  function reset() {
    task.reset();
    clear();
    setUpgrade(null);
  }

  return (
    <div className="mx-auto max-w-[1720px] px-4 py-4 sm:px-6">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {!file ? (
            <div className="rounded-xl bg-surface-container-lowest p-3 shadow-sm">
              <AddFilesZone
                variant="hero"
                accept={accept}
                multiple={false}
                onFiles={add}
                label={m.workspace.addFiles.chooseFile}
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : (
            <StudioPanel title={t.source.title} icon={ic_description}>
              <div className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-container-high text-primary">
                  <SvgIcon d={ic_description} size={22} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-title-sm text-on-surface" title={file.name}>
                    {file.name}
                  </span>
                  <FileSummary file={file} />
                </span>
                <button
                  type="button"
                  onClick={reset}
                  aria-label={m.workspace.sourceFile.close}
                  className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-high"
                >
                  <SvgIcon d={ic_close} size={18} />
                  <span>{m.workspace.sourceFile.close}</span>
                </button>
              </div>
            </StudioPanel>
          )}
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          <StudioPanel title={name} icon={ic_transform}>
            <UploadNotice />
            {upgrade && <UpgradeNotice message={upgrade} />}
            {task.state.status === 'running' && (
              <ProcessingNotice step={task.state.step} onCancel={task.cancel} onDevice={false} />
            )}
            {task.state.status === 'error' && !upgrade && (
              <ErrorNotice message={task.state.message} onDismiss={task.reset} />
            )}
            {task.state.status === 'done' ? (
              <ResultCard
                files={task.state.result.files}
                checksum={task.state.result.checksum}
                checksumNote={shared.checksumNote}
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={convert}
                disabled={!file || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={ic_transform} size={20} /> {t.run}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
