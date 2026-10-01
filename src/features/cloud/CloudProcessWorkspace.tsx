'use client';

import { commitActiveDocument } from '@/lib/files/document-session';
import { fileBytes, runPdfTask } from '@/lib/pdf/client';

import { useState } from 'react';
import {
  ic_build,
  ic_close,
  ic_document_scanner,
  ic_picture_as_pdf,
  ic_tune,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { AddFilesZone } from '@/features/workspace/AddFilesZone';
import { ErrorNotice, ProcessingNotice, ResultCard, type ResultFile } from '@/features/workspace/Feedback';
import { CheckboxSetting } from '@/features/workspace/Settings';
import { StudioPanel } from '@/features/workspace/StudioPanel';
import { useTask } from '@/features/workspace/useTask';
import type { WorkspaceProps } from '@/features/tools/workspace-props';
import { downloadBlob, sha256Hex } from '@/lib/files/download';
import { cn } from '@/lib/utils/cn';
import { baseName } from '@/lib/utils/format';
import { CloudApiError, postForFile } from './api-client';
import { FileSummary, UploadNotice, UpgradeNotice, useCloudFile } from './CloudShared';

type Operation = 'ocr' | 'repair';

const OPERATIONS: Record<string, { op: Operation; icon: string; action: string; step: string }> = {
  'ocr-pdf': {
    op: 'ocr',
    icon: ic_document_scanner,
    action: 'Recognize Text & Download',
    step: 'Recognizing text…',
  },
  'repair-pdf': { op: 'repair', icon: ic_build, action: 'Repair & Download', step: 'Rebuilding the file…' },
};

/** Must match OCR_LANGUAGES in services/processing/options.ts. */
const LANGUAGES: [string, string][] = [
  ['eng', 'English'],
  ['deu', 'German'],
  ['fra', 'French'],
  ['spa', 'Spanish'],
  ['ita', 'Italian'],
  ['por', 'Portuguese'],
  ['nld', 'Dutch'],
  ['pol', 'Polish'],
  ['tur', 'Turkish'],
  ['rus', 'Russian'],
  ['ukr', 'Ukrainian'],
  ['ara', 'Arabic'],
  ['hin', 'Hindi'],
  ['jpn', 'Japanese'],
  ['kor', 'Korean'],
  ['chi_sim', 'Chinese (Simplified)'],
];

/**
 * Server OCR and Repair via /api/process/* (processing worker with OCRmyPDF +
 * qpdf). Rendered only when PROCESSING_SERVICE_URL is configured. Protect and
 * Unlock run in the browser (features/security).
 */
export default function CloudProcessWorkspace({ slug, name, accept }: WorkspaceProps) {
  const config = OPERATIONS[slug];
  const { file, add, clear, rejected, dismissRejected } = useCloudFile(accept, slug);
  const task = useTask<{ files: ResultFile[]; checksum: string }>();
  const [upgrade, setUpgrade] = useState<string | null>(null);
  const [languages, setLanguages] = useState<string[]>(['eng']);
  const [skipText, setSkipText] = useState(true);

  function options(): Record<string, unknown> {
    switch (config.op) {
      case 'ocr':
        return { languages, skipText };
      default:
        return {};
    }
  }

  async function start() {
    if (!file) return;
    setUpgrade(null);
    await task.run(async (step, signal) => {
      const form = new FormData();
      form.append('options', JSON.stringify(options()));
      form.append('file', file);
      step(config.step);
      try {
        const { blob, name: outName } = await postForFile(
          `/api/process/${config.op}`,
          form,
          `${baseName(file.name)}_${config.op}.pdf`,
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
        if (error instanceof CloudApiError && error.code === 'UPGRADE_REQUIRED') setUpgrade(error.message);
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
                label="Choose a PDF"
              />
              {rejected && (
                <div className="mt-3">
                  <ErrorNotice message={rejected} onDismiss={dismissRejected} />
                </div>
              )}
            </div>
          ) : (
            <StudioPanel title="Source PDF" icon={ic_picture_as_pdf}>
              <div className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-error-container text-error">
                  <SvgIcon d={ic_picture_as_pdf} size={22} />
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
                  aria-label="Close Document"
                  className="rounded-lg p-1.5 text-on-surface-variant hover:bg-surface-container-high"
                >
                  <SvgIcon d={ic_close} size={18} />
                  <span>Close Document</span>
                </button>
              </div>
            </StudioPanel>
          )}

          {config.op !== 'repair' && (
            <StudioPanel title="Options" icon={ic_tune}>
              {config.op === 'ocr' && (
                <>
                  <fieldset className="flex flex-col gap-2">
                    <legend className="mb-1 text-label-md font-medium text-on-surface">
                      Document languages (up to 3)
                    </legend>
                    <div className="flex flex-wrap gap-1.5">
                      {LANGUAGES.map(([code, label]) => {
                        const on = languages.includes(code);
                        return (
                          <button
                            key={code}
                            type="button"
                            aria-pressed={on}
                            disabled={!on && languages.length >= 3}
                            onClick={() =>
                              setLanguages((l) =>
                                on ? (l.length > 1 ? l.filter((x) => x !== code) : l) : [...l, code],
                              )
                            }
                            className={cn(
                              'rounded-lg px-2.5 py-1 text-label-md transition-colors disabled:opacity-40',
                              on
                                ? 'bg-primary-container text-on-primary'
                                : 'bg-surface-container-low text-on-surface hover:bg-surface-container-high',
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <CheckboxSetting
                    checked={skipText}
                    onChange={setSkipText}
                    title="Skip pages that already have text"
                    description="Only scanned pages are recognized; digital text is left untouched."
                  />
                </>
              )}
            </StudioPanel>
          )}
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <StudioPanel title={name} icon={config.icon}>
            <UploadNotice what="your PDF" />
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
                checksumNote="Checksum computed on this device for the file you received."
                onDownload={(f) => downloadBlob(f.blob, f.name)}
                onReset={reset}
              />
            ) : (
              <button
                type="button"
                onClick={start}
                disabled={!file || task.running}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-3 text-title-sm font-semibold text-on-primary shadow-md hover:bg-on-primary-fixed-variant disabled:opacity-50"
              >
                <SvgIcon d={config.icon} size={20} /> {config.action}
              </button>
            )}
          </StudioPanel>
        </div>
      </div>
    </div>
  );
}
